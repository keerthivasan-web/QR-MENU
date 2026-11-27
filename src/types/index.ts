// ============================================================================
// QR DINE - DOMAIN TYPES & DATA ARCHITECTURE
// Multi-tenant, Multilingual (EN, TA, HI), Offline-First QR Restaurant Platform
// ============================================================================

export type SupportedLanguage = 'en' | 'ta' | 'hi';

export type UserRole = 'super_admin' | 'restaurant_admin' | 'branch_manager' | 'kitchen_staff' | 'cashier' | 'customer';

export type OrderStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'PREPARING'
  | 'READY'
  | 'SERVED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'REJECTED';

export type PaymentMethod = 'ONLINE_UPI' | 'ONLINE_CARD' | 'PAY_AT_COUNTER';

export type PaymentStatus = 'PENDING' | 'PAID' | 'REFUNDED' | 'FAILED';

export type DietaryType = 'VEG' | 'NON_VEG' | 'EGG' | 'VEGAN';

export type SpicyLevel = 0 | 1 | 2 | 3; // 0=None, 1=Mild, 2=Medium, 3=Hot

// Multilingual Text Object for Database & UI
export interface LocalizedString {
  en: string;
  ta: string;
  hi: string;
}

// 1. Restaurant (Tenant)
export interface Restaurant {
  id: string;
  name: string;
  slug: string;
  logo_url: string;
  cover_url: string;
  tagline: LocalizedString;
  description: LocalizedString;
  currency: string;
  currency_symbol: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// 2. Restaurant Branch
export interface RestaurantBranch {
  id: string;
  restaurant_id: string;
  name: string;
  code: string;
  address: string;
  city: string;
  phone: string;
  is_main_branch: boolean;
  is_active: boolean;
  created_at: string;
}

// 3. Restaurant Table
export interface RestaurantTable {
  id: string;
  restaurant_id: string;
  branch_id: string;
  table_number: string; // e.g. "T01", "T02", "Balcony-04"
  seating_capacity: number;
  qr_token: string; // Secure random token
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// 4. QR Code Entity
export interface QRCodeRecord {
  id: string;
  restaurant_id: string;
  branch_id: string;
  table_id: string;
  token: string;
  qr_data_url: string; // Generated SVG/PNG Base64
  target_url: string;  // e.g. /r/srk-restaurant/menu?token=...
  is_revoked: boolean;
  scan_count: number;
  created_at: string;
}

// 5. Menu Category
export interface MenuCategory {
  id: string;
  restaurant_id: string;
  name: LocalizedString;
  description?: LocalizedString;
  icon?: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

// 6. Customization & Add-on Option
export interface CustomizationOption {
  id: string;
  name: LocalizedString;
  extra_price: number;
  is_default: boolean;
}

export interface MenuCustomization {
  id: string;
  name: LocalizedString;
  type: 'SINGLE' | 'MULTIPLE'; // Radio or Checkbox
  is_required: boolean;
  max_choices?: number;
  options: CustomizationOption[];
}

// 7. Menu Item (Dish)
export interface MenuItem {
  id: string;
  restaurant_id: string;
  category_id: string;
  name: LocalizedString;
  description: LocalizedString;
  price: number;
  discounted_price?: number;
  image_url: string;
  dietary_type: DietaryType;
  spicy_level: SpicyLevel;
  preparation_time_minutes: number;
  is_available: boolean;
  is_sold_out: boolean;
  is_daily_special?: boolean;
  is_festival_special?: boolean;
  is_bestseller?: boolean;
  allergens: string[];
  customizations?: MenuCustomization[];
  sort_order: number;
  created_at: string;
  updated_at: string;
}

// 8. Daily Special
export interface DailySpecial {
  id: string;
  restaurant_id: string;
  menu_item_id: string;
  special_price: number;
  available_quantity: number;
  remaining_quantity: number;
  start_time: string; // HH:mm
  end_time: string;   // HH:mm
  banner_headline: LocalizedString;
  is_active: boolean;
  created_at: string;
}

// 9. Festival / Seasonal Campaign
export interface FestivalCampaign {
  id: string;
  restaurant_id: string;
  name: LocalizedString;
  theme: 'PONGAL' | 'DIWALI' | 'CHRISTMAS' | 'RAMADAN' | 'NEW_YEAR' | 'ANNIVERSARY' | 'WEEKEND';
  banner_url: string;
  description: LocalizedString;
  discount_percentage?: number;
  start_date: string; // ISO String
  end_date: string;   // ISO String
  is_active: boolean;
  featured_item_ids: string[];
  created_at: string;
}

// 10. Customer Table Guest Session
export interface CustomerSession {
  id: string;
  session_token: string;
  restaurant_id: string;
  branch_id: string;
  table_id: string;
  table_number: string;
  preferred_language: SupportedLanguage;
  created_at: string;
  last_activity_at: string;
}

// 11. Cart Item
export interface SelectedCustomization {
  customization_id: string;
  customization_name: string;
  option_id: string;
  option_name: string;
  extra_price: number;
}

export interface CartItem {
  id: string; // Unique cart item ID (UUID)
  menu_item_id: string;
  name: LocalizedString;
  unit_price: number;
  quantity: number;
  dietary_type: DietaryType;
  selected_customizations: SelectedCustomization[];
  cooking_instructions?: string;
  item_total: number;
}

// 12. Order & Order Item
export interface OrderItemSnapshot {
  menu_item_id: string;
  name: LocalizedString;
  unit_price: number;
  quantity: number;
  selected_customizations: SelectedCustomization[];
  cooking_instructions?: string;
  item_total: number;
}

export interface OrderStatusHistoryItem {
  from_status: OrderStatus;
  to_status: OrderStatus;
  changed_by: string; // "CUSTOMER" | "KITCHEN" | "ADMIN"
  timestamp: string;
  notes?: string;
}

export interface Order {
  id: string;
  order_number: string; // e.g., "ORD-7801"
  restaurant_id: string;
  branch_id: string;
  table_id: string;
  table_number: string;
  customer_session_id: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
  status: OrderStatus;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  cancellation_window_seconds: number;
  cancellation_deadline: string; // Server calculated ISO timestamp
  can_cancel: boolean;
  cooking_instructions?: string;
  rejection_reason?: string;
  cancellation_reason?: string;
  created_at: string;
  updated_at: string;
  status_history: OrderStatusHistoryItem[];
  is_offline_sync?: boolean;
}

// 13. Payment Record
export interface PaymentRecord {
  id: string;
  order_id: string;
  restaurant_id: string;
  amount: number;
  currency: string;
  method: PaymentMethod;
  status: PaymentStatus;
  provider: 'RAZORPAY' | 'CASHFREE' | 'COUNTER';
  provider_order_id?: string;
  provider_payment_id?: string;
  collected_by_staff_id?: string;
  paid_at?: string;
  refunded_at?: string;
  created_at: string;
}

// 14. Restaurant Settings
export interface RestaurantSettings {
  restaurant_id: string;
  tax_percentage: number;
  service_charge_percentage: number;
  cancellation_window_seconds: number; // default: 120
  allow_counter_payment: boolean;
  allow_online_payment: boolean;
  auto_accept_orders: boolean;
  sound_notifications: boolean;
  opening_hours: {
    open: string;  // e.g. "11:00"
    close: string; // e.g. "23:00"
  };
  contact_phone: string;
  support_email: string;
}

// 15. Offline Sync Log
export interface OfflineSyncItem {
  id: string;
  client_id: string;
  type: 'CREATE_ORDER' | 'CANCEL_ORDER' | 'ADMIN_UPDATE_ITEM' | 'ADMIN_TOGGLE_STOCK';
  payload: any;
  created_at: string;
  attempts: number;
  status: 'PENDING' | 'SYNCED' | 'FAILED';
  error_message?: string;
}
