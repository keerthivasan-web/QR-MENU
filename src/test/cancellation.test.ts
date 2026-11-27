import { describe, it, expect, beforeEach } from 'vitest';
import { orderService } from '../services/orderService';
import { cancellationService } from '../services/cancellationService';
import { cartService } from '../services/cartService';
import { mockRepo } from '../db/supabase';

describe('120-Second Order Cancellation Engine', () => {
  beforeEach(() => {
    cartService.clearCart();
  });

  it('should allow customer to cancel an order within 120 seconds if status is PENDING', async () => {
    const dish = mockRepo.getMenuItems()[0];
    cartService.addItem(dish, 1);

    const order = await orderService.createOrder({
      tableId: 't1111111-0001-0000-0000-000000000001',
      tableNumber: 'T01',
      items: cartService.getItems(),
      paymentMethod: 'PAY_AT_COUNTER',
    });

    const res = await cancellationService.cancelOrder(order.id, 'Customer changed mind');
    expect(res.success).toBe(true);
    expect(res.order?.status).toBe('CANCELLED');
    expect(res.order?.can_cancel).toBe(false);
  });

  it('should REJECT cancellation if the kitchen has already started preparing the food', async () => {
    const dish = mockRepo.getMenuItems()[0];
    cartService.addItem(dish, 1);

    const order = await orderService.createOrder({
      tableId: 't1111111-0001-0000-0000-000000000001',
      tableNumber: 'T01',
      items: cartService.getItems(),
      paymentMethod: 'PAY_AT_COUNTER',
    });

    // Kitchen marks preparing
    orderService.updateStatus(order.id, 'PREPARING');

    const res = await cancellationService.cancelOrder(order.id, 'Too late');
    expect(res.success).toBe(false);
    expect(res.errorMessage).toContain('already begun preparing');
  });

  it('should REJECT cancellation after the 120-second window has expired', async () => {
    const dish = mockRepo.getMenuItems()[0];
    cartService.addItem(dish, 1);

    const order = await orderService.createOrder({
      tableId: 't1111111-0001-0000-0000-000000000001',
      tableNumber: 'T01',
      items: cartService.getItems(),
      paymentMethod: 'PAY_AT_COUNTER',
    });

    // Simulate elapsed time by shifting cancellation deadline into the past
    order.cancellation_deadline = new Date(Date.now() - 5000).toISOString();
    mockRepo.updateOrder(order);

    const res = await cancellationService.cancelOrder(order.id, 'Window expired');
    expect(res.success).toBe(false);
    expect(res.errorMessage).toContain('window has expired');
  });
});
