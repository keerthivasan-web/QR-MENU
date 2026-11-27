import type { UserRole, CustomerSession, SupportedLanguage } from '../types';

export interface AuthUser {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  restaurant_id: string;
  branch_id?: string;
}

const STORAGE_KEY_AUTH = 'qrdine_auth_user';
const STORAGE_KEY_SESSION = 'qrdine_customer_session';

export const authService = {
  // Pre-configured staff accounts for instant testing & demonstration
  MOCK_CREDENTIALS: {
    admin: { email: 'admin@srkroyaldining.com', password: 'password123', role: 'restaurant_admin' as UserRole, name: 'S. R. Krishnan (Executive Owner)' },
    kitchen: { email: 'chef@srkroyaldining.com', password: 'password123', role: 'kitchen_staff' as UserRole, name: 'Chef Murugan (Head Chef)' },
    cashier: { email: 'cashier@srkroyaldining.com', password: 'password123', role: 'cashier' as UserRole, name: 'Pooja Sharma (Cashier)' },
    super_admin: { email: 'superadmin@qrdine.com', password: 'password123', role: 'super_admin' as UserRole, name: 'QR Dine Platform Admin' },
  },

  getCurrentUser(): AuthUser | null {
    try {
      const data = localStorage.getItem(STORAGE_KEY_AUTH);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  loginStaff(email: string, role?: UserRole): AuthUser {
    const defaultUser: AuthUser = {
      id: 'staff-user-001',
      email: email.trim().toLowerCase(),
      full_name: email.includes('chef') ? 'Chef Murugan' : email.includes('cashier') ? 'Pooja Sharma' : 'S. R. Krishnan',
      role: role || (email.includes('chef') ? 'kitchen_staff' : email.includes('cashier') ? 'cashier' : 'restaurant_admin'),
      restaurant_id: 'a1111111-1111-1111-1111-111111111111',
      branch_id: 'b1111111-1111-1111-1111-111111111111',
    };

    localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(defaultUser));
    return defaultUser;
  },

  logoutStaff() {
    localStorage.removeItem(STORAGE_KEY_AUTH);
  },

  // Customer Guest Table Session
  getOrCreateCustomerSession(
    restaurantId: string,
    branchId: string,
    tableId: string,
    tableNumber: string,
    lang: SupportedLanguage = 'en'
  ): CustomerSession {
    try {
      const existing = localStorage.getItem(STORAGE_KEY_SESSION);
      if (existing) {
        const session: CustomerSession = JSON.parse(existing);
        // If same table, retain session
        if (session.table_id === tableId && session.restaurant_id === restaurantId) {
          session.last_activity_at = new Date().toISOString();
          localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(session));
          return session;
        }
      }
    } catch {}

    const newSession: CustomerSession = {
      id: `sess-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      session_token: `TOK-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      restaurant_id: restaurantId,
      branch_id: branchId,
      table_id: tableId,
      table_number: tableNumber,
      preferred_language: lang,
      created_at: new Date().toISOString(),
      last_activity_at: new Date().toISOString(),
    };

    localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(newSession));
    return newSession;
  },

  getCurrentSession(): CustomerSession | null {
    try {
      const data = localStorage.getItem(STORAGE_KEY_SESSION);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },

  updateSessionLanguage(lang: SupportedLanguage) {
    const session = this.getCurrentSession();
    if (session) {
      session.preferred_language = lang;
      localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(session));
    }
  },
};
