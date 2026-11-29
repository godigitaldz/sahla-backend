import fs from 'node:fs';
import { supabaseAdmin } from '../src/config/supabase.js';

async function main() {
  const { data: allItems, error } = await supabaseAdmin
    .from('menu_items')
    .select('id, name, name_ar, variants, pricing_options, supplements')
    .order('id');

  if (error) {
    console.error(error);
    process.exit(1);
  }

  let sql = `-- Migration: 20261129084000_update_viande_to_fiyond.sql\n-- Description: Standardize all Latin "Viande" / "Viande Hachée" Arabic translations to "فيوند" across menu_items\n\n`;

  let count = 0;
  for (const item of allItems) {
    const str = JSON.stringify(item);
    if (/فيوند/.test(str)) {
      count++;
      const vJson = JSON.stringify(item.variants).replace(/'/g, "''");
      const pJson = JSON.stringify(item.pricing_options).replace(/'/g, "''");
      const sJson = JSON.stringify(item.supplements).replace(/'/g, "''");
      const nameAr = (item.name_ar || '').replace(/'/g, "''");
      sql += `UPDATE public.menu_items SET name_ar = '${nameAr}', variants = '${vJson}'::jsonb, pricing_options = '${pJson}'::jsonb, supplements = '${sJson}'::jsonb, updated_at = NOW() WHERE id = '${item.id}';\n`;
    }
  }

  fs.writeFileSync('supabase/migrations/20261129084000_update_viande_to_fiyond.sql', sql);
  console.log('Wrote SQL migration for', count, 'items');

  // Also check if mobile app directory exists and copy it there
  const mobileMigrationPath = '/Users/macamine/Desktop/Sahla V1.0.0/supabase/migrations/20261129084000_update_viande_to_fiyond.sql';
  if (fs.existsSync('/Users/macamine/Desktop/Sahla V1.0.0/supabase/migrations')) {
    fs.writeFileSync(mobileMigrationPath, sql);
    console.log('Copied SQL migration to Sahla V1.0.0');
  }
}

main().catch(console.error);
