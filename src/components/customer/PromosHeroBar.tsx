import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Sparkles, Gift, Clock, Plus, ChevronRight, X, Flame } from 'lucide-react';
import type { DailySpecial, FestivalCampaign, MenuItem } from '../../types';
import { getLocalizedText, formatCurrency } from '../../i18n/utils';

interface PromosHeroBarProps {
  festivalCampaign?: FestivalCampaign;
  dailySpecial?: DailySpecial;
  dailySpecialItem?: MenuItem;
  onAddToCart: (item: MenuItem) => void;
}

export const PromosHeroBar: React.FC<PromosHeroBarProps> = ({
  festivalCampaign,
  dailySpecial,
  dailySpecialItem,
  onAddToCart,
}) => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language as any;
  const [activeSlide, setActiveSlide] = useState<0 | 1>(0);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const hasFestival = Boolean(festivalCampaign);
  const hasSpecial = Boolean(dailySpecial && dailySpecialItem);

  // Auto-rotate every 6 seconds if both exist and not collapsed
  useEffect(() => {
    if (!hasFestival || !hasSpecial || isCollapsed) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev === 0 ? 1 : 0));
    }, 6000);
    return () => clearInterval(timer);
  }, [hasFestival, hasSpecial, isCollapsed]);

  if (!hasFestival && !hasSpecial) return null;

  // Collapsed Minimalist Strip View
  if (isCollapsed) {
    return (
      <div className="bg-gradient-to-r from-forest-900 to-amber-950 text-cream-100 px-3 py-1.5 rounded-xl border border-gold/30 flex items-center justify-between text-xs shadow-sm">
        <button
          onClick={() => setIsCollapsed(false)}
          className="flex items-center space-x-2 text-left flex-1"
        >
          <span className="w-2 h-2 rounded-full bg-gold animate-pulse" />
          <span className="font-semibold text-gold-light text-[11px] truncate">
            {hasFestival ? '🌾 15% Harvest Festival Offer' : '⭐ Chef Special Available'}
          </span>
          <span className="text-[10px] text-cream-300 underline font-medium">
            Tap to view
          </span>
        </button>
        <button
          onClick={() => setIsCollapsed(false)}
          className="text-gold-light p-1"
          aria-label="Expand Offers"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-forest-900 via-forest-950 to-amber-950 border border-gold/40 shadow-md text-cream-100 p-3 sm:p-3.5 transition-all">
      {/* Background Ambient Glow */}
      <div className="absolute -top-10 -right-10 w-28 h-28 bg-gold/15 rounded-full blur-xl pointer-events-none" />

      {/* Slide 1: Festival Celebration Offer */}
      {activeSlide === 0 && hasFestival && festivalCampaign && (
        <div className="relative z-10 flex items-center justify-between gap-3 animate-fade-in">
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center space-x-2">
              <span className="inline-flex items-center text-[9px] font-bold text-gold uppercase tracking-wider bg-gold/20 px-2 py-0.5 rounded-full border border-gold/30 gap-1">
                <Gift className="w-2.5 h-2.5" />
                Festival Offer
              </span>
              {festivalCampaign.discount_percentage && (
                <span className="text-[9px] font-bold bg-green-700 text-white px-1.5 py-0.2 rounded-full">
                  {festivalCampaign.discount_percentage}% OFF
                </span>
              )}
            </div>

            <h3 className="font-display font-bold text-xs sm:text-sm text-cream-50 leading-tight truncate">
              {getLocalizedText(festivalCampaign.name, currentLang)}
            </h3>

            <p className="text-[11px] text-cream-200/80 truncate">
              Special clay pot dum biriyanis & organic coconut specialties
            </p>
          </div>

          {/* Quick Collapse Button */}
          <button
            onClick={() => setIsCollapsed(true)}
            className="text-cream-400/60 hover:text-white p-1 self-start"
            title="Minimize banner"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Slide 2: Chef's Daily Special Item */}
      {(activeSlide === 1 || !hasFestival) && hasSpecial && dailySpecial && dailySpecialItem && (
        <div className="relative z-10 flex items-center justify-between gap-3 animate-fade-in">
          <div className="flex items-center space-x-2.5 min-w-0 flex-1">
            <div className="w-12 h-12 rounded-xl overflow-hidden bg-cream-300 shrink-0 border border-gold/30">
              <img
                src={dailySpecialItem.image_url}
                alt={getLocalizedText(dailySpecialItem.name, currentLang)}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex items-center space-x-1.5">
                <span className="text-[9px] font-bold text-gold bg-gold/20 px-1.5 py-0.2 rounded border border-gold/30 flex items-center gap-0.5">
                  <Sparkles className="w-2.5 h-2.5" />
                  Today's Special
                </span>
                <span className="text-[10px] text-amber-300 font-semibold truncate">
                  {dailySpecial.remaining_quantity} left
                </span>
              </div>
              <h4 className="font-bold text-xs sm:text-sm text-cream-50 truncate">
                {getLocalizedText(dailySpecialItem.name, currentLang)}
              </h4>
              <div className="flex items-baseline space-x-1.5">
                <span className="font-bold text-sm text-gold-light font-display">
                  {formatCurrency(dailySpecial.special_price)}
                </span>
                <span className="text-[10px] text-cream-400 line-through">
                  {formatCurrency(dailySpecialItem.price)}
                </span>
              </div>
            </div>
          </div>

          {/* Add to Cart directly from Banner */}
          <div className="flex items-center space-x-2 shrink-0">
            <button
              onClick={() => onAddToCart({ ...dailySpecialItem, discounted_price: dailySpecial.special_price })}
              className="px-3 py-1.5 rounded-xl bg-gold hover:bg-gold-light text-forest-950 font-bold text-xs flex items-center space-x-1 shadow transition-all active:scale-95"
            >
              <Plus className="w-3 h-3" />
              <span>ADD</span>
            </button>
            <button
              onClick={() => setIsCollapsed(true)}
              className="text-cream-400/60 hover:text-white p-1"
              title="Minimize banner"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Carousel Dots & Controls if both slides available */}
      {hasFestival && hasSpecial && (
        <div className="flex items-center justify-between pt-2 mt-2 border-t border-forest-800/80">
          <div className="flex items-center space-x-1.5">
            <button
              onClick={() => setActiveSlide(0)}
              className={`h-1.5 rounded-full transition-all ${
                activeSlide === 0 ? 'w-5 bg-gold' : 'w-1.5 bg-cream-400/40'
              }`}
              aria-label="Festival Slide"
            />
            <button
              onClick={() => setActiveSlide(1)}
              className={`h-1.5 rounded-full transition-all ${
                activeSlide === 1 ? 'w-5 bg-gold' : 'w-1.5 bg-cream-400/40'
              }`}
              aria-label="Special Slide"
            />
          </div>
          <span className="text-[9px] text-cream-300/70 font-medium">
            {activeSlide === 0 ? '🌾 Harvest Festival (1/2)' : '⭐ Chef Special (2/2)'}
          </span>
        </div>
      )}
    </div>
  );
};
