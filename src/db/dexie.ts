import Dexie, { type Table } from 'dexie';
import type {
  MenuItem,
  MenuCategory,
  DailySpecial,
  FestivalCampaign,
  CartItem,
  Order,
  OfflineSyncItem,
  Restaurant,
  RestaurantTable,
} from '../types';

export class QRDineDatabase extends Dexie {
  restaurants!: Table<Restaurant, string>;
  restaurantTables!: Table<RestaurantTable, string>;
  cachedMenuItems!: Table<MenuItem, string>;
  cachedCategories!: Table<MenuCategory, string>;
  cachedDailySpecials!: Table<DailySpecial, string>;
  cachedFestivalCampaigns!: Table<FestivalCampaign, string>;
  localCart!: Table<CartItem, string>;
  offlineOrdersQueue!: Table<Order, string>;
  syncEvents!: Table<OfflineSyncItem, string>;

  constructor() {
    super('QRDineOfflineDB');
    this.version(1).stores({
      restaurants: 'id, slug',
      restaurantTables: 'id, qr_token, table_number',
      cachedMenuItems: 'id, restaurant_id, category_id, is_available',
      cachedCategories: 'id, restaurant_id, sort_order',
      cachedDailySpecials: 'id, restaurant_id, is_active',
      cachedFestivalCampaigns: 'id, restaurant_id, is_active',
      localCart: 'id, menu_item_id',
      offlineOrdersQueue: 'id, order_number, table_id, status, created_at',
      syncEvents: 'id, client_id, status, created_at',
    });
  }
}

export const db = new QRDineDatabase();
