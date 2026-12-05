-- Update payment_requests amount CHECK constraint to allow ₹99, ₹799, ₹1,499 (plus legacy ₹50, ₹500, ₹1,500)
ALTER TABLE public.payment_requests
    DROP CONSTRAINT IF EXISTS payment_requests_amount_check;

ALTER TABLE public.payment_requests
    ADD CONSTRAINT payment_requests_amount_check
    CHECK (amount IN (50, 99, 500, 799, 1499, 1500));
