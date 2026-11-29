import { supabaseAdmin } from '../src/config/supabase.js';

const sizePattern = /^(s|m|l|xl|xxl|small|medium|large|grand|moyen|petit|1\/2|1\/4|portion|double|simple)$/i;

function updateArabicViande(latin, ar) {
  if (!latin) return ar;
  const l = latin.trim().toLowerCase();
  if (/\b(2|3|4|deux|trois|quatre)\s+viandes\b/i.test(l) || /viande(s)?\s+au\s+choix/i.test(l) || /mixte/i.test(l)) {
    return ar;
  }
  if (l === 'viande' || l === 'viande hachee' || l === 'viande hachée' || l === 'viande hache' || l === 'viande haché') {
    return 'فيوند';
  }
  if (/viande/i.test(l)) {
    if (!ar) return 'فيوند';
    let updated = ar;
    updated = updated.replace(/لحم\s+مفروم/g, 'فيوند');
    updated = updated.replace(/فيونداشي/g, 'فيوند');
    updated = updated.replace(/باللحم/g, 'بالفيوند');
    updated = updated.replace(/(^|\s)لحم(\s|$)/g, '$1فيوند$2');
    return updated.trim();
  }
  return ar;
}

export async function getTransformPlan() {
  const { data: allItems, error } = await supabaseAdmin.from('menu_items').select('*');
  if (error) throw error;

  const planned = [];

  for (const item of allItems) {
    const v = item.variants || [];
    const p = item.pricing_options || [];

    // Only process items where variants has 1 single dummy/flavor variant and multiple options
    if (v.length === 1 && p.length > 1) {
      const sizes = p.map(po => (po.size || po.size_latin || '').trim());
      const areActualSizes = sizes.every(s => sizePattern.test(s) || /^\d+(\.\d+)?\s*(l|cl|ml|g|kg)$/i.test(s));

      // Skip actual size options (like M, L, XL or Box Crepe S, M, L, XL)
      if (areActualSizes) continue;

      // Also skip if any option explicitly looks like a size
      if (item.name === 'Box Crepe' || item.name === 'Tacos Mexicain') continue;

      const newVariants = p.map((po, index) => {
        const rawName = (po.size || po.size_latin || `Option ${index + 1}`).trim();
        let nameAr = (po.size_ar || po.size || rawName).trim();
        const nameLatin = (po.size_latin || po.size || rawName).trim();

        // Enforce Viande -> فيوند
        nameAr = updateArabicViande(nameLatin, nameAr);

        return {
          id: po.id && !po.id.includes('_price') ? po.id : `${item.id}_var_${index}`,
          name: rawName,
          name_ar: nameAr,
          name_latin: nameLatin,
          is_default: po.is_default || index === 0,
          is_available: true,
          display_order: po.display_order ?? index,
          description: po.description || '',
          description_ar: po.description_ar || '',
          description_latin: po.description_latin || '',
          menu_item_id: item.id,
        };
      });

      const newPricing = newVariants.map((variant, index) => {
        const po = p[index];
        return {
          id: `${variant.id}_price`,
          variant_id: variant.id,
          menu_item_id: item.id,
          price: po.price,
          size: '',
          size_ar: '',
          size_latin: '',
          portion: '',
          is_default: variant.is_default,
          display_order: index,
          offer_types: po.offer_types || [],
          offer_details: po.offer_details || {},
          is_limited_offer: po.is_limited_offer || false,
          free_drinks_included: po.free_drinks_included || false,
          free_drinks_list: po.free_drinks_list || [],
          free_drinks_quantity: po.free_drinks_quantity || 1,
        };
      });

      planned.push({
        item,
        oldVariantName: v[0].name,
        newVariants,
        newPricing,
      });
    }
  }

  return planned;
}
