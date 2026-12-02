-- Remove the DB-level blocker that rewrote orders.status = 'ready' -> 'preparing'
-- for delivery orders. Now that the courier/app side handles 'ready' orders
-- properly, 'ready' status should persist for all fulfillment types.

DROP TRIGGER IF EXISTS orders_never_persist_ready_status ON public.orders;
DROP FUNCTION IF EXISTS public.tg_orders_never_persist_ready_status();
