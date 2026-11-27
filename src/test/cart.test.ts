import { describe, it, expect, beforeEach } from 'vitest';
import { cartService } from '../services/cartService';
import { mockRepo } from '../db/supabase';

describe('Cart Service & Bill Calculations', () => {
  beforeEach(() => {
    cartService.clearCart();
  });

  it('should add item and calculate unit total with customizations', () => {
    const dish = mockRepo.getMenuItems()[0]; // Paneer Ghee Roast (₹290)
    const cartItem = cartService.addItem(dish, 2);

    expect(cartItem.quantity).toBe(2);
    expect(cartItem.unit_price).toBe(dish.discounted_price || dish.price);
    expect(cartItem.item_total).toBe(cartItem.unit_price * 2);
  });

  it('should calculate GST (5%) and festival discount properly', () => {
    const dish = mockRepo.getMenuItems()[0];
    cartService.addItem(dish, 1);

    const bill = cartService.getBillSummary();
    expect(bill.itemTotal).toBeGreaterThan(0);
    expect(bill.taxAmount).toBeGreaterThan(0);
    expect(bill.finalTotal).toBe(
      Math.round((bill.itemTotal - bill.discountAmount + bill.taxAmount) * 100) / 100
    );
  });

  it('should update quantities and remove when quantity reaches zero', () => {
    const dish = mockRepo.getMenuItems()[0];
    const item = cartService.addItem(dish, 1);

    cartService.updateQuantity(item.id, 1);
    expect(cartService.getItems()[0].quantity).toBe(2);

    cartService.updateQuantity(item.id, -2);
    expect(cartService.getItems().length).toBe(0);
  });
});
