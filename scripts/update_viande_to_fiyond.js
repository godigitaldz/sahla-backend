import { supabaseAdmin } from '../src/config/supabase.js';

function updateArabicViande(latin, ar) {
  if (!latin) return ar;
  const l = latin.trim().toLowerCase();
  
  // Plural/choice checks: "2 viandes", "3 viandes", "viande au choix" -> keep plural/choice
  if (/\b(2|3|4|deux|trois|quatre)\s+viandes\b/i.test(l) || /viande(s)?\s+au\s+choix/i.test(l) || /mixte/i.test(l)) {
    return ar;
  }

  // Exact matches for single viande
  if (l === 'viande' || l === 'viande hachee' || l === 'viande hachée' || l === 'viande hache' || l === 'viande haché') {
    return 'فيوند';
  }

  // Compound expressions where viande is the meat modifier:
  if (/viande/i.test(l)) {
    if (!ar) return 'فيوند';
    let updated = ar;
    // Replace "لحم مفروم" with "فيوند"
    updated = updated.replace(/لحم\s+مفروم/g, 'فيوند');
    // Replace "فيونداشي" with "فيوند"
    updated = updated.replace(/فيونداشي/g, 'فيوند');
    // Replace "باللحم" with "بالفيوند"
    updated = updated.replace(/باللحم/g, 'بالفيوند');
    // Replace standalone "لحم" with "فيوند"
    updated = updated.replace(/(^|\s)لحم(\s|$)/g, '$1فيوند$2');
    return updated.trim();
  }

  return ar;
}

async function run() {
  console.log('Fetching all menu items from Supabase...');
  const { data: allItems, error } = await supabaseAdmin.from('menu_items').select('*');
  if (error) {
    console.error('Failed to fetch menu items:', error);
    process.exit(1);
  }

  console.log(`Fetched ${allItems.length} items. Processing Viande translations...`);

  let updatedCount = 0;
  const summaryByRestaurant = {};

  for (const item of allItems) {
    let changed = false;
    let newNameAr = item.name_ar;
    let newVariants = item.variants;
    let newPricing = item.pricing_options;
    let newSupplements = item.supplements;

    // 1. Item Name
    if (/viande/i.test(item.name_latin || item.name || '')) {
      const translated = updateArabicViande(item.name_latin || item.name, item.name_ar);
      if (translated !== item.name_ar) {
        newNameAr = translated;
        changed = true;
      }
    }

    // 2. Variants
    if (Array.isArray(item.variants)) {
      newVariants = item.variants.map((v) => {
        let vChanged = false;
        let vNameAr = v.name_ar;
        if (/viande/i.test(v.name_latin || v.name || '')) {
          const translated = updateArabicViande(v.name_latin || v.name, v.name_ar);
          if (translated !== v.name_ar) {
            vNameAr = translated;
            vChanged = true;
          }
        }

        let newOptions = v.options;
        if (Array.isArray(v.options)) {
          newOptions = v.options.map((opt) => {
            if (/viande/i.test(opt.name_latin || opt.name || '')) {
              const optTranslated = updateArabicViande(opt.name_latin || opt.name, opt.name_ar);
              if (optTranslated !== opt.name_ar) {
                vChanged = true;
                return { ...opt, name_ar: optTranslated };
              }
            }
            return opt;
          });
        }

        if (vChanged) {
          changed = true;
          return { ...v, name_ar: vNameAr, options: newOptions };
        }
        return v;
      });
    }

    // 3. Pricing options
    if (Array.isArray(item.pricing_options)) {
      newPricing = item.pricing_options.map((p) => {
        if (/viande/i.test(p.size_latin || p.size || '')) {
          const translated = updateArabicViande(p.size_latin || p.size, p.size_ar);
          if (translated !== p.size_ar) {
            changed = true;
            return { ...p, size_ar: translated };
          }
        }
        return p;
      });
    }

    // 4. Supplements
    if (Array.isArray(item.supplements)) {
      newSupplements = item.supplements.map((s) => {
        if (/viande/i.test(s.name_latin || s.name || '')) {
          const translated = updateArabicViande(s.name_latin || s.name, s.name_ar);
          if (translated !== s.name_ar) {
            changed = true;
            return { ...s, name_ar: translated };
          }
        }
        return s;
      });
    }

    if (changed) {
      const nowIso = new Date().toISOString();
      const { error: updateErr } = await supabaseAdmin
        .from('menu_items')
        .update({
          name_ar: newNameAr,
          variants: newVariants,
          pricing_options: newPricing,
          supplements: newSupplements,
          updated_at: nowIso,
        })
        .eq('id', item.id);

      if (updateErr) {
        console.error(`Failed to update item ${item.id} (${item.name}):`, updateErr);
      } else {
        updatedCount++;
        const restName = item.restaurant_name || 'Unknown Restaurant';
        if (!summaryByRestaurant[restName]) summaryByRestaurant[restName] = [];
        summaryByRestaurant[restName].push(item.name);
      }
    }
  }

  console.log(`\nSuccessfully updated ${updatedCount} menu items across all restaurants!`);
  console.log('\nUpdates by restaurant:');
  for (const [rest, items] of Object.entries(summaryByRestaurant)) {
    console.log(`- ${rest} (${items.length} items): ${items.join(', ')}`);
  }
}

run().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
