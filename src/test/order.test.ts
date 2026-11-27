import { describe, it, expect, beforeEach } from 'vitest';
import { orderService } from '../services/orderService';
import { cartService } from '../services/cartService';
import { mockRepo } from '../db/supabase';

describe('Order Service & Server-Side Security', () => {
  beforeEach(() => {
    cartService.clearCart();
  });

  it('should create an order with server-calculated prices and 120s cancellation window', async () => {
    const dish = mockRepo.getMenuItems()[0];
    cartService.addItem(dish, 1);

    const order = await orderService.createOrder({
      tableId: 't1111111-0001-0000-0000-000000000001',
      tableNumber: 'T01',
      items: cartService.getItems(),
      paymentMethod: 'PAY_AT_COUNTER',
    });

    expect(order.order_number).toMatch(/^ORD-\d{4}$/);
    expect(order.status).toBe('PENDING');
    expect(order.payment_status).toBe('PENDING');
    expect(order.total_amount).toBeGreaterThan(0);
    expect(order.cancellation_window_seconds).toBe(120);

    const deadline = new Date(order.cancellation_deadline).getTime();
    const created = new Date(order.created_at).getTime();
    expect(Math.round((deadline - created) / 1000)).toBe(120);
  });

  it('should throw an error when attempting to place an empty order', async () => {
    await expect(
      orderService.createOrder({
        tableId: 't1111111-0001-0000-0000-000000000001',
        tableNumber: 'T01',
        items: [],
        paymentMethod: 'PAY_AT_COUNTER',
      })
    ).rejects.toThrow('Cannot place an empty order.');
  });
});
