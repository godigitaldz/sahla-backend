import fs from 'node:fs';
import { supabaseAdmin } from '../src/config/supabase.js';

async function main() {
  const { data: allItems, error } = await supabaseAdmin
    .from('menu_items')
    .select('id, name, name_ar, variants, pricing_options, supplements')
    .order('restaurant_name');

  if (error) {
    console.error(error);
    process.exit(1);
  }

  let sql = `-- Migration: 20261129153000_restructure_menu_variants.sql\n-- Description: Restructure items with single dummy variant and flavor pricing options into distinct variants\n\n`;

  let count = 0;
  for (const item of allItems) {
    if (Array.isArray(item.variants) && item.variants.length > 1) {
      count++;
      const vJson = JSON.stringify(item.variants).replace(/'/g, "''");
      const pJson = JSON.stringify(item.pricing_options).replace(/'/g, "''");
      sql += `UPDATE public.menu_items SET variants = '${vJson}'::jsonb, pricing_options = '${pJson}'::jsonb, updated_at = NOW() WHERE id = '${item.id}';\n`;
    }
  }

  fs.writeFileSync('supabase/migrations/20261129153000_restructure_menu_variants.sql', sql);
  console.log('Wrote SQL migration for', count, 'items in sahla-backend');

  const mobileMigrationPath = '/Users/macamine/Desktop/Sahla V1.0.0/supabase/migrations/20261129153000_restructure_menu_variants.sql';
  if (fs.existsSync('/Users/macamine/Desktop/Sahla V1.0.0/supabase/migrations')) {
    fs.writeFileSync(mobileMigrationPath, sql);
    console.log('Copied SQL migration to Sahla V1.0.0');
  }
}

main().catch(console.error);
