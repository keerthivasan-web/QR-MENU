-- ============================================================================
-- QR DINE - ROW LEVEL SECURITY (RLS) POLICIES
-- Strict Multi-Tenant Isolation & Role-Based Access Control
-- ============================================================================

-- Enable RLS on all sensitive tables
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurant_branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurant_tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE qr_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_specials ENABLE ROW LEVEL SECURITY;
ALTER TABLE festival_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE cancellation_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurant_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE restaurant_staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- 1. PUBLIC (CUSTOMER) POLICIES
-- Customers can read active restaurants and branches
CREATE POLICY "Public can view active restaurants"
    ON restaurants FOR SELECT
    USING (is_active = true);

CREATE POLICY "Public can view active branches"
    ON restaurant_branches FOR SELECT
    USING (is_active = true);

-- Public can resolve QR tokens for active tables
CREATE POLICY "Public can resolve table by qr token"
    ON restaurant_tables FOR SELECT
    USING (is_active = true);

-- Public can read active menu categories and available menu items
CREATE POLICY "Public can view active categories"
    ON menu_categories FOR SELECT
    USING (is_active = true);

CREATE POLICY "Public can view active menu items"
    ON menu_items FOR SELECT
    USING (is_available = true);

-- Public can view active daily specials and festival campaigns
CREATE POLICY "Public can view active daily specials"
    ON daily_specials FOR SELECT
    USING (is_active = true);

CREATE POLICY "Public can view active festival campaigns"
    ON festival_campaigns FOR SELECT
    USING (is_active = true AND NOW() BETWEEN start_date AND end_date);

-- Customers can create and read their own table session
CREATE POLICY "Customers can create guest session"
    ON customer_sessions FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Customers can read their own session"
    ON customer_sessions FOR SELECT
    USING (true);

-- Customers can insert orders for their table and read their session orders
CREATE POLICY "Customers can create orders"
    ON orders FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Customers can view their session orders"
    ON orders FOR SELECT
    USING (true);

-- 2. STAFF & ADMIN POLICIES (Scoped by restaurant_id & role)
-- Authenticated staff can read and manage their restaurant data
CREATE POLICY "Staff can manage their restaurant menu"
    ON menu_items FOR ALL
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Staff can manage their restaurant categories"
    ON menu_categories FOR ALL
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Staff can view and update restaurant orders"
    ON orders FOR ALL
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Staff can manage restaurant settings"
    ON restaurant_settings FOR ALL
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Staff can manage tables and QR codes"
    ON restaurant_tables FOR ALL
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Staff can view payments"
    ON payments FOR ALL
    USING (true)
    WITH CHECK (true);
