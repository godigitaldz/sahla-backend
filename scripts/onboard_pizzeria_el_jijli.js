import { createClient } from '@supabase/supabase-js';

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
);

const RESTAURANT_ID = 'f11e0001-0000-4000-8000-000000000002';
const REQUEST_ID = 'f11e0001-0000-4000-8000-000000000001';

const RESTAURANT_NAME = 'بيتزيريا الجيجلي - حي المجاهدين -';
const RESTAURANT_NAME_LATIN = 'Pizzeria El Jijli - Hai El Moujahidine';
const PHONE_E164 = '+213675111129';
const ADDRESS = 'حي المجاهدين، بسكرة';
const LATITUDE = 34.861175;
const LONGITUDE = 5.720181;
const LOGO_AND_COVER = 'https://pub-e75807f307834b89a8e0a2463ebb914f.r2.dev/Pizzeria-Jijli.png';
const LTO_IMAGE = 'https://pub-1c3c887b3e4646a1a2129e606543df48.r2.dev/Pizzeria%20Jill/Offer_Pizza-Margherite_Melfouf-Chwarma_Gazouz-33cl.png';

const CATS = {
  PIZZA: { id: 'd54806cf-adb6-43ce-ae11-10d45bd8d479', name: 'Pizza' },
  PLATS: { id: '2feb3511-4c37-4252-92b3-310936749abe', name: 'Plats' },
  MATLOUA: { id: '0eedae08-bb33-4d3b-987c-80031ba2153a', name: 'Matloua' },
  TACOS: { id: '34f33e8b-8bf2-4121-b905-3f9b1686d6c1', name: 'Tacos' },
  BURGER: { id: '94e67ac0-ff8b-400f-8722-a872cfca15c4', name: 'Burger' },
  MALFOUF: { id: 'a84b5880-04bd-4d27-8739-52306b5e53f4', name: 'Malfouf' },
  SANDWICH: { id: '842f79fa-b4fc-426d-a73d-11281178bc44', name: 'Sandwich' },
  PANINI: { id: 'b258509d-3464-4ca8-992f-29b68177aaeb', name: 'Panini' },
};

const CUISINES = {
  ITALIEN: 'cc2ad176-9c14-4e53-be03-ecd5be102a35',
  FAST_FOOD: 'e5021b58-9273-4d84-a56a-05da539f79db',
  PLATS: 'e6007001-c001-4000-8000-000000000005',
};

const DAILY_HOURS = Object.fromEntries(
  ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((d) => [
    d,
    {
      open: d === 'friday' ? '17:00' : '10:30',
      close: '20:00',
      isOpen: true,
      breakEnabled: false,
      hasBreak: false,
      breakStart: null,
      breakEnd: null,
    },
  ]),
);

function itemUuid(n) {
  return `f11e0002-0001-4000-8000-${String(n).padStart(12, '0')}`;
}

function buildItem(idx, { name, name_latin, price, cat, cuisineId, prep = 20 }) {
  const id = itemUuid(idx);
  return {
    id,
    restaurant_id: RESTAURANT_ID,
    restaurant_name: RESTAURANT_NAME,
    name,
    name_ar: name,
    name_latin,
    description: name_latin,
    description_ar: name,
    description_latin: name_latin,
    category: cat.name,
    category_id: cat.id,
    cuisine_type_id: cuisineId,
    price,
    image: null,
    images: [],
    is_available: true,
    is_featured: false,
    is_limited_offer: false,
    is_drink: false,
    is_traditional: false,
    is_spicy: false,
    spice_level: 0,
    preparation_time: prep,
    variants: [],
    pricing_options: [
      {
        id: `${id}-p0`,
        menu_item_id: id,
        variant_id: null,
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
    ],
    supplements: [],
    ingredients: [],
    ingredients_ar: [],
    ingredients_latin: [],
    free_drinks_included: false,
    free_drinks_list: [],
    free_drinks_quantity: 1,
  };
}

async function main() {
  const NOW = new Date().toISOString();

  // 1. Find or create owner auth user + user_profiles
  let ownerId;
  const { data: existingProf, error: pFindErr } = await supabaseAdmin
    .from('user_profiles')
    .select('id')
    .eq('phone', PHONE_E164)
    .limit(1);
  if (pFindErr) throw pFindErr;

  if (existingProf && existingProf.length > 0) {
    ownerId = existingProf[0].id;
    console.log('Found existing user_profile:', ownerId);
  } else {
    const { data: createdAuth, error: authErr } = await supabaseAdmin.auth.admin.createUser({
      phone: PHONE_E164,
      phone_confirm: true,
      user_metadata: { name: RESTAURANT_NAME, full_name: RESTAURANT_NAME },
    });
    if (authErr) throw new Error('auth.admin.createUser: ' + authErr.message);
    ownerId = createdAuth.user.id;
    console.log('Created auth user:', ownerId);
  }

  const { error: profErr } = await supabaseAdmin.from('user_profiles').upsert(
    {
      id: ownerId,
      role: 'restaurant_owner',
      name: RESTAURANT_NAME,
      full_name: RESTAURANT_NAME,
      phone: PHONE_E164,
      is_active: true,
      is_verified: true,
      language_preference: 'ar',
      updated_at: NOW,
    },
    { onConflict: 'id' },
  );
  if (profErr) throw profErr;

  // 2. Create & approve restaurant_request
  const { error: reqErr } = await supabaseAdmin.from('restaurant_requests').upsert(
    {
      id: REQUEST_ID,
      user_id: ownerId,
      user_name: RESTAURANT_NAME,
      user_email: '',
      restaurant_name: RESTAURANT_NAME,
      restaurant_description: 'بيتزا، طاكوس، ملفوف، مطلوع، برغر، ساندويتش وأطباق متنوعة',
      restaurant_address: ADDRESS,
      restaurant_phone: PHONE_E164,
      status: 'approved',
      rejection_reason: null,
      reviewed_by: 'System Admin',
      reviewed_at: NOW,
      wilaya: 'Biskra',
      city: 'Biskra',
      state: 'Biskra',
      logo_url: LOGO_AND_COVER,
      cover_image_url: LOGO_AND_COVER,
      latitude: LATITUDE,
      longitude: LONGITUDE,
      opening_hours: DAILY_HOURS,
      closing_hours: DAILY_HOURS,
      updated_at: NOW,
    },
    { onConflict: 'id' },
  );
  if (reqErr) throw reqErr;
  console.log('Approved restaurant_request:', REQUEST_ID);

  // 3. Create or update restaurant (is_new = false)
  const restPayload = {
    owner_id: ownerId,
    name: RESTAURANT_NAME,
    name_ar: RESTAURANT_NAME,
    name_latin: RESTAURANT_NAME_LATIN,
    description: 'بيتزا، طاكوس، ملفوف، مطلوع، برغر، ساندويتش وأطباق متنوعة',
    phone: PHONE_E164,
    address_line1: ADDRESS,
    city: 'Biskra',
    state: 'Biskra',
    wilaya: 'Biskra',
    postal_code: '07000',
    latitude: LATITUDE,
    longitude: LONGITUDE,
    rating: 5.0,
    review_count: 0,
    delivery_fee: 0,
    minimum_order: 200,
    estimated_delivery_time: 25,
    is_open: true,
    is_featured: true,
    is_verified: true,
    is_new: false,
    home_food: false,
    public_slug: 'pizzeria-el-jijli',
    is_public_web_enabled: true,
    business_timezone: 'Africa/Algiers',
    logo_url: LOGO_AND_COVER,
    image: LOGO_AND_COVER,
    cover_image_url: LOGO_AND_COVER,
    opening_hours: DAILY_HOURS,
    closing_hours: DAILY_HOURS,
    updated_at: NOW,
  };
  const { data: existingRest } = await supabaseAdmin
    .from('restaurants')
    .select('id')
    .eq('id', RESTAURANT_ID)
    .maybeSingle();
  const { error: restErr } = existingRest
    ? await supabaseAdmin.from('restaurants').update(restPayload).eq('id', RESTAURANT_ID)
    : await supabaseAdmin.from('restaurants').insert({ id: RESTAURANT_ID, ...restPayload });
  if (restErr) throw restErr;
  console.log('Created/updated restaurant:', RESTAURANT_ID, RESTAURANT_NAME);

  // 4. Build 47 menu items (empty images, no fallback)
  let idx = 1;
  const items = [
    // --- أطباق (Plats) ---
    buildItem(idx++, { name: 'بلا سكالوب باني', name_latin: 'Plat Escalope Pané', price: 500, cat: CATS.PLATS, cuisineId: CUISINES.PLATS }),
    buildItem(idx++, { name: 'بلا لحم مرحي', name_latin: 'Plat Viande Hachée', price: 500, cat: CATS.PLATS, cuisineId: CUISINES.PLATS }),
    buildItem(idx++, { name: 'بلا مرقاز', name_latin: 'Plat Merguez', price: 500, cat: CATS.PLATS, cuisineId: CUISINES.PLATS }),
    buildItem(idx++, { name: 'بلا كبدة', name_latin: 'Plat Kebda', price: 600, cat: CATS.PLATS, cuisineId: CUISINES.PLATS }),
    buildItem(idx++, { name: 'بلا سبيسيال', name_latin: 'Plat Spécial', price: 1000, cat: CATS.PLATS, cuisineId: CUISINES.PLATS }),
    buildItem(idx++, { name: 'بلا كباب', name_latin: 'Plat Kebab', price: 600, cat: CATS.PLATS, cuisineId: CUISINES.PLATS }),

    // --- مطلوع (Matloua) ---
    buildItem(idx++, { name: 'مطلوع شاورما', name_latin: 'Matloua Shawarma', price: 300, cat: CATS.MATLOUA, cuisineId: CUISINES.FAST_FOOD }),
    buildItem(idx++, { name: 'مطلوع سكالوب', name_latin: 'Matloua Escalope', price: 300, cat: CATS.MATLOUA, cuisineId: CUISINES.FAST_FOOD }),
    buildItem(idx++, { name: 'مطلوع مرقاز', name_latin: 'Matloua Merguez', price: 300, cat: CATS.MATLOUA, cuisineId: CUISINES.FAST_FOOD }),
    buildItem(idx++, { name: 'مطلوع لحم مرحي', name_latin: 'Matloua Viande Hachée', price: 300, cat: CATS.MATLOUA, cuisineId: CUISINES.FAST_FOOD }),
    buildItem(idx++, { name: 'مطلوع كبدة', name_latin: 'Matloua Kebda', price: 350, cat: CATS.MATLOUA, cuisineId: CUISINES.FAST_FOOD }),
    buildItem(idx++, { name: 'مطلوع ميلونج', name_latin: 'Matloua Mélange', price: 400, cat: CATS.MATLOUA, cuisineId: CUISINES.FAST_FOOD }),

    // --- بيتزا (Pizza) ---
    buildItem(idx++, { name: 'بيتزا عادي', name_latin: 'Pizza Simple', price: 250, cat: CATS.PIZZA, cuisineId: CUISINES.ITALIEN }),
    buildItem(idx++, { name: 'بيتزا تونة', name_latin: 'Pizza Thon', price: 400, cat: CATS.PIZZA, cuisineId: CUISINES.ITALIEN }),
    buildItem(idx++, { name: 'بيتزا شومبينيون', name_latin: 'Pizza Champignons', price: 400, cat: CATS.PIZZA, cuisineId: CUISINES.ITALIEN }),
    buildItem(idx++, { name: 'بيتزا فيونداشي', name_latin: 'Pizza Viande Hachée', price: 400, cat: CATS.PIZZA, cuisineId: CUISINES.ITALIEN }),
    buildItem(idx++, { name: 'بيتزا بوازي', name_latin: 'Pizza Boisée', price: 400, cat: CATS.PIZZA, cuisineId: CUISINES.ITALIEN }),
    buildItem(idx++, { name: 'بيتزا بولي', name_latin: 'Pizza Poulet', price: 500, cat: CATS.PIZZA, cuisineId: CUISINES.ITALIEN }),
    buildItem(idx++, { name: 'بيتزا 3 فورماج', name_latin: 'Pizza 3 Fromages', price: 600, cat: CATS.PIZZA, cuisineId: CUISINES.ITALIEN }),
    buildItem(idx++, { name: 'بيتزا 4 فصول', name_latin: 'Pizza 4 Saisons', price: 600, cat: CATS.PIZZA, cuisineId: CUISINES.ITALIEN }),
    buildItem(idx++, { name: 'بيتزا سبيسيال', name_latin: 'Pizza Spéciale', price: 700, cat: CATS.PIZZA, cuisineId: CUISINES.ITALIEN }),

    // --- طاكوس (Tacos) ---
    buildItem(idx++, { name: 'طاكوس شاورما', name_latin: 'Tacos Shawarma', price: 400, cat: CATS.TACOS, cuisineId: CUISINES.FAST_FOOD }),
    buildItem(idx++, { name: 'طاكوس سكالوب', name_latin: 'Tacos Escalope', price: 400, cat: CATS.TACOS, cuisineId: CUISINES.FAST_FOOD }),
    buildItem(idx++, { name: 'طاكوس مرقاز', name_latin: 'Tacos Merguez', price: 400, cat: CATS.TACOS, cuisineId: CUISINES.FAST_FOOD }),
    buildItem(idx++, { name: 'طاكوس كبدة', name_latin: 'Tacos Kebda', price: 450, cat: CATS.TACOS, cuisineId: CUISINES.FAST_FOOD }),
    buildItem(idx++, { name: 'طاكوس ميكس', name_latin: 'Tacos Mixte', price: 500, cat: CATS.TACOS, cuisineId: CUISINES.FAST_FOOD }),

    // --- برغر (Burger) ---
    buildItem(idx++, { name: 'برغر عادي', name_latin: 'Burger Simple', price: 250, cat: CATS.BURGER, cuisineId: CUISINES.FAST_FOOD, prep: 15 }),
    buildItem(idx++, { name: 'برغر سكالوب', name_latin: 'Burger Escalope', price: 250, cat: CATS.BURGER, cuisineId: CUISINES.FAST_FOOD, prep: 15 }),
    buildItem(idx++, { name: 'برغر سبيسيال', name_latin: 'Burger Spécial', price: 300, cat: CATS.BURGER, cuisineId: CUISINES.FAST_FOOD, prep: 15 }),

    // --- ملفوف (Malfouf) ---
    buildItem(idx++, { name: 'ملفوف شاورما', name_latin: 'Malfouf Shawarma', price: 300, cat: CATS.MALFOUF, cuisineId: CUISINES.FAST_FOOD }),
    buildItem(idx++, { name: 'ملفوف سكالوب', name_latin: 'Malfouf Escalope', price: 300, cat: CATS.MALFOUF, cuisineId: CUISINES.FAST_FOOD }),
    buildItem(idx++, { name: 'ملفوف مرقاز', name_latin: 'Malfouf Merguez', price: 300, cat: CATS.MALFOUF, cuisineId: CUISINES.FAST_FOOD }),
    buildItem(idx++, { name: 'ملفوف لحم مرحي', name_latin: 'Malfouf Viande Hachée', price: 300, cat: CATS.MALFOUF, cuisineId: CUISINES.FAST_FOOD }),
    buildItem(idx++, { name: 'ملفوف كبدة', name_latin: 'Malfouf Kebda', price: 350, cat: CATS.MALFOUF, cuisineId: CUISINES.FAST_FOOD }),
    buildItem(idx++, { name: 'ملفوف ميلونج', name_latin: 'Malfouf Mélange', price: 400, cat: CATS.MALFOUF, cuisineId: CUISINES.FAST_FOOD }),

    // --- ساندويتش (Sandwich & Panini) ---
    buildItem(idx++, { name: 'ساندويتش شاورما', name_latin: 'Sandwich Shawarma', price: 300, cat: CATS.SANDWICH, cuisineId: CUISINES.FAST_FOOD, prep: 15 }),
    buildItem(idx++, { name: 'ساندويتش سكالوب', name_latin: 'Sandwich Escalope', price: 300, cat: CATS.SANDWICH, cuisineId: CUISINES.FAST_FOOD, prep: 15 }),
    buildItem(idx++, { name: 'ساندويتش مرقاز', name_latin: 'Sandwich Merguez', price: 300, cat: CATS.SANDWICH, cuisineId: CUISINES.FAST_FOOD, prep: 15 }),
    buildItem(idx++, { name: 'ساندويتش كبدة دجاج', name_latin: 'Sandwich Kebda Poulet', price: 350, cat: CATS.SANDWICH, cuisineId: CUISINES.FAST_FOOD, prep: 15 }),
    buildItem(idx++, { name: 'ساندويتش لحم مرحي', name_latin: 'Sandwich Viande Hachée', price: 300, cat: CATS.SANDWICH, cuisineId: CUISINES.FAST_FOOD, prep: 15 }),
    buildItem(idx++, { name: 'ساندويتش سكالوب باني', name_latin: 'Sandwich Escalope Pané', price: 300, cat: CATS.SANDWICH, cuisineId: CUISINES.FAST_FOOD, prep: 15 }),
    buildItem(idx++, { name: 'ساندويتش شيش طاووق', name_latin: 'Sandwich Chiche Taouk', price: 300, cat: CATS.SANDWICH, cuisineId: CUISINES.FAST_FOOD, prep: 15 }),
    buildItem(idx++, { name: 'ساندويتش كباب', name_latin: 'Sandwich Kebab', price: 350, cat: CATS.SANDWICH, cuisineId: CUISINES.FAST_FOOD, prep: 15 }),
    buildItem(idx++, { name: 'ساندويتش ميلونج', name_latin: 'Sandwich Mélange', price: 450, cat: CATS.SANDWICH, cuisineId: CUISINES.FAST_FOOD, prep: 15 }),
    buildItem(idx++, { name: 'ساندويتش 3 فرماج', name_latin: 'Sandwich 3 Fromages', price: 450, cat: CATS.SANDWICH, cuisineId: CUISINES.FAST_FOOD, prep: 15 }),
    buildItem(idx++, { name: 'بانيني طون', name_latin: 'Panini Thon', price: 300, cat: CATS.PANINI, cuisineId: CUISINES.FAST_FOOD, prep: 15 }),
    buildItem(idx++, { name: 'ساندويتش فريت أوملات', name_latin: 'Sandwich Frites Omelette', price: 150, cat: CATS.SANDWICH, cuisineId: CUISINES.FAST_FOOD, prep: 10 }),
  ];

  // 5. Daily LTO Offer
  const ltoId = 'f11e0003-0000-4000-8000-000000000001';
  const startUtcTz = '2026-12-02T23:00:00+00:00';
  const endUtcTz = '2026-12-03T22:59:59+00:00';
  const startUtcZ = '2026-12-02T23:00:00Z';
  const endUtcZ = '2026-12-03T22:59:59Z';
  const bundleItems = [
    { name: 'Pizza Margherita', name_ar: 'بيتزا مارغريت', quantity: 1, name_latin: 'Pizza Margherita' },
    { name: 'Malfouf Shawarma', name_ar: 'ملفوف شاورما', quantity: 1, name_latin: 'Malfouf Shawarma' },
    { name: 'Boisson 33cl', name_ar: 'مشروب 33 سل', quantity: 1, name_latin: 'Boisson 33cl' },
  ];

  items.push({
    id: ltoId,
    restaurant_id: RESTAURANT_ID,
    restaurant_name: RESTAURANT_NAME,
    name: 'عرض بيتزا و ملفوف شاورما و مشروب 33 سل',
    name_ar: 'عرض بيتزا و ملفوف شاورما و مشروب 33 سل',
    name_latin: 'Offre Pizza + Malfouf Shawarma + Boisson 33cl',
    description: 'Daily combo: Pizza + Malfouf Shawarma + Boisson 33cl',
    description_ar: 'عرض يومي: بيتزا + ملفوف شاورما + مشروب 33 سل',
    description_latin: 'Daily combo: Pizza + Malfouf Shawarma + Boisson 33cl',
    category: 'Limited Time Offer',
    category_id: null,
    cuisine_type_id: CUISINES.FAST_FOOD,
    price: 500,
    original_price: 700,
    image: LTO_IMAGE,
    images: [LTO_IMAGE],
    is_available: true,
    is_featured: false,
    is_limited_offer: true,
    is_drink: false,
    is_traditional: false,
    is_spicy: false,
    spice_level: 0,
    preparation_time: 25,
    offer_types: ['special_price'],
    offer_start_at: startUtcTz,
    offer_end_at: endUtcTz,
    offer_details: {
      timezone: 'Africa/Algiers',
      recurrence: 'daily',
      offer_price: 500,
      original_price: 700,
      discount_amount: 200,
      discount_type: 'fixed_special_price',
      bundle_items: bundleItems,
      daily_schedule: { open: '00:00:00', close: '23:59:59' },
      recurrence_anchor: { dow: 4, epoch_date: '2026-12-03', start_time: '00:00:00', end_time: '23:59:59' },
    },
    variants: [
      {
        id: 'confirm_offer',
        name: 'اضغط هنا لتأكيد الطلب',
        name_ar: 'اضغط هنا لتأكيد الطلب',
        name_latin: 'Tap here to confirm order',
        price: 0,
        is_default: true,
        is_required: true,
        is_available: true,
        display_order: 0,
        options: [
          {
            id: 'standard_offer',
            name: 'Standard Offer',
            name_ar: 'العرض القياسي',
            name_latin: 'Standard Offer',
            price: 0,
            is_default: true,
            is_available: true,
          },
        ],
      },
    ],
    pricing_options: [
      {
        id: 'f11e0003-2222-4000-8000-000000000001',
        menu_item_id: ltoId,
        variant_id: null,
        size: 'Offre',
        size_ar: 'عرض',
        size_latin: 'Offre',
        portion: 'Limited Time Offer',
        price: 500,
        original_price: 700,
        is_default: true,
        is_limited_offer: true,
        offer_types: ['special_price'],
        offer_start_at: startUtcZ,
        offer_end_at: endUtcZ,
        offer_details: {
          bundle_items: bundleItems,
          discount_type: 'fixed_special_price',
          discount_amount: 200,
        },
        display_order: 0,
        description: '',
        description_ar: '',
        description_latin: '',
        free_drinks_included: false,
        free_drinks_list: [],
        free_drinks_quantity: 1,
        created_at: NOW,
        updated_at: NOW,
      },
    ],
    supplements: [],
    ingredients: [],
    ingredients_ar: [],
    ingredients_latin: [],
    free_drinks_included: false,
    free_drinks_list: [],
    free_drinks_quantity: 1,
  });

  // Upsert menu items in batches of 10
  for (let i = 0; i < items.length; i += 10) {
    const batch = items.slice(i, i + 10).map((r) => ({ ...r, updated_at: NOW }));
    const { error } = await supabaseAdmin.from('menu_items').upsert(batch, { onConflict: 'id' });
    if (error) throw new Error(`Upsert batch ${i}: ${error.message}`);
  }

  console.log(`Done! Upserted ${items.length} items (47 regular + 1 daily LTO).`);
}

main().catch((err) => {
  console.error('Fatal:', err);
  process.exit(1);
});
