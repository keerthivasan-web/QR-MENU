import type { Order } from '../types';
import { mockRepo } from '../db/supabase';

export interface CancellationResult {
  success: boolean;
  order?: Order;
  errorMessage?: string;
}

export const cancellationService = {
  /**
   * Calculates the remaining cancellation seconds using the server-calculated deadline.
   */
  getRemainingSeconds(order: Order): number {
    if (!order || order.status !== 'PENDING' && order.status !== 'ACCEPTED') {
      return 0;
    }

    const deadline = new Date(order.cancellation_deadline).getTime();
    const now = Date.now();
    const remaining = Math.max(0, Math.floor((deadline - now) / 1000));
    return remaining;
  },

  /**
   * Atomically verifies and executes the cancellation of an order within 120 seconds.
   * If the kitchen has already marked the order as PREPARING, cancellation is rejected.
   */
  async cancelOrder(orderId: string, reason?: string): Promise<CancellationResult> {
    const order = mockRepo.getOrderById(orderId);
    if (!order) {
      return { success: false, errorMessage: 'Order not found.' };
    }

    // 1. Check if already cancelled or completed
    if (order.status === 'CANCELLED') {
      return { success: false, errorMessage: 'Order is already cancelled.' };
    }

    // 2. Strict status check: Once kitchen begins preparation, cancellation is disabled
    if (order.status === 'PREPARING' || order.status === 'READY' || order.status === 'SERVED') {
      return {
        success: false,
        errorMessage: 'Cancellation is no longer possible because the chef has already begun preparing your dishes.',
      };
    }

    // 3. Enforce the 120-second cancellation window
    const remainingSeconds = this.getRemainingSeconds(order);
    if (remainingSeconds <= 0) {
      return {
        success: false,
        errorMessage: 'The 120-second cancellation window has expired.',
      };
    }

    // 4. Perform atomic status transition
    order.status = 'CANCELLED';
    order.can_cancel = false;
    order.cancellation_reason = reason || 'Customer requested cancellation';
    order.updated_at = new Date().toISOString();

    order.status_history.push({
      from_status: order.status,
      to_status: 'CANCELLED',
      changed_by: 'CUSTOMER',
      timestamp: new Date().toISOString(),
      notes: reason ? `Reason: ${reason}` : 'Cancelled within 120s window',
    });

    // 5. If paid online, initiate refund record
    if (order.payment_status === 'PAID') {
      order.payment_status = 'REFUNDED';
    }

    mockRepo.updateOrderStatus(orderId, 'CANCELLED', 'CUSTOMER', reason);
    return { success: true, order };
  },
};
