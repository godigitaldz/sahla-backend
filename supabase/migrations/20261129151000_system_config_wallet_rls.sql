-- Allow clients (couriers and app) to read wallet configuration from system_config
CREATE POLICY "system_config_wallet_read"
  ON public.system_config
  FOR SELECT
  TO anon, authenticated
  USING (
    is_active = true
    AND config_key LIKE 'wallet_%'
  );
