import React from 'react';
import { useTranslation } from 'react-i18next';
import { X, Plus, Minus, Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import type { CartItem } from '../../types';
import { cartService, type CartBillSummary } from '../../services/cartService';
import { getLocalizedText, formatCurrency } from '../../i18n/utils';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  bill: CartBillSummary;
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  bill,
  onProceedToCheckout,
}) => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language as any;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-cream-100 w-full max-w-md h-full flex flex-col shadow-2xl border-l border-gold/30 animate-slide-up">
        {/* Drawer Header */}
        <div className="p-4 bg-forest-800 text-cream-100 flex items-center justify-between border-b border-gold/30">
          <div className="flex items-center space-x-2">
            <ShoppingBag className="w-5 h-5 text-gold" />
            <h2 className="font-display font-bold text-lg tracking-wide">{t('cart.title')}</h2>
            <span className="text-xs bg-gold/20 text-gold-light px-2 py-0.5 rounded-full font-semibold border border-gold/40">
              {bill.itemCount} items
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-forest-700 text-cream-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Item List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-charcoal/60">
              <div className="w-16 h-16 rounded-full bg-cream-300 flex items-center justify-center mb-4 text-forest-800">
                <ShoppingBag className="w-8 h-8 opacity-40" />
              </div>
              <h3 className="font-semibold text-base text-forest-900">{t('cart.empty_title')}</h3>
              <p className="text-xs mt-1 text-charcoal/70 max-w-xs">{t('cart.empty_desc')}</p>
              <button
                onClick={onClose}
                className="mt-5 px-5 py-2 rounded-xl bg-forest-800 text-cream-100 font-semibold text-xs shadow"
              >
                {t('cart.explore_menu')}
              </button>
            </div>
          ) : (
            items.map((cartItem) => (
              <div
                key={cartItem.id}
                className="luxury-card rounded-2xl p-3.5 flex flex-col justify-between border border-cream-400 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 pr-2">
                    <h4 className="font-semibold text-sm text-forest-900">
                      {getLocalizedText(cartItem.name, currentLang)}
                    </h4>
                    {cartItem.selected_customizations.length > 0 && (
                      <p className="text-[11px] text-charcoal/60 mt-0.5">
                        {cartItem.selected_customizations.map((c) => c.option_name).join(', ')}
                      </p>
                    )}
                    {cartItem.cooking_instructions && (
                      <p className="text-[10px] text-olive-dark italic mt-0.5">
                        "{cartItem.cooking_instructions}"
                      </p>
                    )}
                  </div>
                  <span className="font-bold text-sm text-forest-900">
                    {formatCurrency(cartItem.item_total)}
                  </span>
                </div>

                <div className="mt-3 pt-2.5 border-t border-cream-300 flex items-center justify-between">
                  <span className="text-xs text-charcoal/50">
                    {formatCurrency(cartItem.unit_price)} each
                  </span>
                  <div className="flex items-center space-x-2 bg-cream-200 rounded-lg p-1 border border-cream-400">
                    <button
                      onClick={() => cartService.updateQuantity(cartItem.id, -1)}
                      className="w-6 h-6 rounded flex items-center justify-center text-forest-900 hover:bg-cream-300 transition-colors"
                      aria-label="Decrease quantity"
                    >
                      {cartItem.quantity === 1 ? <Trash2 className="w-3.5 h-3.5 text-red-600" /> : <Minus className="w-3.5 h-3.5" />}
                    </button>
                    <span className="font-bold text-xs px-2 text-forest-900">{cartItem.quantity}</span>
                    <button
                      onClick={() => cartService.updateQuantity(cartItem.id, 1)}
                      className="w-6 h-6 rounded flex items-center justify-center text-forest-900 hover:bg-cream-300 transition-colors"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Bill Summary & Sticky Checkout Button */}
        {items.length > 0 && (
          <div className="p-4 bg-white border-t border-cream-400 shadow-xl space-y-3">
            <div className="space-y-1.5 text-xs text-charcoal/80">
              <div className="flex justify-between">
                <span>{t('cart.item_total')}</span>
                <span>{formatCurrency(bill.itemTotal)}</span>
              </div>
              {bill.discountAmount > 0 && (
                <div className="flex justify-between text-green-700 font-medium">
                  <span>{t('cart.festival_discount')}</span>
                  <span>-{formatCurrency(bill.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>{t('cart.taxes')}</span>
                <span>{formatCurrency(bill.taxAmount)}</span>
              </div>
              <div className="flex justify-between font-bold text-sm text-forest-900 pt-2 border-t border-cream-300">
                <span>{t('cart.to_pay')}</span>
                <span className="text-base text-forest-900 font-display">{formatCurrency(bill.finalTotal)}</span>
              </div>
            </div>

            <button
              onClick={() => {
                onClose();
                onProceedToCheckout();
              }}
              className="w-full py-3 rounded-xl bg-forest-800 hover:bg-forest-700 text-cream-100 font-bold text-sm flex items-center justify-center space-x-2 shadow-lg transition-transform active:scale-95"
            >
              <span>{t('cart.proceed_to_pay', { amount: formatCurrency(bill.finalTotal) })}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
