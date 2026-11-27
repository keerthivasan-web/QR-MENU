-- ============================================================================
-- QR DINE - REALISTIC SEED DATA (SRK Royal Dining & The Olive Cafe)
-- Complete with Trilingual LocalizedStrings (EN, TA, HI)
-- ============================================================================

-- 1. Insert Master Restaurant: "SRK Royal Dining"
INSERT INTO restaurants (id, name, slug, logo_url, cover_url, tagline, description, currency, currency_symbol, is_active)
VALUES (
    'a1111111-1111-1111-1111-111111111111',
    'SRK Royal Dining',
    'srk-royal-dining',
    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=200&h=200&fit=crop&crop=faces',
    'https://images.unsplash.com/photo-1544025162-d76694265947?w=1200&h=400&fit=crop',
    '{"en": "Heritage Indian & Coastal Flavours", "ta": "பாரம்பரிய சுவையும் பிரீமியம் விருந்தோம்பலும்", "hi": "शाही भारतीय एवं तटीय व्यंजन"}'::jsonb,
    '{"en": "Experience royal hospitality with authentic wood-fired dishes, dum biriyanis, and farm-fresh organic coconut specialties.", "ta": "மரபுவழி சுவைகளும் தூய தேங்காய் உணவுப்பண்டங்களும் சங்கமிக்கும் உன்னத உணவகம்.", "hi": "प्रामाणिक दम बिरयानी और ताजे व्यंजनों का अनूठा संगम।"}'::jsonb,
    'INR',
    '₹',
    true
) ON CONFLICT (id) DO NOTHING;

-- 2. Restaurant Branches
INSERT INTO restaurant_branches (id, restaurant_id, name, code, address, city, phone, is_main_branch, is_active)
VALUES (
    'b1111111-1111-1111-1111-111111111111',
    'a1111111-1111-1111-1111-111111111111',
    'Flagship Residency - Anna Nagar',
    'MAIN-01',
    '42, Royal Promenade, 2nd Avenue, Anna Nagar',
    'Chennai',
    '+91 44 2626 7800',
    true,
    true
) ON CONFLICT (id) DO NOTHING;

-- 3. Restaurant Tables (with unique QR tokens)
INSERT INTO restaurant_tables (id, restaurant_id, branch_id, table_number, seating_capacity, qr_token, is_active)
VALUES 
    ('t1111111-0001-0000-0000-000000000001', 'a1111111-1111-1111-1111-111111111111', 'b1111111-1111-1111-1111-111111111111', 'T01', 2, 'SRK-T01-7X9P2', true),
    ('t1111111-0002-0000-0000-000000000002', 'a1111111-1111-1111-1111-111111111111', 'b1111111-1111-1111-1111-111111111111', 'T02', 4, 'SRK-T02-8K4M9', true),
    ('t1111111-0003-0000-0000-000000000003', 'a1111111-1111-1111-1111-111111111111', 'b1111111-1111-1111-1111-111111111111', 'T03', 4, 'SRK-T03-3Q1L5', true),
    ('t1111111-0004-0000-0000-000000000004', 'a1111111-1111-1111-1111-111111111111', 'b1111111-1111-1111-1111-111111111111', 'T04', 6, 'SRK-T04-9Z8W2', true),
    ('t1111111-0005-0000-0000-000000000005', 'a1111111-1111-1111-1111-111111111111', 'b1111111-1111-1111-1111-111111111111', 'T05', 8, 'SRK-T05-5R6T1', true),
    ('t1111111-0006-0000-0000-000000000006', 'a1111111-1111-1111-1111-111111111111', 'b1111111-1111-1111-1111-111111111111', 'T06', 4, 'SRK-T06-2B4V8', true)
ON CONFLICT (id) DO NOTHING;

-- 4. Restaurant Settings
INSERT INTO restaurant_settings (restaurant_id, tax_percentage, service_charge_percentage, cancellation_window_seconds, allow_counter_payment, allow_online_payment, auto_accept_orders, sound_notifications)
VALUES (
    'a1111111-1111-1111-1111-111111111111',
    5.00,
    0.00,
    120,
    true,
    true,
    false,
    true
) ON CONFLICT (restaurant_id) DO NOTHING;

-- 5. Menu Categories
INSERT INTO menu_categories (id, restaurant_id, name, description, icon, sort_order, is_active)
VALUES
    ('c1111111-0001-0000-0000-000000000001', 'a1111111-1111-1111-1111-111111111111', '{"en": "Starters & Appetizers", "ta": "தொடக்க உணவுகள்", "hi": "स्टार्टर्स"}'::jsonb, '{"en": "Crispy bites and tandoori grills", "ta": "மொறுமொறுப்பான தொடக்கங்கள்", "hi": "स्वादिष्ट तंदूरी स्नैक्स"}'::jsonb, 'UtensilsCrossed', 1, true),
    ('c1111111-0002-0000-0000-000000000002', 'a1111111-1111-1111-1111-111111111111', '{"en": "Dum Biriyanis", "ta": "தம் பிரியாணி", "hi": "दम बिरयानी"}'::jsonb, '{"en": "Slow-cooked seeraga samba & basmati fragrant pots", "ta": "பாரம்பரிய சீரக சம்பா பிரியாணிகள்", "hi": "सुगंधित मसालों से पकी दम बिरयानी"}'::jsonb, 'Flame', 2, true),
    ('c1111111-0003-0000-0000-000000000003', 'a1111111-1111-1111-1111-111111111111', '{"en": "Royal Main Course", "ta": "முக்கிய உணவுகள்", "hi": "मुख्य भोजन"}'::jsonb, '{"en": "Rich curries, korma and coconut-milk gravies", "ta": "சுவையான குழம்புகள் மற்றும் கிரேவிகள்", "hi": "शाही करी और पनीर व्यंजन"}'::jsonb, 'Soup', 3, true),
    ('c1111111-0004-0000-0000-000000000004', 'a1111111-1111-1111-1111-111111111111', '{"en": "Breads & Rice", "ta": "ரொட்டி மற்றும் சாதம்", "hi": "रोटी और चावल"}'::jsonb, '{"en": "Clay-oven rotis, butter naans & steamed jeera rice", "ta": "சூடான ரொட்டிகள் மற்றும் சாத வகைகள்", "hi": "तंदूरी नान और जीरा राइस"}'::jsonb, 'Wheat', 4, true),
    ('c1111111-0005-0000-0000-000000000005', 'a1111111-1111-1111-1111-111111111111', '{"en": "Artisanal Desserts", "ta": "இனிப்பு வகைகள்", "hi": "शाही मीठा"}'::jsonb, '{"en": "Tender coconut puddings, kulfi & gulab jamun", "ta": "இளநீர் பாயாசம் மற்றும் இனிப்புகள்", "hi": "गुलाब जामुन और मलाई कुल्फी"}'::jsonb, 'IceCream', 5, true),
    ('c1111111-0006-0000-0000-000000000006', 'a1111111-1111-1111-1111-111111111111', '{"en": "Beverages & Coolers", "ta": "குளிர்பானங்கள்", "hi": "ताज़ा पेय"}'::jsonb, '{"en": "Fresh tender coconut water, nannari sarbath & masala chai", "ta": "புத்துணர்ச்சியூட்டும் பானங்கள்", "hi": "मसाला छाछ और लस्सी"}'::jsonb, 'Coffee', 6, true)
ON CONFLICT (id) DO NOTHING;

-- 6. Menu Items
INSERT INTO menu_items (id, restaurant_id, category_id, name, description, price, discounted_price, image_url, dietary_type, spicy_level, preparation_time_minutes, is_available, is_sold_out, allergens, customizations, sort_order)
VALUES
    (
        'm1111111-0001-0000-0000-000000000001',
        'a1111111-1111-1111-1111-111111111111',
        'c1111111-0001-0000-0000-000000000001',
        '{"en": "Chettinad Crispy Paneer Ghee Roast", "ta": "செட்டிநாடு நெய் பனீர் ரோஸ்ட்", "hi": "चेट्टीनाड पनीर घी रोस्ट"}'::jsonb,
        '{"en": "Tender cottage cheese tossed in roasted red shallots, freshly ground peppercorns, and pure clarified cow ghee.", "ta": "நாட்டு மாட்டு நெய்யில் வதக்கிய சுவையான செட்டிநாடு மசாலா பனீர்.", "hi": "शुद्ध गाय के घी और भुने चेट्टीनाड मसालों में तैयार पनीर।"}'::jsonb,
        320.00,
        290.00,
        'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=600&h=400&fit=crop',
        'VEG',
        2,
        15,
        true,
        false,
        ARRAY['Dairy'],
        '[{"id": "cust-spiciness", "name": {"en": "Spiciness Level", "ta": "கார அளவு", "hi": "तीखापन"}, "type": "SINGLE", "is_required": true, "options": [{"id": "opt-mild", "name": {"en": "Medium", "ta": "மிதமான காரம்", "hi": "मध्यम"}, "extra_price": 0, "is_default": true}, {"id": "opt-spicy", "name": {"en": "Authentic Fiery", "ta": "அதிக காரம்", "hi": "तीखा"}, "extra_price": 0, "is_default": false}]}]'::jsonb,
        1
    ),
    (
        'm1111111-0002-0000-0000-000000000002',
        'a1111111-1111-1111-1111-111111111111',
        'c1111111-0002-0000-0000-000000000002',
        '{"en": "Royal Seeraga Samba Mutton Dum Biriyani", "ta": "சீரக சம்பா ஆட்டுக்கறி தம் பிரியாணி", "hi": "शाही मटन दम बिरयानी"}'::jsonb,
        '{"en": "Tender spring lamb slow-cooked with heirloom seeraga samba rice, mint, brown onions, and aromatic saffron.", "ta": "பாரம்பரிய சீரக சம்பா அரிசியில் நெய்யும் நறுமணமும் மணக்க மணக்க வடித்த ஆட்டுக்கறி பிரியாணி.", "hi": "खुशबूदार चावल और केसर में पकी प्रामाणिक मटन दम बिरयानी।"}'::jsonb,
        460.00,
        NULL,
        'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=600&h=400&fit=crop',
        'NON_VEG',
        2,
        20,
        true,
        false,
        ARRAY['Dairy', 'Nuts'],
        '[{"id": "cust-portion", "name": {"en": "Portion Size", "ta": "அளவு", "hi": "हिस्सा"}, "type": "SINGLE", "is_required": true, "options": [{"id": "opt-reg", "name": {"en": "Regular (Serves 1)", "ta": "வழக்கமானது (1 நபர்)", "hi": "नियमित (1 व्यक्ति)"}, "extra_price": 0, "is_default": true}, {"id": "opt-jumbo", "name": {"en": "King Portion (Serves 2)", "ta": "பெரியது (2 நபர்கள்)", "hi": "बड़ा हिस्सा (2 व्यक्ति)"}, "extra_price": 220, "is_default": false}]}, {"id": "cust-addon", "name": {"en": "Sides", "ta": "கூடுதல் இணைப்புகள்", "hi": "अतिरिक्त"}, "type": "MULTIPLE", "is_required": false, "options": [{"id": "opt-egg", "name": {"en": "Boiled Egg (2 pcs)", "ta": "வேகவைத்த முட்டை", "hi": "उबला अंडा"}, "extra_price": 30, "is_default": false}, {"id": "opt-raita", "name": {"en": "Extra Cucumber Raita", "ta": "கூடுதல் வெங்காய பச்சடி", "hi": "रायता"}, "extra_price": 25, "is_default": false}]}]'::jsonb,
        2
    ),
    (
        'm1111111-0003-0000-0000-000000000003',
        'a1111111-1111-1111-1111-111111111111',
        'c1111111-0002-0000-0000-000000000002',
        '{"en": "Coastal Jackfruit & Mushroom Dum Biriyani", "ta": "பலாக்காய் மற்றும் காளான் தம் பிரியாணி", "hi": "कटहल और मशरूम दम बिरयानी"}'::jsonb,
        '{"en": "Raw tender jackfruit and button mushrooms marinated in rich spices, slow-cooked in sealed clay handi.", "ta": "பலாக்காயும் காளானும் கலந்த சைவப் பிரியர்களுக்கான அற்புத பிரியாணி.", "hi": "स्वादिष्ट कटहल और मशरूम से बनी पौष्टिक शाकाहारी दम बिरयानी।"}'::jsonb,
        340.00,
        310.00,
        'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=600&h=400&fit=crop',
        'VEG',
        1,
        18,
        true,
        false,
        ARRAY['Dairy'],
        NULL,
        3
    ),
    (
        'm1111111-0004-0000-0000-000000000004',
        'a1111111-1111-1111-1111-111111111111',
        'c1111111-0003-0000-0000-000000000003',
        '{"en": "Malabar Coconut Milk Fish Curry", "ta": "மலபார் தேங்காய்ப்பால் மீன் குழம்பு", "hi": "मालाबार नारियल मछली करी"}'::jsonb,
        '{"en": "Fresh king seer fish simmered gently with raw mangoes, kokum, and freshly pressed thick coconut milk.", "ta": "மாங்காய் மற்றும் கெட்டித் தேங்காய்ப்பாலில் தயாரான மலபார் வஞ்சிர மீன் குழம்பு.", "hi": "कच्चे आम और ताजे नारियल के दूध में पकी मालाबार सुरमई फिश करी।"}'::jsonb,
        420.00,
        NULL,
        'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&h=400&fit=crop',
        'NON_VEG',
        2,
        18,
        true,
        false,
        ARRAY['Fish'],
        NULL,
        4
    ),
    (
        'm1111111-0005-0000-0000-000000000005',
        'a1111111-1111-1111-1111-111111111111',
        'c1111111-0004-0000-0000-000000000004',
        '{"en": "Tandoori Garlic Butter Naan", "ta": "பூண்டு வெண்ணெய் நான்", "hi": "लहसुन मक्खन नान"}'::jsonb,
        '{"en": "Crisp, blistered artisan flatbread baked in charcoal tandoor, brushed with aromatic garlic and French butter.", "ta": "சுவையான வெண்ணெய் மற்றும் நறுமண பூண்டு தூவிய தந்துாரி நான்.", "hi": "तंदूर में सिका मक्खन और लहसुन का गरमा-गरम नान।"}'::jsonb,
        75.00,
        NULL,
        'https://images.unsplash.com/photo-1626074353765-517a681e40be?w=600&h=400&fit=crop',
        'VEG',
        0,
        8,
        true,
        false,
        ARRAY['Gluten', 'Dairy'],
        NULL,
        5
    ),
    (
        'm1111111-0006-0000-0000-000000000005',
        'a1111111-1111-1111-1111-111111111111',
        'c1111111-0005-0000-0000-000000000005',
        '{"en": "Signature Tender Coconut Elaneer Payasam", "ta": "பாரம்பரிய இளநீர் பாயாசம்", "hi": "शाही मलाई नारियल खीर"}'::jsonb,
        '{"en": "Silky pudding crafted from fresh tender coconut pulp, condensed buffalo milk, cardamom, and toasted cashews.", "ta": "தூய இளநீர் வழுக்கையும் முந்திரியும் கலந்த நாவில் கரையும் தித்திக்கும் பாயாசம்.", "hi": "ताजे नारियल की मलाई और इलायची से बनी लाजवाब खीर।"}'::jsonb,
        180.00,
        150.00,
        'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=600&h=400&fit=crop',
        'VEG',
        0,
        5,
        true,
        false,
        ARRAY['Dairy', 'Nuts'],
        NULL,
        6
    )
ON CONFLICT (id) DO NOTHING;

-- 7. Daily Special
INSERT INTO daily_specials (id, restaurant_id, menu_item_id, special_price, available_quantity, remaining_quantity, start_time, end_time, banner_headline, is_active)
VALUES (
    'ds-1111111-0001-0000-0000-000000000001',
    'a1111111-1111-1111-1111-111111111111',
    'm1111111-0001-0000-0000-000000000001',
    275.00,
    30,
    18,
    '11:30:00',
    '23:00:00',
    '{"en": "Chef''s Daily Special – Chettinad Paneer Ghee Roast with Complimentary Butter Naan", "ta": "இன்றைய சிறப்பு – செட்டிநாடு பனீர் நெய் ரோஸ்ட் சலுகை விலை", "hi": "आज का विशेष व्यंजन – पनीर घी रोस्ट विशेष छूट"}'::jsonb,
    true
) ON CONFLICT (id) DO NOTHING;

-- 8. Festival Campaign: Pongal Harvest Feast
INSERT INTO festival_campaigns (id, restaurant_id, name, theme, banner_url, description, discount_percentage, start_date, end_date, featured_item_ids, is_active)
VALUES (
    'fc-1111111-0001-0000-0000-000000000001',
    'a1111111-1111-1111-1111-111111111111',
    '{"en": "Royal Harvest & Pongal Grand Festival", "ta": "பொங்கல் அறுவடை திருவிழா சிறப்பு விருந்து", "hi": "पोंगल एवं संक्रांति महाभोज"}'::jsonb,
    'PONGAL',
    'https://images.unsplash.com/photo-1610057099431-d73a1c9d2f2f?w=1200&h=400&fit=crop',
    '{"en": "Celebrate the richness of the agricultural season with clay pot specialties, sugarcane coolers, and traditional feasts.", "ta": "இயற்கைக்கும் விவசாயிகளுக்கும் நன்றி செலுத்தும் பொங்கல் அறுவடை சிறப்பு சலுகைகள்.", "hi": "परंपरा और स्वाद का अनोखा महाभोज।"}'::jsonb,
    15.00,
    NOW() - INTERVAL '1 day',
    NOW() + INTERVAL '14 days',
    ARRAY['m1111111-0002-0000-0000-000000000002'::uuid, 'm1111111-0006-0000-0000-000000000005'::uuid],
    true
) ON CONFLICT (id) DO NOTHING;
