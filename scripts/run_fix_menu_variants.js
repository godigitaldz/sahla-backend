import { supabaseAdmin } from '../src/config/supabase.js';
import { getTransformPlan } from './fix_menu_variants_structure.js';

async function main() {
  const isApply = process.argv.includes('--apply');
  console.log(`Running in ${isApply ? 'APPLY' : 'DRY RUN'} mode...`);

  const plan = await getTransformPlan();
  console.log(`Found ${plan.length} items to restructure into proper variants.\n`);

  let successCount = 0;

  for (const entry of plan) {
    const { item, oldVariantName, newVariants, newPricing } = entry;
    console.log(`[${item.restaurant_name}] ${item.name} (${item.id}):`);
    console.log(`  Old variant: "${oldVariantName}" (1 variant, ${newVariants.length} pricing options)`);
    console.log(`  New variants: ${newVariants.map(v => `"${v.name}" (${v.name_ar})`).join(', ')}`);

    if (isApply) {
      const nowIso = new Date().toISOString();
      const { error } = await supabaseAdmin
        .from('menu_items')
        .update({
          variants: newVariants,
          pricing_options: newPricing,
          updated_at: nowIso,
        })
        .eq('id', item.id);

      if (error) {
        console.error(`  ERROR updating ${item.name}:`, error.message);
      } else {
        successCount++;
        console.log(`  SUCCESS: Restructured ${newVariants.length} variants!`);
      }
    }
  }

  if (isApply) {
    console.log(`\nSuccessfully applied restructure to ${successCount} items!`);
  } else {
    console.log(`\nDry run complete for ${plan.length} items. Run with --apply to execute.`);
  }
}

main().catch(console.error);
