import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, Clock, X } from 'lucide-react';
import type { Order } from '../../types';
import { cancellationService } from '../../services/cancellationService';

interface CancellationDialogProps {
  order: Order;
  isOpen: boolean;
  remainingSeconds: number;
  onClose: () => void;
  onCancelled: (cancelledOrder: Order) => void;
}

export const CancellationDialog: React.FC<CancellationDialogProps> = ({
  order,
  isOpen,
  remainingSeconds,
  onClose,
  onCancelled,
}) => {
  const { t } = useTranslation();
  const [selectedReason, setSelectedReason] = useState('Changed my mind');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleConfirmCancel = async () => {
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await cancellationService.cancelOrder(order.id, selectedReason);
      if (res.success && res.order) {
        onCancelled(res.order);
        onClose();
      } else {
        setErrorMsg(res.errorMessage || 'Unable to cancel this order.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Cancellation failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl border border-red-200">
        {/* Header */}
        <div className="p-4 bg-red-50 border-b border-red-100 flex items-center justify-between">
          <div className="flex items-center space-x-2 text-red-800">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <h3 className="font-bold text-base">{t('order.cancel_dialog_title')}</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-red-100 text-red-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {/* Countdown Tag */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
            <div className="flex items-center space-x-1.5">
              <Clock className="w-4 h-4 text-amber-700 animate-pulse" />
              <span>{t('order.countdown_label')}</span>
            </div>
            <span className="font-bold font-mono text-sm text-red-600">{formattedTime}</span>
          </div>

          <p className="text-xs text-charcoal/70 leading-relaxed">
            {t('order.cancel_dialog_desc')}
          </p>

          {/* Reason Selector */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-charcoal">
              {t('order.cancel_reason_label')}
            </label>
            <select
              value={selectedReason}
              onChange={(e) => setSelectedReason(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-cream-400 bg-cream-50 text-xs text-charcoal focus:bg-white focus:outline-none focus:border-red-500"
            >
              <option value="Changed my mind">{t('order.cancel_reasons.changed_mind')}</option>
              <option value="Ordered wrong dish or quantity">{t('order.cancel_reasons.ordered_wrong_item')}</option>
              <option value="Change of plans">{t('order.cancel_reasons.delay')}</option>
              <option value="Other reason">{t('order.cancel_reasons.other')}</option>
            </select>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-100 text-red-800 text-xs font-medium">
              {errorMsg}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-cream-300 bg-cream-100 flex items-center justify-end space-x-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-charcoal/70 hover:bg-cream-300 transition-colors"
          >
            {t('order.keep_order')}
          </button>
          <button
            onClick={handleConfirmCancel}
            disabled={isSubmitting || remainingSeconds <= 0}
            className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold text-xs shadow-md transition-all"
          >
            {isSubmitting ? 'Cancelling...' : t('order.confirm_cancellation')}
          </button>
        </div>
      </div>
    </div>
  );
};
