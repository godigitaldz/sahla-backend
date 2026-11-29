-- Enable wallet prepaid globally in system_config and set courier amine to prepaid mode
UPDATE public.system_config
SET config_value = 'true'::jsonb, updated_at = now()
WHERE config_key = 'wallet_prepaid_global_enabled';

UPDATE public.delivery_personnel
SET
  wallet_financial_mode = 'prepaid',
  wallet_migrated_at = coalesce(wallet_migrated_at, now()),
  updated_at = now()
WHERE id = 'ce1d289e-f660-4b1d-a45a-f7b64ee3dba3';
