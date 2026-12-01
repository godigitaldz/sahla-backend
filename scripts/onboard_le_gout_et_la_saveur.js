import { supabaseAdmin } from '../src/config/supabase.js';

const PHONE_LOCAL = '0782670328';
const PHONE_E164 = '+213782670328';

const REQUEST_ID = 'e6007001-0000-4000-8000-000000000001';
const RESTAURANT_ID = 'e6007001-0000-4000-8000-000000000002';

const RESTAURANT_NAME = 'Le Goût & La Saveur';
const RESTAURANT_NAME_AR = 'لو غو إي لا سافور';
const LOGO_URL = 'https://pub-e75807f307834b89a8e0a2463ebb914f.r2.dev/Le%20gou%CC%82t%20%26%20la%20saveur.png';
const COVER_URL = 'https://pub-011aba279eb84591b0d96b9b9415ce2e.r2.dev/Le%20gou%CC%82t%20%26%20la%20saveur.png';
const LATITUDE = 34.855422;
const LONGITUDE = 5.723076;
const ADDRESS_TEXT = 'Biskra, Algeria';

const DELIVERY_ZONES = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [5.7078091, 34.8884997],
            [5.6777273, 34.8736562],
            [5.6612162, 34.8346793],
            [5.6431219, 34.8133269],
            [5.684965, 34.7834243],
            [5.7176067, 34.7288234],
            [5.6886011, 34.7125621],
            [5.6654382, 34.6838993],
            [5.7009411, 34.6596259],
            [5.7208995, 34.6845198],
            [5.7489672, 34.7085413],
            [5.7619327, 34.7585602],
            [5.8395217, 34.8465063],
            [5.8046542, 34.895061],
            [5.7464116, 34.9138794],
            [5.7078091, 34.8884997],
          ],
        ],
      },
      properties: {},
    },
  ],
};

// Samedi au jeudi de 7:30 à 23:00 (Vendredi fermé)
const openingHours = {
  saturday: { open: '07:30', close: '23:00', isOpen: true, breakEnabled: false, hasBreak: false, breakStart: null, breakEnd: null },
  sunday: { open: '07:30', close: '23:00', isOpen: true, breakEnabled: false, hasBreak: false, breakStart: null, breakEnd: null },
  monday: { open: '07:30', close: '23:00', isOpen: true, breakEnabled: false, hasBreak: false, breakStart: null, breakEnd: null },
  tuesday: { open: '07:30', close: '23:00', isOpen: true, breakEnabled: false, hasBreak: false, breakStart: null, breakEnd: null },
  wednesday: { open: '07:30', close: '23:00', isOpen: true, breakEnabled: false, hasBreak: false, breakStart: null, breakEnd: null },
  thursday: { open: '07:30', close: '23:00', isOpen: true, breakEnabled: false, hasBreak: false, breakStart: null, breakEnd: null },
  friday: { open: null, close: null, isOpen: false, breakEnabled: false, hasBreak: false, breakStart: null, breakEnd: null },
};

const CUISINES = {
  MORNING_BREAKFAST: 'e6007001-c001-4000-8000-000000000001',
  FAST_FOOD: 'e5021b58-9273-4d84-a56a-05da539f79db',
  TUNISIEN: '419cd93b-a3d0-4ca7-b563-40b91e6c04a1',
  PATES: 'e6007001-c001-4000-8000-000000000004',
  PLATS: 'e6007001-c001-4000-8000-000000000005',
  DESSERTS: '150e05cb-24c5-49bd-8dfa-cab1d5b870ba',
  BOISSONS_FROIDES: 'e6007001-c001-4000-8000-000000000007',
};

const CATEGORIES = {
  // New categories
  VIENNOISERIE: { id: 'e6007001-ca01-4000-8000-000000000001', cuisine: CUISINES.MORNING_BREAKFAST, name: 'Viennoiserie', name_ar: 'فينوازري', display_order: 80 },
  SANDWICHES_FROIDS: { id: 'e6007001-ca02-4000-8000-000000000002', cuisine: CUISINES.FAST_FOOD, name: 'Sandwiches Froids', name_ar: 'سندويتشات باردة', display_order: 81 },
  BATBOUT: { id: 'e6007001-ca03-4000-8000-000000000003', cuisine: CUISINES.TUNISIEN, name: 'Batbout', name_ar: 'بطبوط', display_order: 82 },
  MLAWI: { id: 'e6007001-ca04-4000-8000-000000000004', cuisine: CUISINES.TUNISIEN, name: 'Mlawi', name_ar: 'ملاوي', display_order: 83 },
  FRICASSEE: { id: 'e6007001-ca05-4000-8000-000000000005', cuisine: CUISINES.TUNISIEN, name: 'Fricassee', name_ar: 'فريكاسي', display_order: 84 },
  TAGLIATELLES: { id: 'e6007001-ca06-4000-8000-000000000006', cuisine: CUISINES.PATES, name: 'Tagliatelles', name_ar: 'تاغلياتيل', display_order: 85 },
  SPAGHETTIS: { id: 'e6007001-ca07-4000-8000-000000000007', cuisine: CUISINES.PATES, name: 'Spaghettis', name_ar: 'سباغيتي', display_order: 86 },
  ALFREDO: { id: 'e6007001-ca08-4000-8000-000000000008', cuisine: CUISINES.PATES, name: 'Alfredo', name_ar: 'ألفريدو', display_order: 87 },
  PATES_3_FROMAGES: { id: 'e6007001-ca09-4000-8000-000000000009', cuisine: CUISINES.PATES, name: 'Pâtes aux 3 fromages', name_ar: 'لي بات بـ 3 فرماج', display_order: 88 },
  SEA_FOOD_PATES: { id: 'e6007001-ca10-4000-8000-000000000010', cuisine: CUISINES.PATES, name: 'Sea Food Mix sauce', name_ar: 'لي بات فواكه البحر', display_order: 89 },
  CORDON_BLEU: { id: 'e6007001-ca11-4000-8000-000000000011', cuisine: CUISINES.PLATS, name: 'Cordon Bleu', name_ar: 'كوردون بلو', display_order: 90 },
  ASSIETTES_INDIEN: { id: 'e6007001-ca12-4000-8000-000000000012', cuisine: CUISINES.PLATS, name: 'Assiettes indien pakistanais', name_ar: 'صحن هندي باكستاني', display_order: 91 },
  ASSIETTE_MIX_VIANDES: { id: 'e6007001-ca13-4000-8000-000000000013', cuisine: CUISINES.PLATS, name: 'Assiette mix viandes', name_ar: 'صحن لحوم مشكلة', display_order: 92 },
  POULET_PANE: { id: 'e6007001-ca14-4000-8000-000000000014', cuisine: CUISINES.PLATS, name: 'Poulet Pané', name_ar: 'بولي باني', display_order: 93 },
  POULET_CREME: { id: 'e6007001-ca15-4000-8000-000000000015', cuisine: CUISINES.PLATS, name: 'Poulet à la crème', name_ar: 'بولي بالكريمة', display_order: 94 },
  VERRINE: { id: 'e6007001-ca16-4000-8000-000000000016', cuisine: CUISINES.DESSERTS, name: 'Verrine', name_ar: 'فيرين', display_order: 95 },
  TRANCHE_PATISSERIE: { id: 'e6007001-ca17-4000-8000-000000000017', cuisine: CUISINES.DESSERTS, name: 'Tranche pâtisserie', name_ar: 'ترونش باتيسري', display_order: 96 },
  TARTELETTE: { id: 'e6007001-ca18-4000-8000-000000000018', cuisine: CUISINES.DESSERTS, name: 'Tartelette', name_ar: 'تارتولات', display_order: 97 },
  BROWNIES: { id: 'e6007001-ca19-4000-8000-000000000019', cuisine: CUISINES.DESSERTS, name: 'Brownies', name_ar: 'براونيز', display_order: 98 },
  COCKTAIL_FRUITS: { id: 'e6007001-ca20-4000-8000-000000000020', cuisine: CUISINES.BOISSONS_FROIDES, name: 'Cocktail de fruits naturel', name_ar: 'كوكتيل فواكه طبيعي', display_order: 99 },
  MOJITO: { id: 'e6007001-ca21-4000-8000-000000000021', cuisine: CUISINES.BOISSONS_FROIDES, name: 'Mojito', name_ar: 'موخيتو', display_order: 100 },
  PINA_COLADA: { id: 'e6007001-ca22-4000-8000-000000000022', cuisine: CUISINES.BOISSONS_FROIDES, name: 'Pina colada', name_ar: 'بينا كولادا', display_order: 101 },
  CANETTE: { id: 'e6007001-ca23-4000-8000-000000000023', cuisine: CUISINES.BOISSONS_FROIDES, name: 'Canette', name_ar: 'كانيت', display_order: 102 },
  SMOOTHIE: { id: 'e6007001-ca24-4000-8000-000000000024', cuisine: CUISINES.BOISSONS_FROIDES, name: 'Smoothie', name_ar: 'سموذي', display_order: 103 },
};

const EXISTING_CATS = {
  TACOS: { id: '34f33e8b-8bf2-4121-b905-3f9b1686d6c1', name: 'Tacos' },
  FAJITAS: { id: '584c8fdb-9d70-4bf1-ae89-40039baaf01e', name: 'Fajitas' },
  BURRITO: { id: '96d1c4d7-7d55-4517-99ec-cb51ecf81929', name: 'Burrito' },
  QUESADILLA: { id: '7d3f4a2c-1b8e-4e9a-a2c3-9f8e7d6c5b4a', name: 'Quessadilla' },
  BURGER: { id: '94e67ac0-ff8b-400f-8722-a872cfca15c4', name: 'Burger' },
  CHAPATI: { id: '73985080-711c-4a64-bd1d-35c7a66abd1d', name: 'Chapati' },
  SALADE: { id: '2566944d-6476-4dde-9941-726dea03a153', name: 'Salade' },
  PANCAKES: { id: '2a3df9a5-71a9-4b3a-b32a-2bbcde4647d3', name: 'Pancakes' },
  CHEESECAKE: { id: 'c0c1d60b-fb7b-487b-9124-7586dc466600', name: 'Cheesecake' },
  SAN_SEBASTIAN: { id: '842fcb8a-039b-429f-bcfa-f96a739f1203', name: 'San Sebastien' },
  COOKIES: { id: 'f8f8a58e-20b6-4949-aa62-bd4c6f0d0493', name: 'Cookies & Biscuits' },
  TIRAMISU: { id: '53847970-7432-4d45-8c75-45608efca6f0', name: 'Tiramisu' },
  JUS: { id: '1f46cba8-1001-4c1e-9000-000000000006', name: 'Jus' },
  MILKSHAKES: { id: '1f46cba8-1001-4c1e-9000-000000000007', name: 'Milkshakes' },
};

function itemUuid(num) {
  return `e6007001-b001-4000-8000-${String(num).padStart(12, '0')}`;
}

function buildMenuItems() {
  let idx = 1;
  const rows = [];

  const add = ({
    name,
    name_ar,
    price,
    cuisineId,
    catId,
    catName,
    is_available = true,
    is_drink = false,
    schedule = false,
    variants = null,
    supplements = [],
  }) => {
    const id = itemUuid(idx++);

    let finalVariants = [];
    let finalPricing = [];

    if (variants && variants.length > 0) {
      finalVariants = variants.map((v, i) => {
        const vId = `${id}-v${i}`;
        return {
          id: vId,
          name: v.name,
          name_ar: v.name_ar,
          name_latin: v.name,
          description: '',
          description_ar: '',
          description_latin: '',
          is_default: i === 0,
          is_available: true,
          display_order: i,
          menu_item_id: id,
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

    rows.push({
      id,
      restaurant_id: RESTAURANT_ID,
      restaurant_name: RESTAURANT_NAME,
      name,
      name_ar,
      name_latin: name,
      description: '',
      description_ar: '',
      description_latin: '',
      category: catName,
      category_id: catId,
      cuisine_type_id: cuisineId,
      price,
      original_price: null,
      image: '',
      images: [],
      is_available,
      is_featured: false,
      preparation_time: is_drink ? 5 : 15,
      is_spicy: false,
      spice_level: 0,
      is_traditional: false,
      is_vegetarian: false,
      is_vegan: false,
      is_gluten_free: false,
      is_dairy_free: false,
      is_low_sodium: false,
      variants: finalVariants,
      pricing_options: finalPricing,
      supplements: supplements.map((s, si) => ({
        id: `${id}-s${si}`,
        name: s.name,
        name_ar: s.name_ar,
        name_latin: s.name,
        price: s.price,
        is_available: true,
        display_order: si,
      })),
      is_limited_offer: false,
      offer_types: [],
      tax_free: false,
      available_schedule_enabled: schedule,
      available_from_time: schedule ? '07:00:00' : null,
      available_to_time: schedule ? '11:00:00' : null,
      is_drink,
      ingredients: [],
      ingredients_ar: [],
      ingredients_latin: [],
    });
  };

  // 1. Viennoiserie (Morning Breakfast Cuisine, 07:00 - 11:00)
  const vienn = [
    ['Croissant', 'كرواسون', 70],
    ['Pain au chocolat', 'بان أو شوكولا', 70],
    ['Pain suisse', 'بان سويس', 80],
    ['Msemen', 'مسمن', 70],
    ['Kessra', 'كسرة', 80],
    ['Millefeuille', 'ميلفاي', 80],
  ];
  for (const [name, name_ar, price] of vienn) {
    add({
      name,
      name_ar,
      price,
      cuisineId: CUISINES.MORNING_BREAKFAST,
      catId: CATEGORIES.VIENNOISERIE.id,
      catName: CATEGORIES.VIENNOISERIE.name,
      schedule: true,
    });
  }

  // 2. Sandwiches Froids (Fast Food Cuisine)
  add({
    name: '3 Fromages',
    name_ar: '3 فرماج',
    price: 350,
    cuisineId: CUISINES.FAST_FOOD,
    catId: CATEGORIES.SANDWICHES_FROIDS.id,
    catName: CATEGORIES.SANDWICHES_FROIDS.name,
    supplements: [
      { name: 'Thon', name_ar: 'طون', price: 100 },
      { name: 'Poulet', name_ar: 'بولي', price: 100 },
    ],
  });
  for (const [name, name_ar, price] of [
    ['Thon', 'طون', 300],
    ['Poulet gruyère', 'بولي غرويير', 300],
    ['Panetto', 'بانيتو', 300],
    ['Croissant salé', 'كرواسون مالح', 250],
    ['Club Poulet', 'كلوب بولي', 250],
  ]) {
    add({
      name,
      name_ar,
      price,
      cuisineId: CUISINES.FAST_FOOD,
      catId: CATEGORIES.SANDWICHES_FROIDS.id,
      catName: CATEGORIES.SANDWICHES_FROIDS.name,
    });
  }

  // 3. Tacos & Tex-Mex (Fast Food Cuisine)
  for (const [name, name_ar, price, cat] of [
    ['Tacos 150g poulet', 'طاكوس 150غ بولي', 450, EXISTING_CATS.TACOS],
    ['Tacos 250g poulet', 'طاكوس 250غ بولي', 600, EXISTING_CATS.TACOS],
    ['Tacos 150g viande', 'طاكوس 150غ لحم', 650, EXISTING_CATS.TACOS],
    ['Tacos Maxi double viande + fromage', 'طاكوس ماكسي دوبل لحم + فرماج', 1000, EXISTING_CATS.TACOS],
    ["L'indien Tandoori", 'الهندي تندوري (لانديان تندوري)', 600, EXISTING_CATS.TACOS],
    ['Fajitas (Menu Complet : Fajitas + Frites + Boissons)', 'فاهيتا (موني كومبلي : فاهيتا + فريت + كازوز)', 650, EXISTING_CATS.FAJITAS],
    ['Birria taco', 'بيريا طاكو', 700, EXISTING_CATS.TACOS],
    ['Burrito', 'بوريتو', 650, EXISTING_CATS.BURRITO],
    ['Quesadilla', 'كاساديا', 800, EXISTING_CATS.QUESADILLA],
  ]) {
    add({
      name,
      name_ar,
      price,
      cuisineId: CUISINES.FAST_FOOD,
      catId: cat.id,
      catName: cat.name,
    });
  }

  // 4. Burgers (Fast Food Cuisine)
  for (const [name, name_ar, price] of [
    ['Normal 100g', 'برغر نورمال 100غ', 500],
    ['Double fromage + œuf', 'دوبل فرماج + بيض', 600],
    ['Le maxi 200g + double fromage', 'لو ماكسي 200غ + دوبل فرماج', 900],
    ['Le super maxi 250g + double fromage + œuf + jambon de dinde ou poulet fumé', 'لو سوبر ماكسي 250غ + دوبل فرماج + بيض + جامبون ديك رومي ولا بولي مدخن', 1200],
    ['Chicken Burger', 'تشيكن برغر (برغر بولي)', 450],
    ['Barbecue Burger', 'باربكيو برغر', 750],
    ['KFC Burger', 'برغر كنتاكي (KFC)', 500],
  ]) {
    add({
      name,
      name_ar,
      price,
      cuisineId: CUISINES.FAST_FOOD,
      catId: EXISTING_CATS.BURGER.id,
      catName: EXISTING_CATS.BURGER.name,
    });
  }

  // 5. Menu Tunisien (Tunisien Cuisine, main names are categories)
  add({
    name: 'Chapati',
    name_ar: 'شباتي',
    price: 400,
    cuisineId: CUISINES.TUNISIEN,
    catId: EXISTING_CATS.CHAPATI.id,
    catName: EXISTING_CATS.CHAPATI.name,
    variants: [
      { name: 'Thon', name_ar: 'طون', price: 400 },
      { name: 'Poulet', name_ar: 'بولي', price: 400 },
    ],
  });
  add({
    name: 'Batbout',
    name_ar: 'بطبوط',
    price: 250,
    cuisineId: CUISINES.TUNISIEN,
    catId: CATEGORIES.BATBOUT.id,
    catName: CATEGORIES.BATBOUT.name,
  });
  add({
    name: 'Mlawi',
    name_ar: 'ملاوي',
    price: 400,
    cuisineId: CUISINES.TUNISIEN,
    catId: CATEGORIES.MLAWI.id,
    catName: CATEGORIES.MLAWI.name,
    variants: [
      { name: 'Thon', name_ar: 'طون', price: 400 },
      { name: 'Poulet', name_ar: 'بولي', price: 400 },
    ],
  });
  add({
    name: 'Fricassee',
    name_ar: 'فريكاسي',
    price: 250,
    cuisineId: CUISINES.TUNISIEN,
    catId: CATEGORIES.FRICASSEE.id,
    catName: CATEGORIES.FRICASSEE.name,
  });

  // 6. Salades (Fast Food Cuisine)
  for (const [name, name_ar, price] of [
    ['Salade César', 'سلطة سيزار', 800],
    ['Salade Varié', 'سلطة مشكلة (فاريي)', 600],
    ['Camembert pané (1 Pièce)', 'كامومبير باني (حبة وحدة)', 150],
    ['Mozzarella pané (1 Pièce)', 'موزاريلا باني (حبة وحدة)', 150],
  ]) {
    add({
      name,
      name_ar,
      price,
      cuisineId: CUISINES.FAST_FOOD,
      catId: EXISTING_CATS.SALADE.id,
      catName: EXISTING_CATS.SALADE.name,
    });
  }

  // 7. Pâtes (Pâtes Cuisine, main names are categories)
  for (const [name, name_ar, price, cat] of [
    ['Tagliatelles au saumon', 'تاغلياتيل بالسومون', 1200, CATEGORIES.TAGLIATELLES],
    ['Spaghettis bolognaise', 'سباغيتي بولونيز', 1200, CATEGORIES.SPAGHETTIS],
    ['Alfredo', 'ألفريدو', 900, CATEGORIES.ALFREDO],
    ['Pâtes aux 3 fromages', 'لي بات بـ 3 فرماج', 1000, CATEGORIES.PATES_3_FROMAGES],
    ['Sea Food Mix sauce', 'لي بات فواكه البحر (سي فود)', 1300, CATEGORIES.SEA_FOOD_PATES],
  ]) {
    add({
      name,
      name_ar,
      price,
      cuisineId: CUISINES.PATES,
      catId: cat.id,
      catName: cat.name,
    });
  }

  // 8. Plats (Plats Cuisine, main names are categories)
  for (const [name, name_ar, price, cat, avail] of [
    ['Cordon Bleu', 'كوردون بلو', 1200, CATEGORIES.CORDON_BLEU, true],
    ['Assiettes indien pakistanais', 'صحن هندي باكستاني', 1000, CATEGORIES.ASSIETTES_INDIEN, true],
    ['Assiette mix viandes', 'صحن لحوم مشكلة', 0, CATEGORIES.ASSIETTE_MIX_VIANDES, false],
    ['Poulet Pané', 'بولي باني', 900, CATEGORIES.POULET_PANE, true],
    ['Poulet à la crème', 'بولي بالكريمة', 1000, CATEGORIES.POULET_CREME, true],
  ]) {
    add({
      name,
      name_ar,
      price,
      cuisineId: CUISINES.PLATS,
      catId: cat.id,
      catName: cat.name,
      is_available: avail,
    });
  }

  // 9. Dessert (Desserts Cuisine, main names are categories)
  add({
    name: 'Verrine',
    name_ar: 'فيرين',
    price: 400,
    cuisineId: CUISINES.DESSERTS,
    catId: CATEGORIES.VERRINE.id,
    catName: CATEGORIES.VERRINE.name,
    variants: [
      { name: 'Lotus', name_ar: 'لوتس', price: 400 },
      { name: 'Pistache', name_ar: 'بيستاش', price: 450 },
      { name: 'Nutella', name_ar: 'نوتيلا', price: 400 },
    ],
  });
  add({
    name: 'Tranche pâtisserie',
    name_ar: 'ترونش باتيسري',
    price: 350,
    cuisineId: CUISINES.DESSERTS,
    catId: CATEGORIES.TRANCHE_PATISSERIE.id,
    catName: CATEGORIES.TRANCHE_PATISSERIE.name,
  });
  add({
    name: 'Tartelette',
    name_ar: 'تارتولات',
    price: 200,
    cuisineId: CUISINES.DESSERTS,
    catId: CATEGORIES.TARTELETTE.id,
    catName: CATEGORIES.TARTELETTE.name,
    variants: [
      { name: 'Fruit', name_ar: 'فواكه', price: 200 },
      { name: 'Citron', name_ar: 'ليمون', price: 200 },
    ],
  });
  for (const [name, name_ar, price, cat, avail] of [
    ['Pancake', 'بان كيك', 500, EXISTING_CATS.PANCAKES, true],
    ['Cheesecake', 'تشيز كيك', 500, EXISTING_CATS.CHEESECAKE, true],
    ['San Sebastian', 'سان سيباستيان', 500, EXISTING_CATS.SAN_SEBASTIAN, true],
    ['Brownies', 'براونيز', 200, CATEGORIES.BROWNIES, true],
    ['Cookies', 'كوكيز', 0, EXISTING_CATS.COOKIES, false],
    ['Tiramisu', 'تيراميسو', 500, EXISTING_CATS.TIRAMISU, true],
  ]) {
    add({
      name,
      name_ar,
      price,
      cuisineId: CUISINES.DESSERTS,
      catId: cat.id,
      catName: cat.name,
      is_available: avail,
    });
  }

  // 10. Boissons Froides (Boissons Froides Cuisine, main names are categories)
  add({
    name: 'Cocktail de fruits naturel',
    name_ar: 'كوكتيل فواكه طبيعي',
    price: 500,
    cuisineId: CUISINES.BOISSONS_FROIDES,
    catId: CATEGORIES.COCKTAIL_FRUITS.id,
    catName: CATEGORIES.COCKTAIL_FRUITS.name,
    is_drink: true,
  });
  for (const [name, name_ar, price] of [
    ['Jus de fraises (prix selon saison)', 'عصير فراولة (السعر حسب الموسم)', 400],
    ['Jus de mangue', 'عصير مانجو', 450],
    ['Jus de citron', 'عصير سيتروناد', 300],
    ['Jus de banane', 'عصير بانان', 400],
  ]) {
    add({
      name,
      name_ar,
      price,
      cuisineId: CUISINES.BOISSONS_FROIDES,
      catId: EXISTING_CATS.JUS.id,
      catName: EXISTING_CATS.JUS.name,
      is_drink: true,
    });
  }
  add({
    name: 'Mojito',
    name_ar: 'موخيتو',
    price: 400,
    cuisineId: CUISINES.BOISSONS_FROIDES,
    catId: CATEGORIES.MOJITO.id,
    catName: CATEGORIES.MOJITO.name,
    is_drink: true,
    variants: [
      { name: 'Nature', name_ar: 'طبيعي', price: 400 },
      { name: 'Fraises', name_ar: 'فراولة', price: 400 },
      { name: 'Cassis', name_ar: 'كاسيس', price: 400 },
      { name: 'Kiwi', name_ar: 'كيوي', price: 400 },
      { name: 'Banane', name_ar: 'بانان', price: 400 },
    ],
  });
  add({
    name: 'Pina colada',
    name_ar: 'بينا كولادا',
    price: 500,
    cuisineId: CUISINES.BOISSONS_FROIDES,
    catId: CATEGORIES.PINA_COLADA.id,
    catName: CATEGORIES.PINA_COLADA.name,
    is_drink: true,
  });
  add({
    name: 'Milk-shake',
    name_ar: 'ميلك شيك',
    price: 400,
    cuisineId: CUISINES.BOISSONS_FROIDES,
    catId: EXISTING_CATS.MILKSHAKES.id,
    catName: EXISTING_CATS.MILKSHAKES.name,
    is_drink: true,
    variants: [
      { name: 'Banane', name_ar: 'بانان', price: 400 },
      { name: 'Chocolat', name_ar: 'شوكولا', price: 400 },
      { name: 'Oreo', name_ar: 'أوريو', price: 400 },
    ],
  });
  add({
    name: 'Canette 24cl',
    name_ar: 'كانيت 24 سل',
    price: 100,
    cuisineId: CUISINES.BOISSONS_FROIDES,
    catId: CATEGORIES.CANETTE.id,
    catName: CATEGORIES.CANETTE.name,
    is_drink: true,
  });
  add({
    name: 'Smoothie',
    name_ar: 'سموذي',
    price: 400,
    cuisineId: CUISINES.BOISSONS_FROIDES,
    catId: CATEGORIES.SMOOTHIE.id,
    catName: CATEGORIES.SMOOTHIE.name,
    is_drink: true,
  });

  return rows;
}

async function run() {
  const NOW = new Date().toISOString();

  // 1. Ensure Auth user + user_profile exist for 0782670328
  let ownerId = null;
  const { data: existingProf } = await supabaseAdmin
    .from('user_profiles')
    .select('id')
    .or(`phone.eq.${PHONE_E164},phone.eq.${PHONE_LOCAL}`)
    .limit(1);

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
      language_preference: 'fr',
      updated_at: NOW,
    },
    { onConflict: 'id' }
  );
  if (profErr) throw new Error('user_profiles: ' + profErr.message);
  console.log('Upserted user_profile (restaurant_owner):', ownerId);

  // 2. Create & Accept Restaurant Request
  const { error: reqErr } = await supabaseAdmin.from('restaurant_requests').upsert(
    {
      id: REQUEST_ID,
      user_id: ownerId,
      user_name: RESTAURANT_NAME,
      user_email: '',
      restaurant_name: RESTAURANT_NAME,
      restaurant_description: 'Viennoiserie, Sandwiches froids, Tacos & Tex-Mex, Burgers, Menu Tunisien, Pâtes, Plats, Desserts & Boissons Froides',
      restaurant_address: ADDRESS_TEXT,
      restaurant_phone: PHONE_LOCAL,
      status: 'approved',
      rejection_reason: null,
      reviewed_by: 'System Admin',
      reviewed_at: NOW,
      wilaya: 'Biskra',
      city: 'Biskra',
      state: 'Biskra',
      logo_url: LOGO_URL,
      cover_image_url: COVER_URL,
      latitude: LATITUDE,
      longitude: LONGITUDE,
      opening_hours: openingHours,
      closing_hours: openingHours,
      updated_at: NOW,
    },
    { onConflict: 'id' }
  );
  if (reqErr) throw new Error('restaurant_requests: ' + reqErr.message);
  console.log('Created & Approved restaurant_request:', REQUEST_ID);

  // 3. Create / Upsert Restaurant
  const { error: restErr } = await supabaseAdmin.from('restaurants').upsert(
    {
      id: RESTAURANT_ID,
      owner_id: ownerId,
      name: RESTAURANT_NAME,
      name_ar: RESTAURANT_NAME_AR,
      name_latin: RESTAURANT_NAME,
      description: 'Viennoiserie, Sandwiches froids, Tacos & Tex-Mex, Burgers, Menu Tunisien, Pâtes, Plats, Desserts & Boissons Froides',
      phone: PHONE_LOCAL,
      email: null,
      address_line1: ADDRESS_TEXT,
      address_line2: null,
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
      estimated_delivery_time: 30,
      is_open: true,
      is_featured: true,
      is_verified: true,
      is_new: true,
      home_food: false,
      public_slug: 'le-gout-et-la-saveur',
      is_public_web_enabled: true,
      logo_url: LOGO_URL,
      image: COVER_URL,
      cover_image_url: COVER_URL,
      opening_hours: openingHours,
      closing_hours: openingHours,
      delivery_zones: DELIVERY_ZONES,
      business_timezone: 'Africa/Algiers',
      updated_at: NOW,
    },
    { onConflict: 'id' }
  );
  if (restErr) throw new Error('restaurants: ' + restErr.message);
  console.log('Upserted restaurant:', RESTAURANT_NAME, '->', RESTAURANT_ID);

  // 4. Upsert Cuisines + Pin Morning Breakfast as #2 in home filter
  const shiftOrders = [
    { id: 'b4e30001-0000-4000-8000-000000000001', order: 3 }, // Bakery
    { id: 'e5021b58-9273-4d84-a56a-05da539f79db', order: 4 }, // Fast Food
    { id: '150e05cb-24c5-49bd-8dfa-cab1d5b870ba', order: 5 }, // Desserts
    { id: '8e37ad82-4332-48d7-a248-d7aee9f0daec', order: 6 }, // Traditional
    { id: 'd3e000fb-6124-4758-a2b7-3f14b92c35d1', order: 7 }, // Grills
  ];
  for (const s of shiftOrders) {
    const { error: shErr } = await supabaseAdmin
      .from('cuisine_types')
      .update({ home_category_row_sort_order: s.order, updated_at: NOW })
      .eq('id', s.id);
    if (shErr) throw new Error('shift cuisine order: ' + shErr.message);
  }

  const newCuisines = [
    {
      id: CUISINES.MORNING_BREAKFAST,
      name: 'Morning Breakfast',
      name_ar: 'فطور الصباح',
      name_latin: 'Morning Breakfast',
      is_active: true,
      display_order: 0,
      pinned_to_home_category_row: true,
      home_category_row_sort_order: 2,
      updated_at: NOW,
    },
    {
      id: CUISINES.PATES,
      name: 'Pâtes',
      name_ar: 'معجنات',
      name_latin: 'Pâtes',
      is_active: true,
      display_order: 0,
      pinned_to_home_category_row: false,
      home_category_row_sort_order: 0,
      updated_at: NOW,
    },
    {
      id: CUISINES.PLATS,
      name: 'Plats',
      name_ar: 'أطباق',
      name_latin: 'Plats',
      is_active: true,
      display_order: 0,
      pinned_to_home_category_row: false,
      home_category_row_sort_order: 0,
      updated_at: NOW,
    },
    {
      id: CUISINES.BOISSONS_FROIDES,
      name: 'Boissons Froides',
      name_ar: 'مشروبات باردة',
      name_latin: 'Boissons Froides',
      is_active: true,
      display_order: 0,
      pinned_to_home_category_row: false,
      home_category_row_sort_order: 0,
      updated_at: NOW,
    },
  ];

  for (const c of newCuisines) {
    const { error: cErr } = await supabaseAdmin.from('cuisine_types').upsert(c, { onConflict: 'id' });
    if (cErr) throw new Error(`cuisine_types (${c.name}): ` + cErr.message);
  }
  // Activate Tunisien cuisine
  await supabaseAdmin
    .from('cuisine_types')
    .update({ is_active: true, updated_at: NOW })
    .eq('id', CUISINES.TUNISIEN);
  console.log('Upserted cuisines & pinned Morning Breakfast as #2');

  // 5. Upsert new categories
  for (const cat of Object.values(CATEGORIES)) {
    const { error: catErr } = await supabaseAdmin.from('categories').upsert(
      {
        id: cat.id,
        cuisine_type_id: cat.cuisine,
        name: cat.name,
        name_ar: cat.name_ar,
        name_latin: cat.name,
        is_active: true,
        display_order: cat.display_order,
        requires_delivery_bag: false,
        show_in_menu_list_section: false,
        updated_at: NOW,
      },
      { onConflict: 'id' }
    );
    if (catErr) throw new Error(`categories (${cat.name}): ` + catErr.message);
  }
  console.log(`Upserted ${Object.keys(CATEGORIES).length} new categories`);

  // 6. Upsert all menu items in small batches of 5 to avoid trigger statement timeout
  const menuItems = buildMenuItems();
  const batchSize = 5;
  for (let i = 0; i < menuItems.length; i += batchSize) {
    const batch = menuItems.slice(i, i + batchSize).map(m => ({ ...m, updated_at: NOW }));
    const { error: miErr } = await supabaseAdmin
      .from('menu_items')
      .upsert(batch, { onConflict: 'id' });
    if (miErr) throw new Error(`menu_items upsert batch ${i}: ` + miErr.message);
    console.log(`  Upserted items ${i + 1}..${Math.min(i + batchSize, menuItems.length)}`);
  }

  console.log(`Upserted ${menuItems.length} menu items for ${RESTAURANT_NAME}!`);
}

run().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
