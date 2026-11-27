import type { CartItem, MenuItem, SelectedCustomization } from '../types';
import { db } from '../db/dexie';
import { mockRepo } from '../db/supabase';

const CART_STORAGE_KEY = 'qrdine_local_cart';

export interface CartBillSummary {
  itemTotal: number;
  taxAmount: number;
  discountAmount: number;
  finalTotal: number;
  itemCount: number;
}

class CartService {
  private items: CartItem[] = [];
  private listeners: Array<(items: CartItem[]) => void> = [];

  constructor() {
    this.loadCart();
  }

  private loadCart() {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      if (stored) {
        this.items = JSON.parse(stored);
      }
    } catch {}
  }

  private saveCart() {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(this.items));
      db.localCart.clear().then(() => {
        db.localCart.bulkPut(this.items);
      }).catch(() => {});
    } catch {}
    this.notifyListeners();
  }

  public getItems(): CartItem[] {
    return this.items;
  }

  public addItem(
    menuItem: MenuItem,
    quantity: number = 1,
    selectedCustomizations: SelectedCustomization[] = [],
    cookingInstructions?: string
  ): CartItem {
    // Check if an identical item with same customizations and instructions already exists
    const customizationKey = JSON.stringify(selectedCustomizations.sort((a, b) => a.option_id.localeCompare(b.option_id)));
    const existingIndex = this.items.findIndex(
      (item) =>
        item.menu_item_id === menuItem.id &&
        (item.cooking_instructions || '') === (cookingInstructions || '') &&
        JSON.stringify(item.selected_customizations.sort((a, b) => a.option_id.localeCompare(b.option_id))) === customizationKey
    );

    const basePrice = menuItem.discounted_price ?? menuItem.price;
    const extraPrice = selectedCustomizations.reduce((acc, curr) => acc + curr.extra_price, 0);
    const unitPrice = basePrice + extraPrice;

    if (existingIndex > -1) {
      this.items[existingIndex].quantity += quantity;
      this.items[existingIndex].item_total = this.items[existingIndex].quantity * unitPrice;
      this.saveCart();
      return this.items[existingIndex];
    }

    const newItem: CartItem = {
      id: `cart-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      menu_item_id: menuItem.id,
      name: menuItem.name,
      unit_price: unitPrice,
      quantity,
      dietary_type: menuItem.dietary_type,
      selected_customizations: selectedCustomizations,
      cooking_instructions: cookingInstructions,
      item_total: unitPrice * quantity,
    };

    this.items.push(newItem);
    this.saveCart();
    return newItem;
  }

  public updateQuantity(cartItemId: string, delta: number) {
    const item = this.items.find((i) => i.id === cartItemId);
    if (!item) return;

    item.quantity += delta;
    if (item.quantity <= 0) {
      this.removeItem(cartItemId);
      return;
    }

    item.item_total = item.quantity * item.unit_price;
    this.saveCart();
  }

  public removeItem(cartItemId: string) {
    this.items = this.items.filter((i) => i.id !== cartItemId);
    this.saveCart();
  }

  public clearCart() {
    this.items = [];
    this.saveCart();
  }

  public getBillSummary(): CartBillSummary {
    const itemTotal = this.items.reduce((acc, curr) => acc + curr.item_total, 0);
    const settings = mockRepo.getSettings();

    // Check for active festival campaign discount
    const campaigns = mockRepo.getFestivalCampaigns();
    let discountAmount = 0;
    if (campaigns.length > 0 && campaigns[0].discount_percentage) {
      discountAmount = (itemTotal * campaigns[0].discount_percentage) / 100;
    }

    const discountedSubtotal = Math.max(0, itemTotal - discountAmount);
    const taxAmount = (discountedSubtotal * settings.tax_percentage) / 100;
    const finalTotal = discountedSubtotal + taxAmount;
    const itemCount = this.items.reduce((acc, curr) => acc + curr.quantity, 0);

    return {
      itemTotal,
      taxAmount: Math.round(taxAmount * 100) / 100,
      discountAmount: Math.round(discountAmount * 100) / 100,
      finalTotal: Math.round(finalTotal * 100) / 100,
      itemCount,
    };
  }

  public subscribe(listener: (items: CartItem[]) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach((l) => {
      try {
        l([...this.items]);
      } catch {}
    });
  }
}

export const cartService = new CartService();
