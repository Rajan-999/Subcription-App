-- Add payment_method column to orders table
ALTER TABLE public.orders ADD COLUMN payment_method text;

-- Add payment_method_details column for storing additional info
ALTER TABLE public.orders ADD COLUMN payment_method_details jsonb;

-- Create an index on payment_method for faster queries
CREATE INDEX idx_orders_payment_method ON public.orders(payment_method);
