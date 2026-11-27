import { db } from '../db/dexie';
import { mockRepo } from '../db/supabase';
import type { Order } from '../types';

export interface SyncStatus {
  isOnline: boolean;
  isSyncing: boolean;
  pendingCount: number;
  lastSyncedAt?: string;
}

class SynchronizationService {
  private isSyncing = false;
  private listeners: Array<(status: SyncStatus) => void> = [];

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => this.handleNetworkRestore());
      window.addEventListener('offline', () => this.notifyListeners());
    }
  }

  public async getPendingCount(): Promise<number> {
    try {
      return await db.offlineOrdersQueue.where('is_offline_sync').equals(1).count();
    } catch {
      return 0;
    }
  }

  /**
   * Called automatically when network connectivity returns.
   * Flushes offline queued orders to the restaurant server with validation.
   */
  public async handleNetworkRestore(): Promise<void> {
    if (this.isSyncing || !navigator.onLine) return;
    this.isSyncing = true;
    this.notifyListeners();

    try {
      const pendingOrders = await db.offlineOrdersQueue
        .filter((order) => Boolean(order.is_offline_sync))
        .toArray();

      for (const order of pendingOrders) {
        try {
          // Re-validate that items are still available and not sold out
          let hasConflict = false;
          for (const item of order.items) {
            const dbItem = mockRepo.getMenuItems().find((m) => m.id === item.menu_item_id);
            if (!dbItem || !dbItem.is_available || dbItem.is_sold_out) {
              hasConflict = true;
              break;
            }
          }

          if (hasConflict) {
            order.status = 'REJECTED';
            order.rejection_reason = 'One or more dishes became sold out while offline';
          } else {
            order.is_offline_sync = false;
            order.updated_at = new Date().toISOString();
          }

          mockRepo.createOrder(order);
          await db.offlineOrdersQueue.delete(order.id);
        } catch (err) {
          console.error(`Failed to sync order ${order.id}:`, err);
        }
      }
    } finally {
      this.isSyncing = false;
      this.notifyListeners();
    }
  }

  public subscribe(listener: (status: SyncStatus) => void) {
    this.listeners.push(listener);
    this.notifyListeners();
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private async notifyListeners() {
    const pendingCount = await this.getPendingCount();
    const status: SyncStatus = {
      isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
      isSyncing: this.isSyncing,
      pendingCount,
      lastSyncedAt: new Date().toISOString(),
    };

    this.listeners.forEach((l) => {
      try {
        l(status);
      } catch {}
    });
  }
}

export const syncService = new SynchronizationService();
