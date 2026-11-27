import type {
  Order,
  CartItem,
  OrderItemSnapshot,
  PaymentMethod,
  OrderStatus,
} from '../types';
import { mockRepo } from '../db/supabase';
import { cartService } from './cartService';
import { authService } from './authService';

export const orderService = {
  /**
   * Creates an order with strict server-side price validation.
   * Client-submitted prices are discarded and recalculated against the database.
   */
  async createOrder(params: {
    tableId: string;
    tableNumber: string;
    items: CartItem[];
    paymentMethod: PaymentMethod;
    cookingInstructions?: string;
  }): Promise<Order> {
    const restaurant = mockRepo.getRestaurant();
    const settings = mockRepo.getSettings();
    const session = authService.getCurrentSession();

    if (!params.items || params.items.length === 0) {
      throw new Error('Cannot place an empty order.');
    }

    // 1. Re-validate each item and calculate authentic item total from trusted DB
    const validatedSnapshots: OrderItemSnapshot[] = [];
    let serverSubtotal = 0;

    for (const cartItem of params.items) {
      const dbItem = mockRepo.getMenuItems().find((m) => m.id === cartItem.menu_item_id);
      if (!dbItem) {
        throw new Error(`Item ${cartItem.menu_item_id} no longer exists.`);
      }
      if (!dbItem.is_available || dbItem.is_sold_out) {
        throw new Error(`Dish "${dbItem.name.en}" is currently sold out or unavailable.`);
      }

      const trustedBasePrice = dbItem.discounted_price ?? dbItem.price;
      const trustedCustomizationsTotal = cartItem.selected_customizations.reduce(
        (acc, c) => acc + c.extra_price,
        0
      );
      const trustedUnitPrice = trustedBasePrice + trustedCustomizationsTotal;
      const trustedItemTotal = trustedUnitPrice * cartItem.quantity;

      serverSubtotal += trustedItemTotal;

      validatedSnapshots.push({
        menu_item_id: dbItem.id,
        name: dbItem.name,
        unit_price: trustedUnitPrice,
        quantity: cartItem.quantity,
        selected_customizations: cartItem.selected_customizations,
        cooking_instructions: cartItem.cooking_instructions,
        item_total: trustedItemTotal,
      });
    }

    // 2. Calculate discounts and taxes
    const campaigns = mockRepo.getFestivalCampaigns();
    let discountAmount = 0;
    if (campaigns.length > 0 && campaigns[0].discount_percentage) {
      discountAmount = (serverSubtotal * campaigns[0].discount_percentage) / 100;
    }

    const discountedSubtotal = Math.max(0, serverSubtotal - discountAmount);
    const taxAmount = (discountedSubtotal * settings.tax_percentage) / 100;
    const finalTotal = Math.round((discountedSubtotal + taxAmount) * 100) / 100;

    // 3. Generate Order number and 120-second cancellation window
    const orderNum = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date();
    const cancellationWindowSeconds = settings.cancellation_window_seconds || 120;
    const cancellationDeadline = new Date(now.getTime() + cancellationWindowSeconds * 1000).toISOString();

    const order: Order = {
      id: `ord-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      order_number: orderNum,
      restaurant_id: restaurant.id,
      branch_id: session?.branch_id || 'b1111111-1111-1111-1111-111111111111',
      table_id: params.tableId,
      table_number: params.tableNumber,
      customer_session_id: session?.id || 'guest-session',
      items: validatedSnapshots,
      subtotal: Math.round(serverSubtotal * 100) / 100,
      tax_amount: Math.round(taxAmount * 100) / 100,
      discount_amount: Math.round(discountAmount * 100) / 100,
      total_amount: finalTotal,
      status: 'PENDING',
      payment_method: params.paymentMethod,
      payment_status: params.paymentMethod === 'PAY_AT_COUNTER' ? 'PENDING' : 'PAID',
      cancellation_window_seconds: cancellationWindowSeconds,
      cancellation_deadline: cancellationDeadline,
      can_cancel: true,
      cooking_instructions: params.cookingInstructions,
      status_history: [
        {
          from_status: 'PENDING',
          to_status: 'PENDING',
          changed_by: 'CUSTOMER',
          timestamp: now.toISOString(),
          notes: 'Order placed by customer at table',
        },
      ],
      created_at: now.toISOString(),
      updated_at: now.toISOString(),
    };

    mockRepo.createOrder(order);
    cartService.clearCart();
    return order;
  },

  getOrderById(id: string): Order | undefined {
    return mockRepo.getOrderById(id);
  },

  getAllOrders(): Order[] {
    return mockRepo.getOrders();
  },

  getSessionOrders(sessionId: string): Order[] {
    return mockRepo.getOrdersForSession(sessionId);
  },

  updateStatus(orderId: string, status: OrderStatus, changedBy: string = 'KITCHEN', notes?: string): Order | null {
    return mockRepo.updateOrderStatus(orderId, status, changedBy, notes);
  },

  subscribeToLiveOrders(listener: (order: Order) => void) {
    return mockRepo.subscribeToOrders(listener);
  },
};
