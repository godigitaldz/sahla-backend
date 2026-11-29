-- ====================================================================
-- Migration: Delivery Fee Tiers (13 Segments) and Service Fee Revision
-- Timestamp: 2026-11-29T06:45:00.000Z
-- ====================================================================

BEGIN;

-- 1. Raise delivery tax-free threshold to 200 DA (<= 200 DA qualifies for 0% delivery tax)
INSERT INTO public.system_config (
  config_key,
  config_value,
  config_type,
  category,
  description,
  is_active
)
VALUES (
  'delivery_tax_free_threshold_da',
  '200'::jsonb,
  'number',
  'fees',
  'Original delivery tariff threshold in DA (<= threshold qualifies for 0% delivery tax)',
  true
)
ON CONFLICT (config_key) DO UPDATE
SET config_value = '200'::jsonb,
    is_active = true,
    updated_at = now();

-- 2. Configure Service Fee: only applies when subtotal > 1000 DA (fixed 50 DA cap), 0 DA otherwise
INSERT INTO public.system_config (
  config_key,
  config_value,
  config_type,
  category,
  description,
  is_active
)
VALUES (
  'service_fee_threshold_da',
  '1000'::jsonb,
  'number',
  'fees',
  'Subtotal threshold for service fee (subtotal <= threshold -> 0 DA, > threshold -> fixed cap fee)',
  true
)
ON CONFLICT (config_key) DO UPDATE
SET config_value = '1000'::jsonb,
    is_active = true,
    updated_at = now();

INSERT INTO public.system_config (
  config_key,
  config_value,
  config_type,
  category,
  description,
  is_active
)
VALUES (
  'service_fee_cap_da',
  '50'::jsonb,
  'number',
  'fees',
  'Fixed / maximum platform service fee in DA',
  true
)
ON CONFLICT (config_key) DO UPDATE
SET config_value = '50'::jsonb,
    is_active = true,
    updated_at = now();

-- 3. Update orders_compute_delivery_settlement with 200 DA default fallback
CREATE OR REPLACE FUNCTION public.orders_compute_delivery_settlement(
  p_delivery_fee numeric,
  p_original_delivery_fee numeric,
  p_delivery_fee_discount numeric,
  p_delivery_fee_promo_applied boolean,
  p_delivery_tax numeric DEFAULT NULL::numeric
)
RETURNS TABLE(delivery_tax numeric, net_delivery_amount numeric)
LANGUAGE plpgsql
STABLE
SET search_path TO 'public'
AS $function$
DECLARE
  v_orig numeric := round(greatest(coalesce(p_original_delivery_fee, p_delivery_fee, 0), 0)::numeric, 2);
  v_fee numeric := round(greatest(coalesce(p_delivery_fee, 0), 0)::numeric, 2);
  v_disc numeric := round(greatest(coalesce(p_delivery_fee_discount, 0), 0)::numeric, 2);
  v_promo boolean := coalesce(p_delivery_fee_promo_applied, false) AND v_disc > 0;
  v_threshold numeric;
  v_dt_rate numeric;
  v_dt_cap numeric;
  v_base numeric;
  v_dt numeric;
BEGIN
  -- Read configuration dynamically with 200 DA fallback
  v_threshold := public.system_config_numeric('delivery_tax_free_threshold_da', 200);
  v_dt_rate := public.system_config_numeric('delivery_tax', 0.10);
  v_dt_cap := public.system_config_numeric('delivery_tax_cap_da', 100);

  -- Tax base semantics
  v_base := CASE
    WHEN v_promo THEN v_orig
    ELSE v_fee
  END;

  -- PRIORITY 1 — Threshold Exemption (<= 200 DA = 0% tax)
  IF v_orig <= v_threshold THEN
    v_dt := 0.00;

  -- PRIORITY 2 — Explicit Positive Tax
  ELSIF p_delivery_tax IS NOT NULL
        AND p_delivery_tax > 0
        AND NOT v_promo THEN
    v_dt := round(p_delivery_tax::numeric, 2);

  -- PRIORITY 3 — Standard Tax Calculation
  ELSE
    v_dt := round((v_base * v_dt_rate)::numeric, 2);
    IF v_dt > v_dt_cap THEN
      v_dt := v_dt_cap;
    END IF;
    v_dt := round(v_dt, 2);
  END IF;

  delivery_tax := v_dt;

  net_delivery_amount := round(
    (
      CASE
        WHEN v_promo THEN v_orig
        ELSE v_fee
      END - v_dt
    )::numeric,
    2
  );

  RETURN NEXT;
END;
$function$;

-- 4. Set delivery_fee_config with 13 granular distance segments + 10 DA / 200m beyond 10km
INSERT INTO public.system_config (
  config_key,
  config_value,
  config_type,
  category,
  description,
  is_active
)
VALUES (
  'delivery_fee_config',
  '{
    "mode": "segmented",
    "segments": [
      {"fee": 150, "maxKm": 1.2, "minKm": 0.001, "maxExclusive": false, "minExclusive": false},
      {"fee": 180, "maxKm": 2.0, "minKm": 1.2, "maxExclusive": false, "minExclusive": true},
      {"fee": 200, "maxKm": 3.0, "minKm": 2.0, "maxExclusive": false, "minExclusive": true},
      {"fee": 230, "maxKm": 3.5, "minKm": 3.0, "maxExclusive": false, "minExclusive": true},
      {"fee": 250, "maxKm": 4.0, "minKm": 3.5, "maxExclusive": false, "minExclusive": true},
      {"fee": 280, "maxKm": 4.5, "minKm": 4.0, "maxExclusive": false, "minExclusive": true},
      {"fee": 300, "maxKm": 5.0, "minKm": 4.5, "maxExclusive": false, "minExclusive": true},
      {"fee": 320, "maxKm": 5.5, "minKm": 5.0, "maxExclusive": false, "minExclusive": true},
      {"fee": 350, "maxKm": 6.0, "minKm": 5.5, "maxExclusive": false, "minExclusive": true},
      {"fee": 380, "maxKm": 7.0, "minKm": 6.0, "maxExclusive": false, "minExclusive": true},
      {"fee": 400, "maxKm": 7.8, "minKm": 7.0, "maxExclusive": false, "minExclusive": true},
      {"fee": 420, "maxKm": 8.0, "minKm": 7.8, "maxExclusive": false, "minExclusive": true},
      {"fee": 450, "maxKm": 10.0, "minKm": 8.0, "maxExclusive": false, "minExclusive": true}
    ],
    "beyond_threshold_km": 10.0,
    "beyond_base_fee": 450.0,
    "extra_range_fee": 5.0,
    "extra_tiers": {
      "ranges": [
        {"maxDistance": 1, "fee": 50},
        {"maxDistance": 2, "fee": 100},
        {"maxDistance": 3, "fee": 150},
        {"maxDistance": 4, "fee": 200},
        {"maxDistance": 5, "fee": 250},
        {"maxDistance": 10, "fee": 500}
      ],
      "extra_range_fee": 5.0
    },
    "night_extra": {
      "starts_at": "20:00",
      "ends_at": "06:00",
      "timezone": "Africa/Algiers",
      "segments": [
        {"fee": 10, "maxKm": 1.2, "minKm": 0.001, "maxExclusive": false, "minExclusive": false},
        {"fee": 0, "maxKm": 2.0, "minKm": 1.2, "maxExclusive": false, "minExclusive": true},
        {"fee": 30, "maxKm": 3.0, "minKm": 2.0, "maxExclusive": false, "minExclusive": true},
        {"fee": 30, "maxKm": 4.5, "minKm": 3.0, "maxExclusive": false, "minExclusive": true},
        {"fee": 20, "maxKm": 7.0, "minKm": 4.5, "maxExclusive": false, "minExclusive": true},
        {"fee": 0, "maxKm": 10.0, "minKm": 7.0, "maxExclusive": false, "minExclusive": true}
      ]
    }
  }'::jsonb,
  'object',
  'fees',
  'Distance-based segmented delivery fee configuration',
  true
)
ON CONFLICT (config_key) DO UPDATE
SET config_value = EXCLUDED.config_value,
    config_type = 'object',
    is_active = true,
    updated_at = now();

COMMIT;
