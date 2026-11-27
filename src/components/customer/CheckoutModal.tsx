import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { X, CreditCard, Banknote, ShieldCheck, QrCode } from 'lucide-react';
import type { PaymentMethod } from '../../types';
import { type CartBillSummary } from '../../services/cartService';
import { formatCurrency } from '../../i18n/utils';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  tableNumber: string;
  bill: CartBillSummary;
  onConfirmOrder: (method: PaymentMethod) => Promise<void>;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  tableNumber,
  bill,
  onConfirmOrder,
}) => {
  const { t } = useTranslation();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('PAY_AT_COUNTER');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await onConfirmOrder(paymentMethod);
      onClose();
    } catch (err: any) {
      alert(err.message || 'Failed to place order.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-md overflow-hidden flex flex-col shadow-2xl border border-gold/30">
        {/* Header */}
        <div className="p-4 bg-forest-800 text-cream-100 flex items-center justify-between border-b border-gold/30">
          <div>
            <h2 className="font-display font-bold text-lg">{t('checkout.title')}</h2>
            <div className="flex items-center space-x-1.5 text-xs text-gold-light mt-0.5">
              <QrCode className="w-3.5 h-3.5" />
              <span>{t('checkout.table_confirmation', { table: tableNumber })}</span>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 rounded-full hover:bg-forest-700 text-cream-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-5">
          {/* Bill Overview Banner */}
          <div className="p-3.5 rounded-xl bg-cream-200 border border-gold/30 flex items-center justify-between">
            <div>
              <span className="text-xs text-charcoal/70 block">Total Payable</span>
              <span className="font-bold text-xl text-forest-900 font-display">
                {formatCurrency(bill.finalTotal)}
              </span>
            </div>
            <div className="text-right text-xs text-charcoal/60">
              <span>{bill.itemCount} item(s)</span>
              <span className="block text-[10px] text-green-700 font-semibold">Taxes Included</span>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-charcoal/70">
              {t('checkout.payment_method')}
            </label>

            {/* Option 1: Pay at Counter */}
            <div
              onClick={() => setPaymentMethod('PAY_AT_COUNTER')}
              className={`p-3.5 rounded-2xl border flex items-start space-x-3 cursor-pointer transition-all ${
                paymentMethod === 'PAY_AT_COUNTER'
                  ? 'border-forest-800 bg-forest-50/70 shadow-sm ring-1 ring-forest-800'
                  : 'border-cream-400 hover:bg-cream-100'
              }`}
            >
              <div className="p-2 rounded-xl bg-amber-100 text-amber-800 mt-0.5">
                <Banknote className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-sm text-forest-900">
                    {t('checkout.pay_at_counter')}
                  </h4>
                  <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                    Recommended
                  </span>
                </div>
                <p className="text-xs text-charcoal/70 mt-1">
                  {t('checkout.pay_at_counter_desc')}
                </p>
              </div>
            </div>

            {/* Option 2: Online Payment (UPI / Cards) */}
            <div
              onClick={() => setPaymentMethod('ONLINE_UPI')}
              className={`p-3.5 rounded-2xl border flex items-start space-x-3 cursor-pointer transition-all ${
                paymentMethod === 'ONLINE_UPI'
                  ? 'border-forest-800 bg-forest-50/70 shadow-sm ring-1 ring-forest-800'
                  : 'border-cream-400 hover:bg-cream-100'
              }`}
            >
              <div className="p-2 rounded-xl bg-forest-100 text-forest-800 mt-0.5">
                <CreditCard className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-sm text-forest-900">
                  {t('checkout.pay_online')}
                </h4>
                <p className="text-xs text-charcoal/70 mt-1">
                  {t('checkout.pay_online_desc')}
                </p>
              </div>
            </div>
          </div>

          {/* Cancellation Notice Banner */}
          <div className="p-3 rounded-xl bg-cream-300/80 border border-cream-400/80 text-[11px] text-charcoal/80 flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-forest-700 shrink-0" />
            <span>
              You have a <strong>120-second grace window</strong> to cancel this order after submission before the chef begins preparation.
            </span>
          </div>
        </div>

        {/* Footer / Confirm Button */}
        <div className="p-4 border-t border-cream-400 bg-cream-100">
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="w-full py-3.5 rounded-xl bg-forest-800 hover:bg-forest-700 disabled:opacity-50 text-cream-100 font-bold text-sm shadow-lg flex items-center justify-center space-x-2 transition-all active:scale-95"
          >
            {isSubmitting ? (
              <span className="flex items-center space-x-2">
                <span className="w-4 h-4 border-2 border-cream-100 border-t-transparent rounded-full animate-spin" />
                <span>{t('checkout.processing')}</span>
              </span>
            ) : (
              <span>{t('checkout.place_order_btn')}</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
