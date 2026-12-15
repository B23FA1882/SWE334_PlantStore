-- Defense 2: fulfillment is independent of verified payment status.
alter table public.orders add column if not exists fulfillment_status text not null default 'unfulfilled';
alter table public.orders drop constraint if exists orders_fulfillment_valid;
alter table public.orders add constraint orders_fulfillment_valid check (
  fulfillment_status in ('unfulfilled','preparing','shipped','delivered')
  and (fulfillment_status = 'unfulfilled' or status = 'paid')
);
-- Preserve the existing admin-only UPDATE RLS policy but restrict its writable columns.
-- Payment status, amount, ownership and provider reference stay server-controlled.
revoke update on public.orders from public, anon, authenticated;
grant update (fulfillment_status) on public.orders to authenticated;
-- TRUNCATE is not protected by row-level security.
revoke truncate on all tables in schema public from public, anon, authenticated;
