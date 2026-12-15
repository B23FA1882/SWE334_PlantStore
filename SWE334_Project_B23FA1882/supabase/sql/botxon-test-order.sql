-- Hidden, non-shipping payment test item. Never offered to public customers.
insert into public.products(category_id,name,slug,subtitle,description,price,stock,active)
select id,'QPay төлбөрийн туршилт','internal-botxon-test-1000','Зөвхөн админ','Бараа хүргэхгүй. 1000 төгрөгийн бодит төлбөрийн туршилт.',1000,20,false
from public.categories order by id limit 1
on conflict (slug) do nothing;

-- Hiding a pending order is independent of cancellation, stock and payment status.
-- Keep the invoice linked so a verified late payment can still settle the order.
alter table public.orders add column if not exists customer_hidden_at timestamptz;

create or replace function public.create_botxon_test_order_service(p_user_id uuid)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare v_id uuid; v_product public.products%rowtype;
begin
  -- Serialize retries and reuse only the admin's current visible pending test.
  perform 1 from public.profiles where id=p_user_id and role='admin' for update;
  if not found then raise exception 'Admin required'; end if;
  select * into v_product from public.products where slug='internal-botxon-test-1000' and active=false and price=1000 for update;
  if not found then raise exception 'Test product unavailable'; end if;
  select o.id into v_id from public.orders o join public.order_items i on i.order_id=o.id
    where o.user_id=p_user_id and o.status='pending' and o.customer_hidden_at is null
      and i.product_id=v_product.id and o.total_amount=1000
    order by o.created_at desc limit 1;
  if found then return v_id; end if;
  if v_product.stock<1 then raise exception 'Test quota exhausted'; end if;
  insert into public.orders(user_id,phone,address,total_amount)
    values(p_user_id,'00000000','QPay туршилт — хүргэлтгүй',1000) returning id into v_id;
  insert into public.order_items(order_id,product_id,quantity,unit_price) values(v_id,v_product.id,1,1000);
  update public.products set stock=stock-1 where id=v_product.id;
  return v_id;
end;
$$;
revoke all on function public.create_botxon_test_order_service(uuid) from public,anon,authenticated;
grant execute on function public.create_botxon_test_order_service(uuid) to service_role;
