import { createClient } from '@supabase/supabase-js';
import type {
  Restaurant,
  RestaurantBranch,
  RestaurantTable,
  MenuCategory,
  MenuItem,
  DailySpecial,
  FestivalCampaign,
  Order,
  RestaurantSettings,
} from '../types';
import { db } from './dexie';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://mock-qrdine.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'mock-anon-key';

export const isLiveSupabaseConfigured = Boolean(
  import.meta.env.VITE_SUPABASE_URL && 
  import.meta.env.VITE_SUPABASE_ANON_KEY &&
  !import.meta.env.VITE_SUPABASE_URL.includes('mock-qrdine')
);

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ============================================================================
// INITIAL SEED DATA STORE (Preloaded for immediate offline & demo capability)
// ============================================================================

export const SEED_RESTAURANT: Restaurant = {
  id: 'a1111111-1111-1111-1111-111111111111',
  name: 'SRK Royal Dining',
  slug: 'srk-royal-dining',
  logo_url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=200&h=200&fit=crop&crop=faces',
  cover_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=1200&h=400&fit=crop',
  tagline: {
    en: 'Heritage Indian & Coastal Flavours',
    ta: 'பாரம்பரிய சுவையும் பிரீமியம் விருந்தோம்பலும்',
    hi: 'शाही भारतीय एवं तटीय व्यंजन',
  },
  description: {
    en: 'Experience royal hospitality with authentic wood-fired dishes, dum biriyanis, and farm-fresh organic coconut specialties.',
    ta: 'மரபுவழி சுவைகளும் தூய தேங்காய் உணவுப்பண்டங்களும் சங்கமிக்கும் உன்னத உணவகம்.',
    hi: 'प्रामाणिक दम बिरयानी और ताजे व्यंजनों का अनूठा संगम।',
  },
  currency: 'INR',
  currency_symbol: '₹',
  is_active: true,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

export const SEED_BRANCH: RestaurantBranch = {
  id: 'b1111111-1111-1111-1111-111111111111',
  restaurant_id: SEED_RESTAURANT.id,
  name: 'Flagship Residency - Anna Nagar',
  code: 'MAIN-01',
  address: '42, Royal Promenade, 2nd Avenue, Anna Nagar',
  city: 'Chennai',
  phone: '+91 44 2626 7800',
  is_main_branch: true,
  is_active: true,
  created_at: new Date().toISOString(),
};

export const SEED_TABLES: RestaurantTable[] = [
  {
    id: 't1111111-0001-0000-0000-000000000001',
    restaurant_id: SEED_RESTAURANT.id,
    branch_id: SEED_BRANCH.id,
    table_number: 'T01',
    seating_capacity: 2,
    qr_token: 'SRK-T01-7X9P2',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 't1111111-0002-0000-0000-000000000002',
    restaurant_id: SEED_RESTAURANT.id,
    branch_id: SEED_BRANCH.id,
    table_number: 'T02',
    seating_capacity: 4,
    qr_token: 'SRK-T02-8K4M9',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 't1111111-0003-0000-0000-000000000003',
    restaurant_id: SEED_RESTAURANT.id,
    branch_id: SEED_BRANCH.id,
    table_number: 'T03',
    seating_capacity: 4,
    qr_token: 'SRK-T03-3Q1L5',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 't1111111-0004-0000-0000-000000000004',
    restaurant_id: SEED_RESTAURANT.id,
    branch_id: SEED_BRANCH.id,
    table_number: 'T04',
    seating_capacity: 6,
    qr_token: 'SRK-T04-9Z8W2',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 't1111111-0005-0000-0000-000000000005',
    restaurant_id: SEED_RESTAURANT.id,
    branch_id: SEED_BRANCH.id,
    table_number: 'T05',
    seating_capacity: 8,
    qr_token: 'SRK-T05-5R6T1',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 't1111111-0006-0000-0000-000000000006',
    restaurant_id: SEED_RESTAURANT.id,
    branch_id: SEED_BRANCH.id,
    table_number: 'T06',
    seating_capacity: 4,
    qr_token: 'SRK-T06-2B4V8',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export const SEED_SETTINGS: RestaurantSettings = {
  restaurant_id: SEED_RESTAURANT.id,
  tax_percentage: 5.0,
  service_charge_percentage: 0.0,
  cancellation_window_seconds: 120,
  allow_counter_payment: true,
  allow_online_payment: true,
  auto_accept_orders: false,
  sound_notifications: true,
  opening_hours: { open: '11:00', close: '23:00' },
  contact_phone: '+91 98765 43210',
  support_email: 'concierge@srkroyaldining.com',
};

export const SEED_CATEGORIES: MenuCategory[] = [
  {
    id: 'c1111111-0001-0000-0000-000000000001',
    restaurant_id: SEED_RESTAURANT.id,
    name: {
      en: 'Starters & Grills',
      ta: 'தொடக்க உணவுகள்',
      hi: 'शुरुआती व्यंजन',
    },
    description: {
      en: 'Crispy treats, tandoori marinades and fragrant bites',
      ta: 'மொறுமொறுப்பான தொடக்கங்கள்',
      hi: 'तंदूरी और कुरकुरी शुरुआत',
    },
    icon: 'UtensilsCrossed',
    sort_order: 1,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'c1111111-0002-0000-0000-000000000002',
    restaurant_id: SEED_RESTAURANT.id,
    name: {
      en: 'Dum Biriyanis',
      ta: 'தம் பிரியாணி',
      hi: 'दम बिरयानी',
    },
    description: {
      en: 'Slow-cooked fragrant rice vessels with spices',
      ta: 'பாரம்பரிய சீரக சம்பா பிரியாணிகள்',
      hi: 'सुगंधित मसालों से पकी दम बिरयानी',
    },
    icon: 'Flame',
    sort_order: 2,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'c1111111-0003-0000-0000-000000000003',
    restaurant_id: SEED_RESTAURANT.id,
    name: {
      en: 'Royal Curries',
      ta: 'முக்கிய உணவுகள்',
      hi: 'शाही करी',
    },
    description: {
      en: 'Coconut milk gravies and rich heritage curries',
      ta: 'சுவையான குழம்புகள் மற்றும் கிரேவிகள்',
      hi: 'शाही करी और ग्रेवी',
    },
    icon: 'Soup',
    sort_order: 3,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'c1111111-0004-0000-0000-000000000004',
    restaurant_id: SEED_RESTAURANT.id,
    name: {
      en: 'Breads & Rice',
      ta: 'ரொட்டி மற்றும் சாதம்',
      hi: 'रोटी और चावल',
    },
    description: {
      en: 'Clay-oven naans, parottas & jeera rice',
      ta: 'சூடான ரொட்டிகள் மற்றும் சாத வகைகள்',
      hi: 'तंदूरी नान और जीरा राइस',
    },
    icon: 'Wheat',
    sort_order: 4,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'c1111111-0005-0000-0000-000000000005',
    restaurant_id: SEED_RESTAURANT.id,
    name: {
      en: 'Desserts & Sweets',
      ta: 'இனிப்பு வகைகள்',
      hi: 'शाही मीठा',
    },
    description: {
      en: 'Tender coconut puddings and royal halwas',
      ta: 'இளநீர் பாயாசம் மற்றும் இனிப்புகள்',
      hi: 'खीर और गुलाब जामुन',
    },
    icon: 'IceCream',
    sort_order: 5,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'c1111111-0006-0000-0000-000000000006',
    restaurant_id: SEED_RESTAURANT.id,
    name: {
      en: 'Coolers & Beverages',
      ta: 'குளிர்பானங்கள்',
      hi: 'ताज़ा पेय',
    },
    description: {
      en: 'Fresh tender coconut, nannari & spiced lassi',
      ta: 'புத்துணர்ச்சியூட்டும் பானங்கள்',
      hi: 'ताज़ा नारियल पानी और लस्सी',
    },
    icon: 'Coffee',
    sort_order: 6,
    is_active: true,
    created_at: new Date().toISOString(),
  },
];

export const SEED_MENU_ITEMS: MenuItem[] = [
  {
    id: 'm1111111-0001-0000-0000-000000000001',
    restaurant_id: SEED_RESTAURANT.id,
    category_id: 'c1111111-0001-0000-0000-000000000001',
    name: {
      en: 'Chettinad Crispy Paneer Ghee Roast',
      ta: 'செட்டிநாடு நெய் பனீர் ரோஸ்ட்',
      hi: 'चेट्टीनाड पनीर घी रोस्ट',
    },
    description: {
      en: 'Tender cottage cheese tossed in roasted red shallots, freshly ground peppercorns, and pure clarified cow ghee.',
      ta: 'நாட்டு மாட்டு நெய்யில் வதக்கிய சுவையான செட்டிநாடு மசாலா பனீர்.',
      hi: 'शुद्ध गाय के घी और भुने चेट्टीनाड मसालों में तैयार पनीर।',
    },
    price: 320,
    discounted_price: 290,
    image_url: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=600&h=400&fit=crop',
    dietary_type: 'VEG',
    spicy_level: 2,
    preparation_time_minutes: 15,
    is_available: true,
    is_sold_out: false,
    allergens: ['Dairy'],
    customizations: [
      {
        id: 'cust-spiciness',
        name: { en: 'Spiciness Level', ta: 'கார அளவு', hi: 'तीखापन' },
        type: 'SINGLE',
        is_required: true,
        options: [
          { id: 'opt-mild', name: { en: 'Medium', ta: 'மிதமான காரம்', hi: 'मध्यम' }, extra_price: 0, is_default: true },
          { id: 'opt-spicy', name: { en: 'Authentic Fiery', ta: 'அதிக காரம்', hi: 'तीखा' }, extra_price: 0, is_default: false },
        ],
      },
    ],
    sort_order: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'm1111111-0002-0000-0000-000000000002',
    restaurant_id: SEED_RESTAURANT.id,
    category_id: 'c1111111-0002-0000-0000-000000000002',
    name: {
      en: 'Royal Seeraga Samba Mutton Dum Biriyani',
      ta: 'சீரக சம்பா ஆட்டுக்கறி தம் பிரியாணி',
      hi: 'शाही मटन दम बिरयानी',
    },
    description: {
      en: 'Tender spring lamb slow-cooked with heirloom seeraga samba rice, mint, brown onions, and aromatic saffron.',
      ta: 'பாரம்பரிய சீரக சம்பா அரிசியில் நெய்யும் நறுமணமும் மணக்க மணக்க வடித்த ஆட்டுக்கறி பிரியாணி.',
      hi: 'खुशबूदार चावल और केसर में पकी प्रामाणिक मटन दम बिरयानी।',
    },
    price: 460,
    discounted_price: undefined,
    image_url: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=600&h=400&fit=crop',
    dietary_type: 'NON_VEG',
    spicy_level: 2,
    preparation_time_minutes: 20,
    is_available: true,
    is_sold_out: false,
    allergens: ['Dairy', 'Nuts'],
    customizations: [
      {
        id: 'cust-portion',
        name: { en: 'Portion Size', ta: 'அளவு', hi: 'हिस्सा' },
        type: 'SINGLE',
        is_required: true,
        options: [
          { id: 'opt-reg', name: { en: 'Regular (Serves 1)', ta: 'வழக்கமானது (1 நபர்)', hi: 'नियमित (1 व्यक्ति)' }, extra_price: 0, is_default: true },
          { id: 'opt-jumbo', name: { en: 'King Portion (Serves 2)', ta: 'பெரியது (2 நபர்கள்)', hi: 'बड़ा हिस्सा (2 व्यक्ति)' }, extra_price: 220, is_default: false },
        ],
      },
      {
        id: 'cust-addon',
        name: { en: 'Add-on Sides', ta: 'கூடுதல் இணைப்புகள்', hi: 'अतिरिक्त' },
        type: 'MULTIPLE',
        is_required: false,
        options: [
          { id: 'opt-egg', name: { en: 'Boiled Egg (2 pcs)', ta: 'வேகவைத்த முட்டை (2)', hi: 'उबला अंडा (2)' }, extra_price: 35, is_default: false },
          { id: 'opt-raita', name: { en: 'Extra Cucumber Raita', ta: 'கூடுதல் வெங்காய பச்சடி', hi: 'रायता' }, extra_price: 25, is_default: false },
        ],
      },
    ],
    sort_order: 2,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'm1111111-0003-0000-0000-000000000003',
    restaurant_id: SEED_RESTAURANT.id,
    category_id: 'c1111111-0002-0000-0000-000000000002',
    name: {
      en: 'Coastal Jackfruit & Mushroom Dum Biriyani',
      ta: 'பலாக்காய் மற்றும் காளான் தம் பிரியாணி',
      hi: 'कटहल और मशरूम दम बिरयानी',
    },
    description: {
      en: 'Raw tender jackfruit and button mushrooms marinated in rich spices, slow-cooked in sealed clay handi.',
      ta: 'பலாக்காயும் காளானும் கலந்த சைவப் பிரியர்களுக்கான அற்புத பிரியாணி.',
      hi: 'स्वादिष्ट कटहल और मशरूम से बनी पौष्टिक शाकाहारी दम बिरयानी।',
    },
    price: 340,
    discounted_price: 310,
    image_url: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=600&h=400&fit=crop',
    dietary_type: 'VEG',
    spicy_level: 1,
    preparation_time_minutes: 18,
    is_available: true,
    is_sold_out: false,
    allergens: ['Dairy'],
    sort_order: 3,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'm1111111-0004-0000-0000-000000000004',
    restaurant_id: SEED_RESTAURANT.id,
    category_id: 'c1111111-0003-0000-0000-000000000003',
    name: {
      en: 'Malabar Coconut Milk Fish Curry',
      ta: 'மலபார் தேங்காய்ப்பால் மீன் குழம்பு',
      hi: 'मालाबार नारियल मछली करी',
    },
    description: {
      en: 'Fresh king seer fish simmered gently with raw mangoes, kokum, and freshly pressed thick coconut milk.',
      ta: 'மாங்காய் மற்றும் கெட்டித் தேங்காய்ப்பாலில் தயாரான மலபார் வஞ்சிர மீன் குழம்பு.',
      hi: 'कच्चे आम और ताजे नारियल के दूध में पकी मालाबार सुरमई फिश करी।',
    },
    price: 420,
    image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&h=400&fit=crop',
    dietary_type: 'NON_VEG',
    spicy_level: 2,
    preparation_time_minutes: 18,
    is_available: true,
    is_sold_out: false,
    allergens: ['Fish'],
    sort_order: 4,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'm1111111-0005-0000-0000-000000000005',
    restaurant_id: SEED_RESTAURANT.id,
    category_id: 'c1111111-0004-0000-0000-000000000004',
    name: {
      en: 'Tandoori Garlic Butter Naan',
      ta: 'பூண்டு வெண்ணெய் நான்',
      hi: 'लहसुन मक्खन नान',
    },
    description: {
      en: 'Crisp, blistered artisan flatbread baked in charcoal tandoor, brushed with aromatic garlic and French butter.',
      ta: 'சுவையான வெண்ணெய் மற்றும் நறுமண பூண்டு தூவிய தந்துாரி நான்.',
      hi: 'तंदूर में सिका मक्खन और लहसुन का गरमा-गरम नान।',
    },
    price: 75,
    image_url: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?w=600&h=400&fit=crop',
    dietary_type: 'VEG',
    spicy_level: 0,
    preparation_time_minutes: 8,
    is_available: true,
    is_sold_out: false,
    allergens: ['Gluten', 'Dairy'],
    sort_order: 5,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'm1111111-0006-0000-0000-000000000006',
    restaurant_id: SEED_RESTAURANT.id,
    category_id: 'c1111111-0005-0000-0000-000000000005',
    name: {
      en: 'Signature Tender Coconut Elaneer Payasam',
      ta: 'பாரம்பரிய இளநீர் பாயாசம்',
      hi: 'शाही मलाई नारियल खीर',
    },
    description: {
      en: 'Silky pudding crafted from fresh tender coconut pulp, condensed buffalo milk, cardamom, and toasted cashews.',
      ta: 'தூய இளநீர் வழுக்கையும் முந்திரியும் கலந்த நாவில் கரையும் தித்திக்கும் பாயாசம்.',
      hi: 'ताजे नारियल की मलाई और इलायची से बनी लाजवाब खीर।',
    },
    price: 180,
    discounted_price: 150,
    image_url: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=600&h=400&fit=crop',
    dietary_type: 'VEG',
    spicy_level: 0,
    preparation_time_minutes: 5,
    is_available: true,
    is_sold_out: false,
    allergens: ['Dairy', 'Nuts'],
    sort_order: 6,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'm1111111-0007-0000-0000-000000000007',
    restaurant_id: SEED_RESTAURANT.id,
    category_id: 'c1111111-0006-0000-0000-000000000006',
    name: {
      en: 'Fresh Farm Tender Coconut Water',
      ta: 'தூய இயற்கை இளநீர்',
      hi: 'ताज़ा प्राकृतिक नारियल पानी',
    },
    description: {
      en: 'Harvested daily from our organic groves in Pollachi, naturally chilled and served with tender pulp.',
      ta: 'பொள்ளாச்சி தென்னந்தோப்புகளில் இருந்து தினமும் பறிக்கப்படும் குளிர்ச்சியான இளநீர்.',
      hi: 'पोल्लाची के बगीचों से सीधे निकाला हुआ प्राकृतिक और ठंडा नारियल पानी।',
    },
    price: 90,
    image_url: 'https://images.unsplash.com/photo-1543362906-acfc16c67564?w=600&h=400&fit=crop',
    dietary_type: 'VEGAN',
    spicy_level: 0,
    preparation_time_minutes: 3,
    is_available: true,
    is_sold_out: false,
    allergens: [],
    sort_order: 7,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export const SEED_DAILY_SPECIALS: DailySpecial[] = [
  {
    id: 'ds-1111111-0001-0000-0000-000000000001',
    restaurant_id: SEED_RESTAURANT.id,
    menu_item_id: 'm1111111-0001-0000-0000-000000000001',
    special_price: 275,
    available_quantity: 30,
    remaining_quantity: 18,
    start_time: '11:00',
    end_time: '23:30',
    banner_headline: {
      en: "Chef's Special – Chettinad Paneer Ghee Roast at Special Price",
      ta: 'இன்றைய சிறப்பு – செட்டிநாடு பனீர் நெய் ரோஸ்ட் சலுகை விலையில்',
      hi: 'आज का विशेष – पनीर घी रोस्ट विशेष छूट पर',
    },
    is_active: true,
    created_at: new Date().toISOString(),
  },
];

export const SEED_FESTIVAL_CAMPAIGNS: FestivalCampaign[] = [
  {
    id: 'fc-1111111-0001-0000-0000-000000000001',
    restaurant_id: SEED_RESTAURANT.id,
    name: {
      en: 'Royal Harvest & Pongal Grand Feast',
      ta: 'பொங்கல் அறுவடை திருவிழா சிறப்பு விருந்து',
      hi: 'पोंगल एवं संक्रांति महाभोज',
    },
    theme: 'PONGAL',
    banner_url: 'https://images.unsplash.com/photo-1610057099431-d73a1c9d2f2f?w=1200&h=400&fit=crop',
    description: {
      en: 'Celebrate the richness of the agricultural season with clay pot dum biriyanis and signature coconut puddings.',
      ta: 'இயற்கைக்கும் விவசாயிகளுக்கும் நன்றி செலுத்தும் பொங்கல் அறுவடை சிறப்பு சலுகைகள்.',
      hi: 'परंपरा और स्वाद का अनोखा महाभोज। विशेष 15% छूट के साथ।',
    },
    discount_percentage: 15.0,
    start_date: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    end_date: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString(),
    featured_item_ids: [
      'm1111111-0002-0000-0000-000000000002',
      'm1111111-0006-0000-0000-000000000006',
    ],
    is_active: true,
    created_at: new Date().toISOString(),
  },
];

// In-Memory store for realtime reactive simulation (seamlessly syncs with Dexie & Cross-Tab LocalStorage)
const ORDERS_STORAGE_KEY = 'qr_dine_orders_v1';
const SYNC_CHANNEL_NAME = 'qr_dine_sync_channel';

class MockDatabaseRepository {
  private restaurant: Restaurant = { ...SEED_RESTAURANT };
  private tables: RestaurantTable[] = [...SEED_TABLES];
  private categories: MenuCategory[] = [...SEED_CATEGORIES];
  private menuItems: MenuItem[] = [...SEED_MENU_ITEMS];
  private dailySpecials: DailySpecial[] = [...SEED_DAILY_SPECIALS];
  private festivalCampaigns: FestivalCampaign[] = [...SEED_FESTIVAL_CAMPAIGNS];
  private settings: RestaurantSettings = { ...SEED_SETTINGS };
  private orders: Order[] = [];
  private orderListeners: Array<(order: Order) => void> = [];
  private syncChannel: BroadcastChannel | null = null;

  constructor() {
    this.loadPersistedOrders();
    this.setupCrossTabSync();
    this.hydrateFromDexie();
  }

  private loadPersistedOrders() {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            this.orders = parsed;
            return;
          }
        }
      } catch (e) {
        console.error('Error loading orders from localStorage:', e);
      }
    }
  }

  private persistOrders() {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(this.orders));
      } catch (e) {
        console.error('Error persisting orders to localStorage:', e);
      }
    }
  }

  private setupCrossTabSync() {
    if (typeof window === 'undefined') return;

    // 1. Modern BroadcastChannel for instant zero-latency cross-tab synchronization
    try {
      if ('BroadcastChannel' in window) {
        this.syncChannel = new BroadcastChannel(SYNC_CHANNEL_NAME);
        this.syncChannel.onmessage = (event) => {
          if (event.data?.order) {
            this.loadPersistedOrders();
            this.notifyOrderListeners(event.data.order);
          }
        };
      }
    } catch (e) {
      console.warn('BroadcastChannel not supported:', e);
    }

    // 2. Storage event listener fallback (universal cross-tab synchronization)
    try {
      window.addEventListener('storage', (e) => {
        if (e.key === ORDERS_STORAGE_KEY && e.newValue) {
          try {
            this.orders = JSON.parse(e.newValue);
            const latest = this.orders[0];
            if (latest) {
              this.notifyOrderListeners(latest);
            }
          } catch {}
        }
      });
    } catch {}
  }

  private async hydrateFromDexie() {
    try {
      const storedItems = await db.cachedMenuItems.toArray();
      if (storedItems.length === 0) {
        // Initialize Dexie cache with seed data
        await db.restaurants.put(this.restaurant);
        await db.restaurantTables.bulkPut(this.tables);
        await db.cachedCategories.bulkPut(this.categories);
        await db.cachedMenuItems.bulkPut(this.menuItems);
        await db.cachedDailySpecials.bulkPut(this.dailySpecials);
        await db.cachedFestivalCampaigns.bulkPut(this.festivalCampaigns);
      } else {
        this.menuItems = storedItems;
        this.categories = await db.cachedCategories.toArray();
      }
    } catch {
      // In-memory fallback if IndexedDB is blocked
    }
  }

  public getRestaurant() {
    return this.restaurant;
  }

  public getTables() {
    return this.tables;
  }

  public getTableByToken(token: string): RestaurantTable | undefined {
    return this.tables.find((t) => t.qr_token === token && t.is_active);
  }

  public getCategories() {
    return this.categories.filter((c) => c.is_active);
  }

  public getMenuItems() {
    return this.menuItems;
  }

  public getDailySpecials() {
    return this.dailySpecials.filter((d) => d.is_active);
  }

  public getFestivalCampaigns() {
    const now = new Date().toISOString();
    return this.festivalCampaigns.filter(
      (f) => f.is_active && now >= f.start_date && now <= f.end_date
    );
  }

  public getSettings() {
    return this.settings;
  }

  public updateSettings(newSettings: Partial<RestaurantSettings>) {
    this.settings = { ...this.settings, ...newSettings };
    return this.settings;
  }

  public addMenuItem(item: MenuItem) {
    this.menuItems.unshift(item);
    db.cachedMenuItems.put(item).catch(() => {});
    return item;
  }

  public updateMenuItem(id: string, updates: Partial<MenuItem>) {
    const idx = this.menuItems.findIndex((m) => m.id === id);
    if (idx !== -1) {
      this.menuItems[idx] = { ...this.menuItems[idx], ...updates, updated_at: new Date().toISOString() };
      db.cachedMenuItems.put(this.menuItems[idx]).catch(() => {});
      return this.menuItems[idx];
    }
    return null;
  }

  public deleteMenuItem(id: string) {
    this.menuItems = this.menuItems.filter((m) => m.id !== id);
    db.cachedMenuItems.delete(id).catch(() => {});
  }

  public getOrders() {
    this.loadPersistedOrders();
    return [...this.orders];
  }

  public getOrderById(id: string) {
    this.loadPersistedOrders();
    return this.orders.find((o) => o.id === id);
  }

  public getOrdersForSession(sessionId: string) {
    this.loadPersistedOrders();
    return this.orders.filter((o) => o.customer_session_id === sessionId);
  }

  public createOrder(order: Order) {
    this.loadPersistedOrders();
    const existingIdx = this.orders.findIndex((o) => o.id === order.id);
    if (existingIdx >= 0) {
      this.orders[existingIdx] = order;
    } else {
      this.orders.unshift(order);
    }
    this.persistOrders();
    db.offlineOrdersQueue.put(order).catch(() => {});

    // Broadcast to other browser tabs (Kitchen Display, Order Tracking, Admin)
    if (this.syncChannel) {
      try {
        this.syncChannel.postMessage({ type: 'ORDER_CREATED', order });
      } catch {}
    }

    this.notifyOrderListeners(order);
    return order;
  }

  public updateOrderStatus(
    orderId: string,
    newStatus: Order['status'],
    changedBy: string = 'KITCHEN',
    notes?: string
  ) {
    this.loadPersistedOrders();
    const order = this.orders.find((o) => o.id === orderId);
    if (!order) return null;

    const prevStatus = order.status;
    order.status = newStatus;
    order.updated_at = new Date().toISOString();
    order.status_history.push({
      from_status: prevStatus,
      to_status: newStatus,
      changed_by: changedBy,
      timestamp: new Date().toISOString(),
      notes,
    });

    if (newStatus === 'PREPARING' || newStatus === 'READY' || newStatus === 'SERVED') {
      order.can_cancel = false;
    }

    this.persistOrders();
    db.offlineOrdersQueue.put(order).catch(() => {});

    // Broadcast status change across all open tabs
    if (this.syncChannel) {
      try {
        this.syncChannel.postMessage({ type: 'ORDER_UPDATED', order });
      } catch {}
    }

    this.notifyOrderListeners(order);
    return order;
  }

  public updateOrder(order: Order) {
    this.loadPersistedOrders();
    const idx = this.orders.findIndex((o) => o.id === order.id);
    if (idx !== -1) {
      this.orders[idx] = { ...order };
      this.persistOrders();
      db.offlineOrdersQueue.put(order).catch(() => {});
      if (this.syncChannel) {
        try {
          this.syncChannel.postMessage({ type: 'ORDER_UPDATED', order });
        } catch {}
      }
      this.notifyOrderListeners(order);
      return this.orders[idx];
    }
    return null;
  }

  public subscribeToOrders(listener: (order: Order) => void) {
    this.orderListeners.push(listener);
    return () => {
      this.orderListeners = this.orderListeners.filter((l) => l !== listener);
    };
  }

  private notifyOrderListeners(order: Order) {
    this.orderListeners.forEach((l) => {
      try {
        l(order);
      } catch {}
    });
  }
}

export const mockRepo = new MockDatabaseRepository();
