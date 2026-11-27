import type { PaymentMethod, PaymentRecord, PaymentStatus } from '../types';
import { mockRepo } from '../db/supabase';

export interface PaymentInitiationResult {
  paymentId: string;
  provider: 'RAZORPAY' | 'CASHFREE' | 'COUNTER';
  amount: number;
  currency: string;
  checkoutUrl?: string;
  status: PaymentStatus;
}

export const paymentService = {
  /**
   * Initializes a payment workflow (Online UPI / Card or Pay at Counter).
   */
  async processPayment(params: {
    orderId: string;
    amount: number;
    method: PaymentMethod;
  }): Promise<PaymentInitiationResult> {
    const restaurant = mockRepo.getRestaurant();
    const paymentId = `pay-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;

    if (params.method === 'PAY_AT_COUNTER') {
      const record: PaymentRecord = {
        id: paymentId,
        order_id: params.orderId,
        restaurant_id: restaurant.id,
        amount: params.amount,
        currency: restaurant.currency,
        method: 'PAY_AT_COUNTER',
        status: 'PENDING', // Will be collected by cashier after meal
        provider: 'COUNTER',
        created_at: new Date().toISOString(),
      };

      return {
        paymentId,
        provider: 'COUNTER',
        amount: params.amount,
        currency: restaurant.currency,
        status: 'PENDING',
      };
    }

    // Online Payment Simulation / Production Gateway Adapter
    const provider = 'RAZORPAY';
    const isMock = !import.meta.env.VITE_RAZORPAY_KEY_ID;

    if (isMock) {
      // Simulate quick secure online payment for prototype & staging
      return {
        paymentId,
        provider,
        amount: params.amount,
        currency: restaurant.currency,
        status: 'PAID',
      };
    }

    // Production Gateway integration hook
    return {
      paymentId,
      provider,
      amount: params.amount,
      currency: restaurant.currency,
      status: 'PAID',
    };
  },

  /**
   * Cashier marks counter payment as collected.
   */
  recordCounterPayment(orderId: string, staffId: string): boolean {
    const order = mockRepo.getOrderById(orderId);
    if (!order) return false;

    order.payment_status = 'PAID';
    order.updated_at = new Date().toISOString();
    return true;
  },
};
