import type { MenuCategory, MenuItem, DailySpecial, FestivalCampaign } from '../types';
import { mockRepo } from '../db/supabase';
import { getLocalizedText } from '../i18n/utils';

export const menuService = {
  getCategories(): MenuCategory[] {
    return mockRepo.getCategories().sort((a, b) => a.sort_order - b.sort_order);
  },

  getMenuItems(categoryId?: string): MenuItem[] {
    let items = mockRepo.getMenuItems().filter((i) => i.is_available);
    if (categoryId && categoryId !== 'all') {
      items = items.filter((i) => i.category_id === categoryId);
    }
    return items.sort((a, b) => a.sort_order - b.sort_order);
  },

  getMenuItemById(id: string): MenuItem | undefined {
    return mockRepo.getMenuItems().find((i) => i.id === id);
  },

  getDailySpecials(): DailySpecial[] {
    return mockRepo.getDailySpecials();
  },

  getFestivalCampaigns(): FestivalCampaign[] {
    return mockRepo.getFestivalCampaigns();
  },

  searchDishes(query: string, dietaryFilter?: string): MenuItem[] {
    const q = query.trim().toLowerCase();
    let items = mockRepo.getMenuItems().filter((i) => i.is_available);

    if (dietaryFilter === 'VEG') {
      items = items.filter((i) => i.dietary_type === 'VEG' || i.dietary_type === 'VEGAN');
    } else if (dietaryFilter === 'NON_VEG') {
      items = items.filter((i) => i.dietary_type === 'NON_VEG');
    } else if (dietaryFilter === 'SPICY') {
      items = items.filter((i) => i.spicy_level >= 2);
    }

    if (!q) return items;

    return items.filter((item) => {
      const nameEn = getLocalizedText(item.name, 'en').toLowerCase();
      const nameTa = getLocalizedText(item.name, 'ta').toLowerCase();
      const nameHi = getLocalizedText(item.name, 'hi').toLowerCase();
      const descEn = getLocalizedText(item.description, 'en').toLowerCase();

      return (
        nameEn.includes(q) ||
        nameTa.includes(q) ||
        nameHi.includes(q) ||
        descEn.includes(q)
      );
    });
  },

  // Admin Operations
  createMenuItem(item: MenuItem): MenuItem {
    return mockRepo.addMenuItem(item);
  },

  updateMenuItem(id: string, updates: Partial<MenuItem>): MenuItem | null {
    return mockRepo.updateMenuItem(id, updates);
  },

  toggleSoldOut(id: string, isSoldOut: boolean): MenuItem | null {
    return mockRepo.updateMenuItem(id, { is_sold_out: isSoldOut });
  },

  toggleAvailability(id: string, isAvailable: boolean): MenuItem | null {
    return mockRepo.updateMenuItem(id, { is_available: isAvailable });
  },

  deleteMenuItem(id: string): void {
    mockRepo.deleteMenuItem(id);
  },
};
