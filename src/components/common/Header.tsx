import React from 'react';
import { useTranslation } from 'react-i18next';
import { Globe, ShoppingBag, Utensils, QrCode } from 'lucide-react';
import type { SupportedLanguage } from '../../types';
import { authService } from '../../services/authService';

interface HeaderProps {
  restaurantName: string;
  tableNumber?: string;
  cartCount: number;
  onOpenCart: () => void;
  onOpenOrders?: () => void;
  ordersCount?: number;
}

export const Header: React.FC<HeaderProps> = ({
  restaurantName,
  tableNumber,
  cartCount,
  onOpenCart,
  ordersCount = 0,
}) => {
  const { t, i18n } = useTranslation();

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const lang = e.target.value as SupportedLanguage;
    i18n.changeLanguage(lang);
    authService.updateSessionLanguage(lang);
  };

  return (
    <header className="sticky top-0 z-40 bg-forest-900/95 backdrop-blur-md text-cream-100 border-b border-gold/25 shadow-md">
      <div className="max-w-4xl mx-auto px-3.5 sm:px-4 py-2.5 flex items-center justify-between gap-3">
        {/* Left: Luxury Brand Monogram & Name */}
        <div className="flex items-center space-x-2.5 min-w-0 flex-1">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-forest-800 to-forest-950 border border-gold/50 flex items-center justify-center text-gold font-display font-bold text-xs shadow-inner shrink-0">
            SRK
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h1 className="font-display font-bold text-xs sm:text-sm text-cream-50 tracking-wide truncate">
                {restaurantName}
              </h1>
              {tableNumber && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-gold/20 text-gold-light border border-gold/40 shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse mr-1" />
                  Table {tableNumber}
                </span>
              )}
            </div>
            <p className="text-[10px] text-cream-200/60 truncate">
              Royal Dining & Coastal Flavours
            </p>
          </div>
        </div>

        {/* Right: Compact Language Pill & Shopping Tray */}
        <div className="flex items-center space-x-2 shrink-0">
          {/* Minimalist Language Selector */}
          <div className="relative flex items-center bg-forest-800/80 hover:bg-forest-800 rounded-xl px-2 py-1.5 border border-forest-700/80 text-[11px] text-cream-100 transition-colors">
            <Globe className="w-3 h-3 mr-1 text-gold" />
            <select
              value={i18n.language}
              onChange={handleLanguageChange}
              className="bg-transparent border-none text-[11px] font-semibold text-cream-100 focus:outline-none cursor-pointer pr-0.5"
              aria-label="Language"
            >
              <option value="en" className="bg-forest-900 text-cream-100">EN</option>
              <option value="ta" className="bg-forest-900 text-cream-100">தமிழ்</option>
              <option value="hi" className="bg-forest-900 text-cream-100">हिंदी</option>
            </select>
          </div>

          {/* Cart Tray Button with Gold Ripple */}
          <button
            onClick={onOpenCart}
            className="relative p-2 rounded-xl bg-gold hover:bg-gold-light text-forest-950 font-bold transition-all transform active:scale-95 shadow-md flex items-center justify-center"
            aria-label="View Cart Tray"
          >
            <ShoppingBag className="w-4 h-4" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center border-2 border-forest-900 shadow-sm animate-scale-in">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
