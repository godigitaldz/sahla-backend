import { createClient } from '@supabase/supabase-js';

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
);

const RESTAURANT_ID = 'c4a00001-0000-4000-8000-000000000002';
const REQUEST_ID = 'c4a00001-0000-4000-8000-000000000001';

const RESTAURANT_NAME = 'شواط - سوق الأربعاء -';
const RESTAURANT_NAME_LATIN = 'Chawat - Souk El Arbaa';
const PHONE_E164 = '+213666257532';
const ADDRESS = 'سوق الأربعاء، بسكرة';
const LATITUDE = 34.837362;
const LONGITUDE = 5.734487;
const LOGO_AND_COVER = 'https://pub-e75807f307834b89a8e0a2463ebb914f.r2.dev/chawat.jpg';
const CHAWAT_IMG = 'https://pub-1c3c887b3e4646a1a2129e606543df48.r2.dev/chat%20soug%20larbaa/Chawat.png';
const LTO_IMG = 'https://pub-1c3c887b3e4646a1a2129e606543df48.r2.dev/chat%20soug%20larbaa/Offer_2x-Chawat_Gazouz-33cl.png';

const CAT_BURGER = { id: '94e67ac0-ff8b-400f-8722-a872cfca15c4', name: 'Burger' };
const CUISINE_FAST_FOOD = 'e5021b58-9273-4d84-a56a-05da539f79db';

const DAILY_HOURS = Object.fromEntries(
  ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((d) => [
    d,
    {
      open: d === 'friday' ? '17:00' : '11:00',
      close: '22:00',
      isOpen: true,
      breakEnabled: false,
      hasBreak: false,
      breakStart: null,
      breakEnd: null,
    },
  ]),
);

function buildItem(idx, { name, name_latin, price, desc_ar, desc_latin }) {
  const id = `c4a00002-0001-4000-8000-${String(idx).padStart(12, '0')}`;
  return {
    id,
    restaurant_id: RESTAURANT_ID,
    restaurant_name: RESTAURANT_NAME,
    name,
    name_ar: name,
    name_latin,
    description: desc_latin,
    description_ar: desc_ar,
    description_latin: desc_latin,
    category: CAT_SANDWICH.name,
    category_id: CAT_SANDWICH.id,
    cuisine_type_id: CUISINE_FAST_FOOD,
    price,
    image: CHAWAT_IMG,
    images: [CHAWAT_IMG],
    is_available: true,
    is_featured: false,
    is_limited_offer: false,
    is_drink: false,
    is_traditional: false,
    is_spicy: false,
    spice_level: 0,
    preparation_time: 15,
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

  // 1. Owner auth + profile
  let ownerId;
  const { data: existingProf, error: pErr } = await supabaseAdmin
    .from('user_profiles')
    .select('id')
    .eq('phone', PHONE_E164)
    .limit(1);
  if (pErr) throw pErr;

  if (existingProf && existingProf.length > 0) {
    ownerId = existingProf[0].id;
  } else {
    const { data: createdAuth, error: authErr } = await supabaseAdmin.auth.admin.createUser({
      phone: PHONE_E164,
      phone_confirm: true,
      user_metadata: { name: RESTAURANT_NAME, full_name: RESTAURANT_NAME },
    });
    if (authErr) throw new Error('auth.admin.createUser: ' + authErr.message);
    ownerId = createdAuth.user.id;
  }

  const { error: profUpsertErr } = await supabaseAdmin.from('user_profiles').upsert(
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
  if (profUpsertErr) throw profUpsertErr;

  // 2. Approved restaurant_request
  const { error: reqErr } = await supabaseAdmin.from('restaurant_requests').upsert(
    {
      id: REQUEST_ID,
      user_id: ownerId,
      user_name: RESTAURANT_NAME,
      user_email: '',
      restaurant_name: RESTAURANT_NAME,
      restaurant_description: 'شواط فيوند سامبل، سبيسيال، كبدة وعروض يومية',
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

  // 3. Restaurant (is_new = false, is_featured = true)
  const restPayload = {
    owner_id: ownerId,
    name: RESTAURANT_NAME,
    name_ar: RESTAURANT_NAME,
    name_latin: RESTAURANT_NAME_LATIN,
    description: 'شواط فيوند سامبل، سبيسيال، كبدة وعروض يومية',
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
    estimated_delivery_time: 20,
    is_open: true,
    is_featured: true,
    is_verified: true,
    is_new: false,
    home_food: false,
    public_slug: 'chawat-souk-el-arbaa',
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

  // 4. Unified Menu Item (شواط with 3 variants) + Daily LTO
  const chawatId = 'c4a00002-0001-4000-8000-000000000001';
  const chawatVariantsData = [
    {
      name_ar: 'فيوند سامبل',
      name_latin: 'Viande Simple',
      price: 200,
      desc_ar: 'فيوند و التوابل و طماطم و فلفل و فريت',
      desc_latin: 'Viande hachée, épices, tomates, poivron, frites',
    },
    {
      name_ar: 'فيوند سبيسيال',
      name_latin: 'Viande Spécial',
      price: 250,
      desc_ar: 'فيوند و التوابل و طماطم و فلفل و فريت و بيض و فرماج',
      desc_latin: 'Viande hachée, épices, tomates, poivron, frites, œuf, fromage',
    },
    {
      name_ar: 'كبدة',
      name_latin: 'Kebda',
      price: 300,
      desc_ar: 'كبدة و التوابل و طماطم و فلفل و فريت',
      desc_latin: 'Foie, épices, tomates, poivron, frites',
    },
  ];

  // Remove previously split items if any
  await supabaseAdmin
    .from('menu_items')
    .delete()
    .in('id', [
      'c4a00002-0001-4000-8000-000000000002',
      'c4a00002-0001-4000-8000-000000000003',
    ]);

  const chawatVariants = chawatVariantsData.map((v, i) => ({
    id: `${chawatId}-v${i}`,
    name: v.name_ar,
    name_ar: v.name_ar,
    name_latin: v.name_latin,
    description: v.desc_latin,
    description_ar: v.desc_ar,
    description_latin: v.desc_latin,
    image: CHAWAT_IMG,
    is_default: i === 0,
    is_available: true,
    display_order: i,
    menu_item_id: chawatId,
  }));

  const chawatPricing = chawatVariantsData.map((v, i) => ({
    id: `${chawatId}-v${i}-p`,
    variant_id: `${chawatId}-v${i}`,
    menu_item_id: chawatId,
    size: '',
    size_ar: '',
    size_latin: '',
    portion: '',
    price: v.price,
    is_default: i === 0,
    display_order: i,
    offer_types: [],
    offer_details: {},
    is_limited_offer: false,
    free_drinks_included: false,
    free_drinks_list: [],
    free_drinks_quantity: 1,
  }));

  const ltoId = 'c4a00003-0000-4000-8000-000000000001';
  const startUtcTz = '2026-12-02T23:00:00+00:00';
  const endUtcTz = '2026-12-03T22:59:59+00:00';
  const startUtcZ = '2026-12-02T23:00:00Z';
  const endUtcZ = '2026-12-03T22:59:59Z';
  const bundleItems = [
    { name: '2x Chawat Spécial', name_ar: 'زوج شواط سبيسيال', quantity: 2, name_latin: '2x Chawat Spécial' },
    { name: 'Boisson 33cl', name_ar: 'مشروب 33 سل', quantity: 1, name_latin: 'Boisson 33cl' },
  ];

  const items = [
    {
      id: chawatId,
      restaurant_id: RESTAURANT_ID,
      restaurant_name: RESTAURANT_NAME,
      name: 'شواط',
      name_ar: 'شواط',
      name_latin: 'Chawat',
      description: 'فيوند أو كبدة مع التوابل و طماطم و فلفل و فريت',
      description_ar: 'فيوند أو كبدة مع التوابل و طماطم و فلفل و فريت',
      description_latin: 'Viande hachée ou foie, épices, tomates, poivron, frites',
      category: CAT_BURGER.name,
      category_id: CAT_BURGER.id,
      cuisine_type_id: CUISINE_FAST_FOOD,
      price: 200,
      image: CHAWAT_IMG,
      images: [CHAWAT_IMG],
      is_available: true,
      is_featured: false,
      is_limited_offer: false,
      is_drink: false,
      is_traditional: false,
      is_spicy: false,
      spice_level: 0,
      preparation_time: 15,
      variants: chawatVariants,
      pricing_options: chawatPricing,
      supplements: [],
      ingredients: [],
      ingredients_ar: [],
      ingredients_latin: [],
      free_drinks_included: false,
      free_drinks_list: [],
      free_drinks_quantity: 1,
    },
    {
      id: ltoId,
      restaurant_id: RESTAURANT_ID,
      restaurant_name: RESTAURANT_NAME,
      name: 'عرض زوج شواط سبيسيال و مشروب 33 سل',
      name_ar: 'عرض زوج شواط سبيسيال و مشروب 33 سل',
      name_latin: 'Offre 2x Chawat Spécial + Boisson 33cl',
      description: 'Daily combo: 2x Chawat Spécial + Boisson 33cl',
      description_ar: 'عرض يومي: زوج شواط سبيسيال + مشروب 33 سل',
      description_latin: 'Daily combo: 2x Chawat Spécial + Boisson 33cl',
      category: 'Limited Time Offer',
      category_id: null,
      cuisine_type_id: CUISINE_FAST_FOOD,
      price: 500,
      original_price: 600,
      image: LTO_IMG,
      images: [LTO_IMG],
      is_available: true,
      is_featured: false,
      is_limited_offer: true,
      is_drink: false,
      is_traditional: false,
      is_spicy: false,
      spice_level: 0,
      preparation_time: 20,
      offer_types: ['special_price'],
      offer_start_at: startUtcTz,
      offer_end_at: endUtcTz,
      offer_details: {
        timezone: 'Africa/Algiers',
        recurrence: 'daily',
        offer_price: 500,
        original_price: 600,
        discount_amount: 100,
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
          id: 'c4a00003-2222-4000-8000-000000000001',
          menu_item_id: ltoId,
          variant_id: null,
          size: 'Offre',
          size_ar: 'عرض',
          size_latin: 'Offre',
          portion: 'Limited Time Offer',
          price: 500,
          original_price: 600,
          is_default: true,
          is_limited_offer: true,
          offer_types: ['special_price'],
          offer_start_at: startUtcZ,
          offer_end_at: endUtcZ,
          offer_details: {
            bundle_items: bundleItems,
            discount_type: 'fixed_special_price',
            discount_amount: 100,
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
    },
  ];

  const { error: mErr } = await supabaseAdmin
    .from('menu_items')
    .upsert(items.map((r) => ({ ...r, updated_at: NOW })), { onConflict: 'id' });
  if (mErr) throw mErr;

  console.log(`Done! ${RESTAURANT_NAME} (${RESTAURANT_ID}) onboarded with ${items.length} items.`);
}

main().catch((err) => {
  console.error('Fatal:', err);
  process.exit(1);
});
