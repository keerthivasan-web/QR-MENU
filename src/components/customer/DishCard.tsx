import React from 'react';
import { useTranslation } from 'react-i18next';
import { Clock, Flame, Plus, Check, Sparkles } from 'lucide-react';
import type { MenuItem } from '../../types';
import { getLocalizedText, formatCurrency } from '../../i18n/utils';

interface DishCardProps {
  item: MenuItem;
  cartQuantity: number;
  onAddToCart: (item: MenuItem) => void;
  viewMode?: 'list' | 'grid';
}

export const DishCard: React.FC<DishCardProps> = ({
  item,
  cartQuantity,
  onAddToCart,
  viewMode = 'list',
}) => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language as any;

  const title = getLocalizedText(item.name, currentLang);
  const description = getLocalizedText(item.description, currentLang);
  const isCustomizable = item.customizations && item.customizations.length > 0;
  const isVeg = item.dietary_type === 'VEG' || item.dietary_type === 'VEGAN';

  return (
    <>
      {/* ==================================================================== */}
      {/* MOBILE COMPACT LIST VIEW (Optimized for 1-hand touch & rapid browsing) */}
      {/* ==================================================================== */}
      <div
        className={`sm:hidden bg-cream-100 rounded-2xl p-3.5 border border-cream-400/80 shadow-sm transition-all duration-200 active:scale-[0.99] flex gap-3.5 justify-between items-start ${
          item.is_sold_out ? 'opacity-50 grayscale' : ''
        }`}
      >
        {/* Left Information Column */}
        <div className="flex-1 min-w-0 pr-1 flex flex-col justify-between self-stretch">
          <div>
            {/* Veg / Non-Veg & Spicy Badge */}
            <div className="flex items-center space-x-1.5 mb-1">
              <div
                className={`w-4 h-4 rounded bg-white p-0.5 border flex items-center justify-center shadow-xs ${
                  isVeg ? 'border-green-600' : 'border-red-600'
                }`}
              >
                <div
                  className={`w-2 h-2 rounded-full ${
                    isVeg ? 'bg-green-600' : 'bg-red-600'
                  }`}
                />
              </div>

              {item.is_bestseller && (
                <span className="bg-gold/20 text-forest-900 border border-gold/40 text-[9px] font-bold px-1.5 py-0.2 rounded-full flex items-center gap-0.5">
                  <Sparkles className="w-2.5 h-2.5 text-gold-dark fill-gold" />
                  Bestseller
                </span>
              )}

              {item.spicy_level > 0 && (
                <span className="text-[10px] text-orange-600 flex items-center font-semibold">
                  <Flame className="w-3 h-3 mr-0.5 fill-orange-500 text-orange-500" />
                  {item.spicy_level === 1 ? 'Mild' : item.spicy_level === 2 ? 'Med' : 'Hot'}
                </span>
              )}
            </div>

            {/* Dish Title */}
            <h3 className="font-bold text-sm text-forest-950 leading-tight">
              {title}
            </h3>

            {/* Price Row */}
            <div className="flex items-baseline space-x-1.5 mt-1">
              <span className="font-bold text-sm text-forest-900">
                {formatCurrency(item.discounted_price ?? item.price)}
              </span>
              {item.discounted_price && (
                <span className="text-[11px] text-charcoal/40 line-through">
                  {formatCurrency(item.price)}
                </span>
              )}
            </div>

            {/* Description (2 lines clamp) */}
            <p className="text-[11px] text-charcoal/70 line-clamp-2 mt-1 leading-relaxed">
              {description}
            </p>
          </div>

          {/* Prep time & customizable indicator */}
          <div className="flex items-center gap-2 mt-2 pt-1">
            <span className="text-[10px] text-forest-800/80 flex items-center font-medium">
              <Clock className="w-2.5 h-2.5 mr-1 text-gold-dark" />
              {item.preparation_time_minutes} {t('item.mins')}
            </span>
            {isCustomizable && (
              <span className="text-[9px] bg-forest-800/10 text-forest-800 font-semibold px-1.5 py-0.5 rounded">
                {t('item.customizable')}
              </span>
            )}
          </div>
        </div>

        {/* Right Image & Floating Add Button Column */}
        <div className="relative w-24 h-24 shrink-0 flex flex-col items-center">
          <div className="w-24 h-24 rounded-2xl overflow-hidden bg-cream-300 shadow-inner">
            <img
              src={item.image_url}
              alt={title}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          </div>

          {/* Sold out label or Add Button */}
          {item.is_sold_out ? (
            <span className="absolute -bottom-2 bg-red-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shadow">
              {t('item.sold_out')}
            </span>
          ) : (
            <button
              onClick={() => onAddToCart(item)}
              className={`absolute -bottom-2 px-3 py-1 rounded-xl font-bold text-xs shadow-md border transition-all duration-150 transform active:scale-90 flex items-center justify-center min-w-[72px] ${
                cartQuantity > 0
                  ? 'bg-forest-800 text-cream-100 border-gold/40'
                  : 'bg-gold hover:bg-gold-light text-forest-950 border-gold-dark/30'
              }`}
            >
              {cartQuantity > 0 ? (
                <>
                  <Check className="w-3 h-3 mr-1" />
                  {cartQuantity}
                </>
              ) : (
                <>
                  <Plus className="w-3 h-3 mr-0.5" />
                  {t('item.add')}
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* ==================================================================== */}
      {/* TABLET / DESKTOP CARD VIEW (Rich visual presentation)                 */}
      {/* ==================================================================== */}
      <div
        className={`hidden sm:flex luxury-card rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-xl flex-col justify-between ${
          item.is_sold_out ? 'opacity-60 grayscale-[40%]' : ''
        }`}
      >
        {/* Food Photograph & Badges */}
        <div className="relative h-44 w-full bg-cream-300 overflow-hidden">
          <img
            src={item.image_url}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

          {/* Dietary Marker */}
          <div className="absolute top-3 left-3 flex items-center space-x-1.5">
            <div
              className={`w-5 h-5 rounded bg-white p-0.5 border flex items-center justify-center shadow-md ${
                isVeg ? 'border-green-600' : 'border-red-600'
              }`}
            >
              <div
                className={`w-2.5 h-2.5 rounded-full ${
                  isVeg ? 'bg-green-600' : 'bg-red-600'
                }`}
              />
            </div>
            {item.spicy_level > 0 && (
              <div className="bg-forest-900/80 backdrop-blur-md px-1.5 py-0.5 rounded text-[10px] text-orange-300 flex items-center font-semibold border border-orange-400/30">
                <Flame className="w-3 h-3 mr-0.5 fill-orange-400 text-orange-400" />
                {item.spicy_level === 1 ? 'Mild' : item.spicy_level === 2 ? 'Medium' : 'Hot'}
              </div>
            )}
          </div>

          {/* Prep Time Tag */}
          <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-full text-[11px] text-cream-100 flex items-center font-medium border border-white/20">
            <Clock className="w-3 h-3 mr-1 text-gold" />
            {item.preparation_time_minutes} {t('item.mins')}
          </div>

          {/* Sold out overlay */}
          {item.is_sold_out && (
            <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
              <span className="bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                {t('item.sold_out')}
              </span>
            </div>
          )}
        </div>

        {/* Content Body */}
        <div className="p-4 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-semibold text-base text-forest-900 leading-snug">
                {title}
              </h3>
            </div>
            <p className="text-xs text-charcoal/70 line-clamp-2 mt-1.5 leading-relaxed">
              {description}
            </p>
          </div>

          {/* Price & Action Row */}
          <div className="mt-4 pt-3 border-t border-cream-400/60 flex items-center justify-between">
            <div>
              <div className="flex items-baseline space-x-1.5">
                <span className="font-bold text-lg text-forest-900">
                  {formatCurrency(item.discounted_price ?? item.price)}
                </span>
                {item.discounted_price && (
                  <span className="text-xs text-charcoal/40 line-through">
                    {formatCurrency(item.price)}
                  </span>
                )}
              </div>
              {isCustomizable && (
                <span className="text-[10px] text-olive-dark font-medium block">
                  {t('item.customizable')}
                </span>
              )}
            </div>

            {/* Add to Cart Button */}
            {!item.is_sold_out && (
              <button
                onClick={() => onAddToCart(item)}
                className={`px-3.5 py-1.5 rounded-xl font-bold text-xs flex items-center transition-all duration-200 transform active:scale-95 shadow-sm ${
                  cartQuantity > 0
                    ? 'bg-forest-800 text-cream-100 hover:bg-forest-700'
                    : 'bg-gold hover:bg-gold-light text-forest-900'
                }`}
              >
                {cartQuantity > 0 ? (
                  <>
                    <Check className="w-3.5 h-3.5 mr-1" />
                    {cartQuantity} in tray
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5 mr-1" />
                    {t('item.add')}
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
