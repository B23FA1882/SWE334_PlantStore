-- Botxon gateway uses the existing QPay invoice table.
-- A claim prevents duplicate payable invoices and concurrent cancellation.
create or replace function public.guard_botxon_order()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  if old.payment_ref like 'botxon:%' then
    if new.payment_ref is distinct from old.payment_ref and not coalesce(
       (old.payment_ref = 'botxon:creating' and current_user = 'service_role' and (new.payment_ref is null or (new.payment_ref like 'botxon:%' and new.payment_ref <> 'botxon:creating'))),false) then
      raise exception 'Botxon invoice reference is locked';
    end if;
    if new.status = 'cancelled' then
      raise exception 'Botxon does not document invoice cancellation';
    end if;
    if new.status = 'paid' and old.status <> 'paid' and not exists (
      select 1 from public.payments p where p.order_id = old.id and p.provider = 'qpay'
      and p.external_id = old.payment_ref and p.status = 'paid' and p.amount = old.total_amount
    ) then raise exception 'Missing verified Botxon payment'; end if;
  end if;
  return new;
end;
$$;
drop trigger if exists guard_botxon_order on public.orders;
create trigger guard_botxon_order before update on public.orders for each row execute function public.guard_botxon_order();

create or replace function public.save_botxon_invoice_service(
  p_order_id uuid, p_invoice_id text, p_amount numeric, p_qr_image text, p_qr_text text, p_urls jsonb
) returns void language plpgsql security invoker set search_path = '' as $$
declare v_order public.orders%rowtype;
begin
  select * into v_order from public.orders where id=p_order_id for update;
  if not found or v_order.status <> 'pending' or v_order.payment_ref is distinct from 'botxon:creating'
    or v_order.total_amount is distinct from p_amount or p_invoice_id is null or p_invoice_id = 'creating'
    or length(p_invoice_id) not between 1 and 200 then raise exception 'Invoice reservation mismatch'; end if;
  insert into public.qpay_invoices(order_id,invoice_id,qr_image,qr_text,urls)
    values(p_order_id,p_invoice_id,p_qr_image,p_qr_text,p_urls);
  update public.orders set payment_ref='botxon:'||p_invoice_id where id=p_order_id;
end;
$$;
revoke all on function public.save_botxon_invoice_service(uuid,text,numeric,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.save_botxon_invoice_service(uuid,text,numeric,text,text,jsonb) to service_role;

create or replace function public.confirm_botxon_payment_service(p_order_id uuid,p_invoice_id text,p_amount numeric)
returns void language plpgsql security invoker set search_path = '' as $$
declare v_order public.orders%rowtype;
begin
  select * into v_order from public.orders where id=p_order_id for update;
  if not found or v_order.payment_ref is distinct from 'botxon:'||p_invoice_id
    or v_order.total_amount is distinct from p_amount or p_amount <= 0
    or v_order.status not in ('pending','paid') then raise exception 'Payment mismatch'; end if;
  if not exists(select 1 from public.qpay_invoices where order_id=p_order_id and invoice_id=p_invoice_id and status in ('pending','paid'))
    then raise exception 'Invoice not found'; end if;
  -- GET status has no documented paymentId. Use the unique gateway invoice ID
  -- for both webhook and polling, making repeated confirmation idempotent.
  insert into public.payments(order_id,provider,external_id,amount,status)
    values(p_order_id,'qpay','botxon:'||p_invoice_id,p_amount,'paid') on conflict(external_id) do nothing;
  if not exists(select 1 from public.payments where order_id=p_order_id and external_id='botxon:'||p_invoice_id and provider='qpay' and status='paid' and amount=p_amount)
    then raise exception 'Payment reference collision'; end if;
  update public.orders set status='paid' where id=p_order_id;
  update public.qpay_invoices set status='paid' where order_id=p_order_id;
end;
$$;
revoke all on function public.confirm_botxon_payment_service(uuid,text,numeric) from public,anon,authenticated;
grant execute on function public.confirm_botxon_payment_service(uuid,text,numeric) to service_role;

-- Only hide an unpaid, linked Botxon invoice in its owner's order history.
-- The provider reference, inventory, order status and audit rows stay intact.
alter table public.orders add column if not exists customer_hidden_at timestamptz;

create or replace function app_private.hide_pending_botxon_order(p_order_id uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  update public.orders o set customer_hidden_at = now()
    where o.id = p_order_id
      and o.user_id = (select auth.uid())
      and o.status = 'pending'
      and o.customer_hidden_at is null
      and o.payment_ref <> 'botxon:creating'
      and exists (
        select 1 from public.qpay_invoices q
        where q.order_id = o.id and q.status = 'pending'
          and o.payment_ref = 'botxon:' || q.invoice_id
      )
      and not exists (
        select 1 from public.payments p
        where p.order_id = o.id or p.external_id = o.payment_ref
      );
  return found;
end;
$$;
revoke all on function app_private.hide_pending_botxon_order(uuid) from public, anon, authenticated;
grant execute on function app_private.hide_pending_botxon_order(uuid) to authenticated;

-- The Data API exposes the invoker only. The owner check runs inside the private function.
create or replace function public.hide_pending_botxon_order(p_order_id uuid)
returns boolean language sql security invoker set search_path = '' as $$
  select app_private.hide_pending_botxon_order(p_order_id);
$$;
revoke all on function public.hide_pending_botxon_order(uuid) from public, anon, authenticated;
grant execute on function public.hide_pending_botxon_order(uuid) to authenticated;
