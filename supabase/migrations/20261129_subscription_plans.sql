-- =========================================================================
-- RootPrep: 3-Tier Subscription Expiry (1 Month, 1 Year, Permanent/Lifetime)
-- =========================================================================

-- 1. Add plan & expiry columns to public.profiles
ALTER TABLE public.profiles
    ADD COLUMN IF NOT EXISTS subscription_plan TEXT CHECK (subscription_plan IN ('monthly', 'annual', 'lifetime')),
    ADD COLUMN IF NOT EXISTS subscription_expires_at TIMESTAMPTZ;

-- 2. Update approval trigger: approving a payment_requests row sets plan + expiry automatically
CREATE OR REPLACE FUNCTION public.handle_payment_request_approved()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_expires_at TIMESTAMPTZ;
BEGIN
    IF NEW.status = 'approved' AND (OLD.status IS DISTINCT FROM 'approved') THEN
        IF NEW.plan_type = 'monthly' THEN
            v_expires_at := now() + INTERVAL '1 month';
        ELSIF NEW.plan_type = 'annual' THEN
            v_expires_at := now() + INTERVAL '1 year';
        ELSE
            -- 'lifetime' = permanent access (no expiry)
            v_expires_at := NULL;
        END IF;

        UPDATE public.profiles
        SET
            is_subscribed = true,
            subscription_plan = NEW.plan_type,
            subscription_expires_at = v_expires_at,
            updated_at = now()
        WHERE id = NEW.user_id;
    END IF;
    RETURN NEW;
END;
$$;

-- 3. Update flashcards RLS policy so expired monthly/annual plans stop granting access
DROP POLICY IF EXISTS "Trial or Subscribed users can read flashcards" ON public.flashcards;
CREATE POLICY "Trial or Subscribed users can read flashcards"
    ON public.flashcards FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles p
            WHERE p.id = auth.uid()
            AND (
                (now() < p.trial_start_date + INTERVAL '7 days')
                OR (
                    p.is_subscribed = true
                    AND (p.subscription_expires_at IS NULL OR now() < p.subscription_expires_at)
                )
                OR (
                    now() < p.trial_start_date + INTERVAL '180 days'
                    AND EXISTS (
                        SELECT 1 FROM public.decks d
                        WHERE d.id = flashcards.deck_id
                        AND d.subject IN ('Orthopedics', 'Dermatology')
                    )
                )
            )
        )
    );
