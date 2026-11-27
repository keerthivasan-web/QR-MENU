import React from 'react';
import { useTranslation } from 'react-i18next';
import { Sparkles, Clock, Plus } from 'lucide-react';
import type { DailySpecial, MenuItem } from '../../types';
import { getLocalizedText, formatCurrency } from '../../i18n/utils';

interface DailySpecialBannerProps {
  special: DailySpecial;
  item: MenuItem;
  onAddToCart: (item: MenuItem) => void;
}

export const DailySpecialBanner: React.FC<DailySpecialBannerProps> = ({
  special,
  item,
  onAddToCart,
}) => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language as any;

  const headline = getLocalizedText(special.banner_headline, currentLang);
  const itemName = getLocalizedText(item.name, currentLang);

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-forest-900 via-forest-800 to-forest-900 border border-gold/40 shadow-xl p-4 sm:p-5 text-cream-100">
      {/* Background Decorative Glow */}
      <div className="absolute -top-12 -right-12 w-36 h-36 bg-gold/20 rounded-full blur-2xl pointer-events-none" />

      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left Info */}
        <div className="space-y-1.5 flex-1">
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-gold/20 text-gold-light text-[10px] font-bold tracking-wider uppercase border border-gold/40">
            <Sparkles className="w-3 h-3 text-gold" />
            <span>{t('specials.today_special')}</span>
          </div>

          <h3 className="font-display font-bold text-base sm:text-lg text-cream-50 leading-snug">
            {headline || itemName}
          </h3>

          <div className="flex items-center space-x-3 text-xs text-forest-200 pt-0.5">
            <span className="flex items-center text-gold-light">
              <Clock className="w-3.5 h-3.5 mr-1" />
              {special.start_time} - {special.end_time}
            </span>
            <span>•</span>
            <span className="text-amber-300 font-medium">
              {t('specials.available_qty', { qty: special.remaining_quantity })}
            </span>
          </div>
        </div>

        {/* Right Price & Action */}
        <div className="flex items-center justify-between sm:flex-col sm:items-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-forest-700/60">
          <div className="text-left sm:text-right">
            <span className="text-xs text-forest-300 line-through block">
              {formatCurrency(item.price)}
            </span>
            <span className="font-bold text-xl text-gold-light font-display">
              {formatCurrency(special.special_price)}
            </span>
          </div>

          <button
            onClick={() => onAddToCart({ ...item, discounted_price: special.special_price })}
            className="px-4 py-2 rounded-xl bg-gold hover:bg-gold-light text-forest-900 font-bold text-xs flex items-center space-x-1 shadow-md transition-all active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t('item.add')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
