import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  UtensilsCrossed,
  Sparkles,
  Award,
  QrCode,
  ShoppingBag,
  ChefHat,
  Settings,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import { authService } from '../../services/authService';

interface AdminLayoutProps {
  children: React.ReactNode;
  title: string;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children, title }) => {
  const navigate = useNavigate();
  const currentUser = authService.getCurrentUser() || authService.loginStaff('admin@srkroyaldining.com');

  const navItems = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/menu', label: 'Menu Management', icon: UtensilsCrossed },
    { to: '/admin/specials', label: 'Daily & Festivals', icon: Sparkles },
    { to: '/admin/tables', label: 'Tables & QR Codes', icon: QrCode },
    { to: '/admin/orders', label: 'Live Orders', icon: ShoppingBag },
    { to: '/kitchen', label: 'Kitchen Display (KDS)', icon: ChefHat },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
  ];

  const handleLogout = () => {
    authService.logoutStaff();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-cream-200 text-charcoal flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-forest-900 text-cream-100 flex flex-col justify-between border-r border-gold/30 shrink-0">
        <div>
          {/* Brand Header */}
          <div className="p-5 border-b border-forest-800">
            <h1 className="font-display font-bold text-lg text-cream-50 tracking-wide">
              QR DINE ADMIN
            </h1>
            <span className="text-[11px] text-gold-light block mt-0.5">
              SRK Royal Dining • Multi-tenant
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/admin'}
                  className={({ isActive }) =>
                    `flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-gold text-forest-950 font-bold shadow-md'
                        : 'text-forest-200 hover:bg-forest-800 hover:text-cream-50'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* User Footer & Customer Menu Quick Link */}
        <div className="p-4 border-t border-forest-800 space-y-3">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between p-2.5 rounded-xl bg-forest-800/80 hover:bg-forest-800 text-gold-light text-xs font-medium border border-forest-700 transition-colors"
          >
            <span>Open Customer Menu</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <div className="flex items-center justify-between pt-2">
            <div className="truncate pr-2">
              <span className="text-xs font-bold text-cream-100 block truncate">
                {currentUser.full_name}
              </span>
              <span className="text-[10px] text-forest-300 capitalize">
                {currentUser.role.replace('_', ' ')}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 rounded-lg hover:bg-forest-800 text-forest-300 hover:text-red-400 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-cream-400/80 px-6 py-4 flex items-center justify-between shadow-sm">
          <h2 className="font-display font-bold text-xl text-forest-900">{title}</h2>
          <div className="flex items-center space-x-2">
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
              ● System Online
            </span>
          </div>
        </header>

        <main className="p-6 flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
};
