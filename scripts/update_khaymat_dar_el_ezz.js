import { supabaseAdmin } from '../src/config/supabase.js';

const RID = 'ec1ec482-50b4-48a1-8bec-1b77d59435d9';
const RNAME = 'خيمة دار العز للمأكولات التقليدية';
const LOGO_URL = 'https://pub-e75807f307834b89a8e0a2463ebb914f.r2.dev/dar_laaz.jpg';

const CUISINES = {
  TRADITIONAL: '8e37ad82-4332-48d7-a248-d7aee9f0daec',
  GRILLS: 'd3e000fb-6124-4758-a2b7-3f14b92c35d1',
  FAST_FOOD: 'e5021b58-9273-4d84-a56a-05da539f79db',
  HEALTHY: '13a11997-2175-4057-9129-4f4b639d8db6',
  ENTREES_FROIDES: 'ec1ec482-c001-4000-8000-000000000001',
  ENTREES_CHAUDES: 'ec1ec482-c002-4000-8000-000000000002',
};

const CATS = {
  TRADITIONAL: { id: 'ae2d2029-cb25-4905-b358-62c608695b6c', name: 'Traditional' },
  PLATS: { id: '2feb3511-4c37-4252-92b3-310936749abe', name: 'Plats' },
  GRATIN: { id: 'a9b8c7d6-e5f4-4a3b-9c2d-1e0f9a8b7c6d', name: 'Gratin' },
  PASTA: { id: 'e1f2a3b4-c5d6-4e7f-8a9b-0c1d2e3f4a5b', name: 'Pasta' },
  SOUPE: { id: 'f632e223-d09c-45bf-b0fd-62626bf15ec6', name: 'Soupe' },
  BOURAK: { id: 'af874476-ba53-481a-ae72-eed267cd9f04', name: 'Bourak' },
  SALADE: { id: '2566944d-6476-4dde-9941-726dea03a153', name: 'Salade' },
  ENTREES: { id: 'ed9cef8b-7d40-460d-b5ea-70e96032c7e7', name: 'Entrées' },
  BROCHETTES: { id: 'fcc80aee-b0f0-4c35-8a56-87047bbb028a', name: 'Brochettes' },
  CHICKEN_MEAT: { id: 'a2c95081-64f9-40ae-957d-131a351aeb7a', name: 'Chicken & Meat' },
  DRINKS: { id: '743a3403-a9a3-4c05-9c8f-07e181c43d6f', name: 'Drinks' },
  JUS: { id: '1f46cba8-1001-4c1e-9000-000000000006', name: 'Jus' },
};

const EXISTING_IMGS = {
  ZFITI: 'https://wtowqpejzxlsmgywkjvn.supabase.co/storage/v1/object/public/menu-item-images/menu-items/ec1ec482-50b4-48a1-8bec-1b77d59435d9/efe50aee-d29e-45dc-98ce-5b4e2e107cdb/food_0_1777267478665.png',
  CHAKHCHOUKHA: 'https://wtowqpejzxlsmgywkjvn.supabase.co/storage/v1/object/public/menu-item-images/menu-items/ec1ec482-50b4-48a1-8bec-1b77d59435d9/78be6466-6807-43ef-b563-eb7922a540e4/food_0_1777267892529.png',
  TCHICHA_MERMEZ: 'https://wtowqpejzxlsmgywkjvn.supabase.co/storage/v1/object/public/menu-item-images/menu-items/ec1ec482-50b4-48a1-8bec-1b77d59435d9/39548b1c-1364-4332-85a1-0c7bc2dfb847/food_0_1777268762156.png',
  TCHICHA_FRIK: 'https://wtowqpejzxlsmgywkjvn.supabase.co/storage/v1/object/public/menu-item-images/menu-items/ec1ec482-50b4-48a1-8bec-1b77d59435d9/01b8a291-c4c3-4753-8ffd-1d61c96e02ec/food_0_1777268424470.png',
  HASSOUA: 'https://wtowqpejzxlsmgywkjvn.supabase.co/storage/v1/object/public/menu-item-images/menu-items/ec1ec482-50b4-48a1-8bec-1b77d59435d9/566daa39-9677-4f4e-9e9c-65830b91c56f/food_0_1777268901628.png',
  BARBOUCHA: 'https://wtowqpejzxlsmgywkjvn.supabase.co/storage/v1/object/public/menu-item-images/menu-items/ec1ec482-50b4-48a1-8bec-1b77d59435d9/0ce90c43-6336-4dac-89d4-c9e2c2aa1856/food_0_1777269190074.png',
  RIZ: 'https://wtowqpejzxlsmgywkjvn.supabase.co/storage/v1/object/public/menu-item-images/menu-items/ec1ec482-50b4-48a1-8bec-1b77d59435d9/2b5f544c-5e9c-4f4e-9ddd-a411b2faa8c6/food_0_1777271475404.png',
  GRATIN: 'https://pub-1c3c887b3e4646a1a2129e606543df48.r2.dev/Gratin.png',
  PASTA: 'https://pub-1c3c887b3e4646a1a2129e606543df48.r2.dev/Pasta.png',
  CHORBA: 'https://wtowqpejzxlsmgywkjvn.supabase.co/storage/v1/object/public/menu-item-images/menu-items/ec1ec482-50b4-48a1-8bec-1b77d59435d9/982ad202-0d70-45cd-aedc-a1b55094ae23/food_0_1777272023654.png',
  SOUPE_LEGUMES: 'https://wtowqpejzxlsmgywkjvn.supabase.co/storage/v1/object/public/menu-item-images/menu-items/ec1ec482-50b4-48a1-8bec-1b77d59435d9/7edc735a-85b4-477c-a081-a46b7067f103/food_0_1777271936023.png',
  SALADE: 'https://pub-1c3c887b3e4646a1a2129e606543df48.r2.dev/Salade.png',
  KESRA: 'https://pub-1c3c887b3e4646a1a2129e606543df48.r2.dev/Ksra%20Zrda/rkhsas.png',
  VIANDE_VAPEUR: 'https://wtowqpejzxlsmgywkjvn.supabase.co/storage/v1/object/public/menu-item-images/menu-items/ec1ec482-50b4-48a1-8bec-1b77d59435d9/3ef13438-4dd9-40c8-a928-e4599820a0df/food_0_1777270918290.png',
  CUISSE_POULET: 'https://wtowqpejzxlsmgywkjvn.supabase.co/storage/v1/object/public/menu-item-images/menu-items/ec1ec482-50b4-48a1-8bec-1b77d59435d9/4f48c5ac-79b0-4d76-97cf-a86ec5786ea6/food_0_1777270871882.png',
  BOUZELLOUF: 'https://wtowqpejzxlsmgywkjvn.supabase.co/storage/v1/object/public/menu-item-images/menu-items/ec1ec482-50b4-48a1-8bec-1b77d59435d9/1cb4de5d-1437-435f-8d45-0e2f6f604c79/food_0_1777269746351.png',
  EAU_PETITE: 'https://wtowqpejzxlsmgywkjvn.supabase.co/storage/v1/object/public/drink_images/b-ea-plpet-1020-b-ea-plpet-1020-image_1-230217_2402.jpg',
  EAU_GRANDE: 'https://wtowqpejzxlsmgywkjvn.supabase.co/storage/v1/object/public/drink_images/eau-mineral.jpg',
  SODA_33CL: 'https://wtowqpejzxlsmgywkjvn.supabase.co/storage/v1/object/public/drink_images/soda_30cl.png',
  CANETTE: 'https://wtowqpejzxlsmgywkjvn.supabase.co/storage/v1/object/public/drink_images/cannete_coca.jpg',
  SODA_1L: 'https://wtowqpejzxlsmgywkjvn.supabase.co/storage/v1/object/public/drink_images/soda_1l.png',
  JUS_NATUREL: 'https://pub-1c3c887b3e4646a1a2129e606543df48.r2.dev/Seven%20Eleven/Jus_Nature.png',
  BOURAK: 'https://pub-1c3c887b3e4646a1a2129e606543df48.r2.dev/Traditional/%D8%A8%D9%88%D8%B1%D8%A7%D9%83.png',
  BROCHETTES: 'https://pub-66ae0208f9aa4258a7d4e176cd1b62df.r2.dev/Brochettes.png',
  BROCHETTE_ESCALOPE: 'https://pub-1c3c887b3e4646a1a2129e606543df48.r2.dev/Brochettes/Brochette%20escalope.png',
  BROCHETTE_MEAT: 'https://pub-1c3c887b3e4646a1a2129e606543df48.r2.dev/Brochettes/brochettes%20meat.png',
  BROCHETTE_KEBDA: 'https://pub-1c3c887b3e4646a1a2129e606543df48.r2.dev/Brochettes/brochettes%20kebda.png',
  BROCHETTE_MARINI: 'https://pub-1c3c887b3e4646a1a2129e606543df48.r2.dev/Brochettes/brochettes%20marini.png',
};

const GLOBAL_SUPPS = [
  { id: 'dar-el-ezz-supp-hmiss', name: 'Hmiss', name_ar: 'حميص', name_latin: 'Hmiss', price: 200, category: 'Entrées', is_available: true, display_order: 0 },
  { id: 'dar-el-ezz-supp-lben', name: 'Lben', name_ar: 'لبن', name_latin: 'Lben', price: 70, category: 'Entrées', is_available: true, display_order: 1 },
  { id: 'dar-el-ezz-supp-kesra', name: 'Kesra', name_ar: 'كسرة', name_latin: 'Kesra', price: 100, category: 'Entrées', is_available: true, display_order: 2 },
  { id: 'dar-el-ezz-supp-fromages', name: 'Assiette Fromages', name_ar: 'طبق أجبان', name_latin: 'Assiette Fromages', price: 600, category: 'Entrées', is_available: true, display_order: 3 },
  { id: 'dar-el-ezz-supp-cuisse-poulet', name: 'Cuisse de Poulet Rôtie', name_ar: 'فخذ دجاج متبل ومحمر', name_latin: 'Cuisse de Poulet Rôtie', price: 350, category: 'Chicken & Meat', is_available: true, display_order: 4 },
];

function newUuid(n) {
  return `ec1ec482-b001-4000-8000-${String(n).padStart(12, '0')}`;
}

function buildRow({
  id,
  name,
  name_latin,
  price,
  cat,
  cuisineId,
  image,
  is_drink = false,
  is_traditional = false,
  variants = null,
}) {
  let finalVariants = [];
  let finalPricing = [];

  if (variants && variants.length > 0) {
    finalVariants = variants.map((v, i) => {
      const vId = `${id}-v${i}`;
      return {
        id: vId,
        name: v.name_ar,
        name_ar: v.name_ar,
        name_latin: v.name_latin,
        description: '',
        description_ar: '',
        description_latin: '',
        is_default: i === 0,
        is_available: true,
        display_order: i,
        menu_item_id: id,
        ...(v.image ? { image: v.image } : {}),
      };
    });
    finalPricing = finalVariants.map((v, i) => ({
      id: `${v.id}-p`,
      variant_id: v.id,
      menu_item_id: id,
      size: '',
      size_ar: '',
      size_latin: '',
      portion: '',
      price: variants[i].price ?? price,
      is_default: i === 0,
      display_order: i,
      offer_types: [],
      offer_details: {},
      is_limited_offer: false,
      free_drinks_included: false,
      free_drinks_list: [],
      free_drinks_quantity: 1,
    }));
  } else {
    finalPricing = [
      {
        id: `${id}-p0`,
        size: '',
        size_ar: '',
        size_latin: '',
        portion: '',
        price,
        is_default: true,
        display_order: 0,
        offer_types: [],
        offer_details: {},
        is_limited_offer: false,
        free_drinks_included: false,
        free_drinks_list: [],
        free_drinks_quantity: 1,
      },
    ];
  }

  return {
    id,
    restaurant_id: RID,
    restaurant_name: RNAME,
    name,
    name_ar: name,
    name_latin,
    description: '',
    description_ar: '',
    description_latin: '',
    category: cat.name,
    category_id: cat.id,
    cuisine_type_id: cuisineId,
    price,
    original_price: null,
    image: image || LOGO_URL,
    images: [image || LOGO_URL],
    is_available: true,
    is_featured: false,
    preparation_time: is_drink ? 5 : 20,
    is_spicy: false,
    spice_level: 0,
    is_traditional,
    is_vegetarian: false,
    is_vegan: false,
    is_gluten_free: false,
    is_dairy_free: false,
    is_low_sodium: false,
    variants: finalVariants,
    pricing_options: finalPricing,
    // Global supplements (حميص، لبن، كسرة، طبق أجبان) on all food items
    supplements: !is_drink ? GLOBAL_SUPPS.filter(s => s.name_ar !== name) : [],
    is_limited_offer: false,
    offer_types: [],
    tax_free: false,
    available_schedule_enabled: false,
    available_from_time: null,
    available_to_time: null,
    is_drink,
    ingredients: [],
    ingredients_ar: [],
    ingredients_latin: [],
  };
}

async function run() {
  const NOW = new Date().toISOString();

  // Delete all existing menu items for RID so unified Brochettes & Salade replace the split rows cleanly
  const { error: delErr } = await supabaseAdmin
    .from('menu_items')
    .delete()
    .eq('restaurant_id', RID);
  if (delErr) throw delErr;

  let newIdx = 1;
  const rows = [
    // --- أطباق تقليدية ---
    buildRow({ id: 'efe50aee-d29e-45dc-98ce-5b4e2e107cdb', name: 'زفيطي', name_latin: 'Zfiti', price: 400, cat: CATS.TRADITIONAL, cuisineId: CUISINES.TRADITIONAL, image: EXISTING_IMGS.ZFITI, is_traditional: true }),
    buildRow({ id: '78be6466-6807-43ef-b563-eb7922a540e4', name: 'شخشوخة', name_latin: 'Chakhchoukha', price: 400, cat: CATS.TRADITIONAL, cuisineId: CUISINES.TRADITIONAL, image: EXISTING_IMGS.CHAKHCHOUKHA, is_traditional: true }),
    buildRow({ id: '39548b1c-1364-4332-85a1-0c7bc2dfb847', name: 'تشيشة مرمز', name_latin: 'Tchicha Mermez', price: 400, cat: CATS.TRADITIONAL, cuisineId: CUISINES.TRADITIONAL, image: EXISTING_IMGS.TCHICHA_MERMEZ, is_traditional: true }),
    buildRow({ id: '01b8a291-c4c3-4753-8ffd-1d61c96e02ec', name: 'تشيشة فريك', name_latin: 'Tchicha Frik', price: 400, cat: CATS.TRADITIONAL, cuisineId: CUISINES.TRADITIONAL, image: EXISTING_IMGS.TCHICHA_FRIK, is_traditional: true }),
    buildRow({ id: '566daa39-9677-4f4e-9e9c-65830b91c56f', name: 'حسوة', name_latin: 'Hassoua', price: 400, cat: CATS.TRADITIONAL, cuisineId: CUISINES.TRADITIONAL, image: EXISTING_IMGS.HASSOUA, is_traditional: true }),
    buildRow({ id: '0ce90c43-6336-4dac-89d4-c9e2c2aa1856', name: 'بربوشة (طعام)', name_latin: 'Barbouche (Couscous)', price: 400, cat: CATS.TRADITIONAL, cuisineId: CUISINES.TRADITIONAL, image: EXISTING_IMGS.BARBOUCHA, is_traditional: true }),
    buildRow({ id: newUuid(newIdx++), name: 'محجوبة', name_latin: 'Mahjouba', price: 150, cat: CATS.TRADITIONAL, cuisineId: CUISINES.TRADITIONAL, image: null, is_traditional: true }),

    // --- أطباق متنوعة (all in Plats category) ---
    buildRow({ id: newUuid(newIdx++), name: 'كمونية / كبدة مشرملة', name_latin: 'Kamounia / Kebda Mchermla', price: 700, cat: CATS.PLATS, cuisineId: CUISINES.TRADITIONAL, image: null, is_traditional: true }),
    buildRow({ id: newUuid(newIdx++), name: 'دوارة الخروف', name_latin: 'Douara', price: 600, cat: CATS.PLATS, cuisineId: CUISINES.TRADITIONAL, image: null, is_traditional: true }),
    buildRow({ id: '2b5f544c-5e9c-4f4e-9ddd-a411b2faa8c6', name: 'أرز بسمتي', name_latin: 'Riz Basmati', price: 300, cat: CATS.PLATS, cuisineId: CUISINES.TRADITIONAL, image: EXISTING_IMGS.RIZ }),
    buildRow({ id: newUuid(newIdx++), name: 'جلبانة بكريات الدجاج', name_latin: 'Djelbana Boulettes Poulet', price: 600, cat: CATS.PLATS, cuisineId: CUISINES.TRADITIONAL, image: null }),
    buildRow({ id: newUuid(newIdx++), name: 'غراتان بالدجاج', name_latin: 'Gratin Poulet', price: 500, cat: CATS.GRATIN, cuisineId: CUISINES.FAST_FOOD, image: EXISTING_IMGS.GRATIN }),
    buildRow({ id: newUuid(newIdx++), name: 'باستا 3 أجبان', name_latin: 'Pasta 3 Fromages', price: 500, cat: CATS.PASTA, cuisineId: CUISINES.FAST_FOOD, image: EXISTING_IMGS.PASTA }),
    buildRow({ id: newUuid(newIdx++), name: 'بطاطا كوشة', name_latin: 'Batata Koucha', price: 400, cat: CATS.TRADITIONAL, cuisineId: CUISINES.TRADITIONAL, image: null, is_traditional: true }),

    // --- مقبلات ساخنة ---
    buildRow({ id: '982ad202-0d70-45cd-aedc-a1b55094ae23', name: 'شربة فريك', name_latin: 'Chorba Frik', price: 300, cat: CATS.SOUPE, cuisineId: CUISINES.ENTREES_CHAUDES, image: EXISTING_IMGS.CHORBA, is_traditional: true }),
    buildRow({ id: '7edc735a-85b4-477c-a081-a46b7067f103', name: 'حساء خضر بالدجاج', name_latin: 'Soupe Légumes Poulet', price: 300, cat: CATS.SOUPE, cuisineId: CUISINES.ENTREES_CHAUDES, image: EXISTING_IMGS.SOUPE_LEGUMES }),
    buildRow({ id: newUuid(newIdx++), name: 'بوراك بالدجاج', name_latin: 'Bourak Poulet', price: 150, cat: CATS.BOURAK, cuisineId: CUISINES.ENTREES_CHAUDES, image: EXISTING_IMGS.BOURAK, is_traditional: true }),

    // --- مقبلات باردة وسلطات (Salade unified as 1 item with variants) ---
    buildRow({
      id: newUuid(newIdx++),
      name: 'سلطة',
      name_latin: 'Salade',
      price: 250,
      cat: CATS.SALADE,
      cuisineId: CUISINES.ENTREES_FROIDES,
      image: EXISTING_IMGS.SALADE,
      variants: [
        { name_ar: 'سلطة خضراء', name_latin: 'Salade Verte', price: 250 },
        { name_ar: 'سلطة جزائرية', name_latin: 'Salade Algérienne', price: 250 },
        { name_ar: 'سلطة ماسيدوان', name_latin: 'Salade Macédoine', price: 250 },
        { name_ar: 'سلطة روسية', name_latin: 'Salade Russe', price: 250 },
        { name_ar: 'سلطة المعكرونة', name_latin: 'Salade de Pâtes', price: 250 },
        { name_ar: 'طبق سلطة متنوع', name_latin: 'Assiette Salade Variée', price: 450 },
      ],
    }),
    buildRow({ id: newUuid(newIdx++), name: 'حميص', name_latin: 'Hmiss', price: 200, cat: CATS.ENTREES, cuisineId: CUISINES.TRADITIONAL, image: null, is_traditional: true }),
    buildRow({ id: newUuid(newIdx++), name: 'لبن', name_latin: 'Lben', price: 70, cat: CATS.ENTREES, cuisineId: CUISINES.TRADITIONAL, image: null, is_traditional: true }),
    buildRow({ id: newUuid(newIdx++), name: 'كسرة', name_latin: 'Kesra', price: 100, cat: CATS.ENTREES, cuisineId: CUISINES.TRADITIONAL, image: EXISTING_IMGS.KESRA, is_traditional: true }),
    buildRow({ id: newUuid(newIdx++), name: 'طبق أجبان', name_latin: 'Assiette Fromages', price: 600, cat: CATS.ENTREES, cuisineId: CUISINES.TRADITIONAL, image: null }),

    // --- مشويات / لحوم (Brochettes unified as 1 item with variants) ---
    buildRow({
      id: newUuid(newIdx++),
      name: 'بروشات',
      name_latin: 'Brochettes',
      price: 50,
      cat: CATS.BROCHETTES,
      cuisineId: CUISINES.GRILLS,
      image: EXISTING_IMGS.BROCHETTES,
      variants: [
        { name_ar: 'بروشات إسكالوب', name_latin: 'Brochettes Escalope', price: 50, image: EXISTING_IMGS.BROCHETTE_ESCALOPE },
        { name_ar: 'بروشات لحم', name_latin: 'Brochettes Viande', price: 100, image: EXISTING_IMGS.BROCHETTE_MEAT },
        { name_ar: 'بروشات كبدة خروف', name_latin: 'Brochettes Foie', price: 150, image: EXISTING_IMGS.BROCHETTE_KEBDA },
        { name_ar: 'بروشات شيش كباب', name_latin: 'Brochettes Chiche Kebab', price: 150, image: EXISTING_IMGS.BROCHETTE_MARINI },
      ],
    }),
    buildRow({ id: '3ef13438-4dd9-40c8-a928-e4599820a0df', name: 'لحم مفور', name_latin: 'Viande Vapeur', price: 1200, cat: CATS.CHICKEN_MEAT, cuisineId: CUISINES.TRADITIONAL, image: EXISTING_IMGS.VIANDE_VAPEUR, is_traditional: true }),
    buildRow({ id: '4f48c5ac-79b0-4d76-97cf-a86ec5786ea6', name: 'فخذ دجاج متبل ومحمر', name_latin: 'Cuisse de Poulet Rôtie', price: 350, cat: CATS.CHICKEN_MEAT, cuisineId: CUISINES.TRADITIONAL, image: EXISTING_IMGS.CUISSE_POULET }),
    buildRow({ id: '1cb4de5d-1437-435f-8d45-0e2f6f604c79', name: 'بوزلوف', name_latin: 'Bouzellouf', price: 1500, cat: CATS.CHICKEN_MEAT, cuisineId: CUISINES.TRADITIONAL, image: EXISTING_IMGS.BOUZELLOUF, is_traditional: true }),

    // --- Drinks ---
    buildRow({ id: 'cd70718e-1d08-430d-8f95-cf115467a663', name: 'ماء (حجم كبير)', name_latin: 'Eau Minérale 1.5 L', price: 50, cat: CATS.DRINKS, cuisineId: null, image: EXISTING_IMGS.EAU_GRANDE, is_drink: true }),
    buildRow({ id: '13298c46-e174-4821-85f0-f8265c978313', name: 'ماء (حجم صغير)', name_latin: 'Eau Minérale 0.5 L', price: 30, cat: CATS.DRINKS, cuisineId: null, image: EXISTING_IMGS.EAU_PETITE, is_drink: true }),
    buildRow({ id: '863a4eb3-e470-45f1-b7b0-67ed02978ea4', name: 'مشروب غازي (33 سل)', name_latin: 'Soda 33 cl', price: 100, cat: CATS.DRINKS, cuisineId: null, image: EXISTING_IMGS.SODA_33CL, is_drink: true }),
    buildRow({ id: '0c0a5aa4-9a4a-4cf8-a5a8-d0e996003a28', name: 'مشروب غازي (كانات)', name_latin: 'Canette 33 cl', price: 100, cat: CATS.DRINKS, cuisineId: null, image: EXISTING_IMGS.CANETTE, is_drink: true }),
    buildRow({ id: 'ac4a7e5a-30e0-484c-8a2d-a70ef8ca743b', name: 'مشروب غازي (1 ل)', name_latin: 'Soda 1 L', price: 150, cat: CATS.DRINKS, cuisineId: null, image: EXISTING_IMGS.SODA_1L, is_drink: true }),
    buildRow({
      id: 'ec1ec482-d001-4000-8000-000000000001',
      name: 'عصير طبيعي',
      name_latin: 'Jus Naturel',
      price: 250,
      cat: CATS.JUS,
      cuisineId: '95343bc8-9bdd-4e4f-9c21-e17e2c4213a2',
      image: EXISTING_IMGS.JUS_NATUREL,
      is_drink: false,
      variants: [
        { name_ar: 'فواكه', name_latin: 'Fruits', price: 250 },
        { name_ar: 'ليمون', name_latin: 'Citron', price: 250 },
      ],
    }),
  ];

  const batchSize = 5;
  for (let i = 0; i < rows.length; i += batchSize) {
    const batch = rows.slice(i, i + batchSize).map(r => ({ ...r, updated_at: NOW }));
    const { error } = await supabaseAdmin.from('menu_items').upsert(batch, { onConflict: 'id' });
    if (error) throw new Error(`Upsert batch ${i}: ${error.message}`);
    console.log(`  Upserted ${i + 1}..${Math.min(i + batchSize, rows.length)}`);
  }

  console.log(`Done! ${rows.length} items (unified Brochettes & Salade + global Hmiss supplement).`);
}

run().catch(err => {
  console.error('Fatal:', err);
  process.exit(1);
});
