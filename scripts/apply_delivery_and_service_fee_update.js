import { supabaseAdmin } from '../src/config/supabase.js';

async function main() {
  console.log('=== Applying Delivery Fee and Service Fee Updates ===\n');

  // 1. Update delivery_tax_free_threshold_da to 200
  console.log('1. Setting delivery_tax_free_threshold_da = 200...');
  const { error: errThreshold } = await supabaseAdmin
    .from('system_config')
    .upsert({
      config_key: 'delivery_tax_free_threshold_da',
      config_value: 200,
      config_type: 'number',
      category: 'fees',
      description: 'Original delivery tariff threshold in DA (<= threshold qualifies for 0% delivery tax)',
      is_active: true,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'config_key' });
  if (errThreshold) throw errThreshold;
  console.log('   [OK] delivery_tax_free_threshold_da = 200');

  // 2. Set service_fee_threshold_da = 1000 and service_fee_cap_da = 50
  console.log('2. Setting service_fee_threshold_da = 1000 and service_fee_cap_da = 50...');
  const { error: errServiceThresh } = await supabaseAdmin
    .from('system_config')
    .upsert({
      config_key: 'service_fee_threshold_da',
      config_value: 1000,
      config_type: 'number',
      category: 'fees',
      description: 'Subtotal threshold for service fee (subtotal <= threshold -> 0 DA, > threshold -> fixed cap fee)',
      is_active: true,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'config_key' });
  if (errServiceThresh) throw errServiceThresh;

  const { error: errServiceCap } = await supabaseAdmin
    .from('system_config')
    .upsert({
      config_key: 'service_fee_cap_da',
      config_value: 50,
      config_type: 'number',
      category: 'fees',
      description: 'Fixed / maximum platform service fee in DA',
      is_active: true,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'config_key' });
  if (errServiceCap) throw errServiceCap;
  console.log('   [OK] service_fee_threshold_da = 1000, service_fee_cap_da = 50');

  // 3. New Delivery Fee Segments Config
  console.log('3. Updating delivery_fee_config with 13 distance tiers...');
  const newDeliveryFeeConfig = {
    mode: 'segmented',
    segments: [
      { minKm: 0.001, maxKm: 1.2, fee: 150, minExclusive: false, maxExclusive: false },
      { minKm: 1.2, maxKm: 2.0, fee: 180, minExclusive: true, maxExclusive: false },
      { minKm: 2.0, maxKm: 3.0, fee: 200, minExclusive: true, maxExclusive: false },
      { minKm: 3.0, maxKm: 3.5, fee: 230, minExclusive: true, maxExclusive: false },
      { minKm: 3.5, maxKm: 4.0, fee: 250, minExclusive: true, maxExclusive: false },
      { minKm: 4.0, maxKm: 4.5, fee: 280, minExclusive: true, maxExclusive: false },
      { minKm: 4.5, maxKm: 5.0, fee: 300, minExclusive: true, maxExclusive: false },
      { minKm: 5.0, maxKm: 5.5, fee: 320, minExclusive: true, maxExclusive: false },
      { minKm: 5.5, maxKm: 6.0, fee: 350, minExclusive: true, maxExclusive: false },
      { minKm: 6.0, maxKm: 7.0, fee: 380, minExclusive: true, maxExclusive: false },
      { minKm: 7.0, maxKm: 7.8, fee: 400, minExclusive: true, maxExclusive: false },
      { minKm: 7.8, maxKm: 8.0, fee: 420, minExclusive: true, maxExclusive: false },
      { minKm: 8.0, maxKm: 10.0, fee: 450, minExclusive: true, maxExclusive: false },
    ],
    beyond_threshold_km: 10.0,
    beyond_base_fee: 450.0,
    extra_range_fee: 5.0, // 10 DA for each 200m = 50 DA / km (5 DA / 100m)
    extra_tiers: {
      ranges: [
        { maxDistance: 1, fee: 50 },
        { maxDistance: 2, fee: 100 },
        { maxDistance: 3, fee: 150 },
        { maxDistance: 4, fee: 200 },
        { maxDistance: 5, fee: 250 },
        { maxDistance: 10, fee: 500 }
      ],
      extra_range_fee: 5.0
    },
    night_extra: {
      starts_at: '20:00',
      ends_at: '06:00',
      timezone: 'Africa/Algiers',
      segments: [
        { minKm: 0.001, maxKm: 1.2, fee: 10, minExclusive: false, maxExclusive: false },
        { minKm: 1.2, maxKm: 2.0, fee: 0, minExclusive: true, maxExclusive: false },
        { minKm: 2.0, maxKm: 3.0, fee: 30, minExclusive: true, maxExclusive: false },
        { minKm: 3.0, maxKm: 4.5, fee: 30, minExclusive: true, maxExclusive: false },
        { minKm: 4.5, maxKm: 7.0, fee: 20, minExclusive: true, maxExclusive: false },
        { minKm: 7.0, maxKm: 10.0, fee: 0, minExclusive: true, maxExclusive: false }
      ]
    }
  };

  const { error: errFeeConfig } = await supabaseAdmin
    .from('system_config')
    .upsert({
      config_key: 'delivery_fee_config',
      config_value: newDeliveryFeeConfig,
      config_type: 'object',
      category: 'fees',
      description: 'Distance-based segmented delivery fee configuration',
      is_active: true,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'config_key' });
  if (errFeeConfig) throw errFeeConfig;
  console.log('   [OK] delivery_fee_config updated successfully');

  // Verification
  console.log('\n=== Verifying Updated Values in DB ===');
  const { data: verified } = await supabaseAdmin
    .from('system_config')
    .select('config_key, config_value')
    .in('config_key', ['delivery_tax_free_threshold_da', 'service_fee_threshold_da', 'service_fee_cap_da', 'delivery_fee_config']);

  verified.forEach(row => {
    if (row.config_key === 'delivery_fee_config') {
      console.log(`${row.config_key}: ${row.config_value.segments.length} segments, beyond 10km = ${row.config_value.beyond_base_fee} DA`);
    } else {
      console.log(`${row.config_key}:`, row.config_value);
    }
  });

  console.log('\n🎉 ALL UPDATES APPLIED TO SUPABASE SUCCESSFULLY!');
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
