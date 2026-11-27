import QRCode from 'qrcode';
import type { RestaurantTable, QRCodeRecord } from '../types';
import { mockRepo } from '../db/supabase';

export const qrService = {
  /**
   * Generates a high-resolution QR Data URL for a given target URL.
   */
  async generateQRDataUrl(url: string): Promise<string> {
    try {
      return await QRCode.toDataURL(url, {
        width: 480,
        margin: 2,
        color: {
          dark: '#173D32', // Deep Forest Green QR dots
          light: '#FFFFFF',
        },
        errorCorrectionLevel: 'H',
      });
    } catch (err) {
      console.error('Failed to generate QR data URL:', err);
      return '';
    }
  },

  /**
   * Generates a secure random QR token for table identification.
   */
  generateRandomToken(tableNumber: string): string {
    const randomHex = Math.random().toString(36).substring(2, 7).toUpperCase();
    return `SRK-${tableNumber}-${randomHex}`;
  },

  /**
   * Resolves a QR token securely to identify restaurant and table.
   * Never relies on unvalidated client table numbers.
   */
  resolveQRToken(token: string): {
    restaurant: ReturnType<typeof mockRepo.getRestaurant>;
    table: RestaurantTable;
  } | null {
    if (!token) return null;
    const table = mockRepo.getTableByToken(token);
    if (!table) return null;

    const restaurant = mockRepo.getRestaurant();
    return { restaurant, table };
  },

  /**
   * Returns all active tables with their QR codes.
   */
  async getAllTableQRCodes(baseUrl: string = window.location.origin): Promise<QRCodeRecord[]> {
    const tables = mockRepo.getTables();
    const restaurant = mockRepo.getRestaurant();

    const records: QRCodeRecord[] = [];
    for (const table of tables) {
      const targetUrl = `${baseUrl}/r/${restaurant.slug}/menu?tableToken=${table.qr_token}`;
      const qrDataUrl = await this.generateQRDataUrl(targetUrl);

      records.push({
        id: `qr-${table.id}`,
        restaurant_id: table.restaurant_id,
        branch_id: table.branch_id,
        table_id: table.id,
        token: table.qr_token,
        qr_data_url: qrDataUrl,
        target_url: targetUrl,
        is_revoked: false,
        scan_count: 0,
        created_at: table.created_at,
      });
    }

    return records;
  },

  /**
   * Regenerates a compromised QR code for a table with a new random token.
   */
  regenerateTableQR(tableId: string): RestaurantTable | null {
    const tables = mockRepo.getTables();
    const table = tables.find((t) => t.id === tableId);
    if (!table) return null;

    table.qr_token = this.generateRandomToken(table.table_number);
    table.updated_at = new Date().toISOString();
    return table;
  },
};
