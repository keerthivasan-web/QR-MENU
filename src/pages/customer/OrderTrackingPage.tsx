import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Clock,
  CheckCircle,
  ChefHat,
  BellRing,
  Utensils,
  XCircle,
  AlertTriangle,
  ArrowLeft,
  QrCode,
  ShieldAlert,
} from 'lucide-react';
import confetti from 'canvas-confetti';

import type { Order, OrderStatus } from '../../types';
import { orderService } from '../../services/orderService';
import { cancellationService } from '../../services/cancellationService';
import { CancellationDialog } from '../../components/customer/CancellationDialog';
import { formatCurrency, getLocalizedText } from '../../i18n/utils';

export const OrderTrackingPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language as any;

  const [order, setOrder] = useState<Order | undefined>(() =>
    orderId ? orderService.getOrderById(orderId) : undefined
  );
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);

  // Subscribe to real-time order updates
  useEffect(() => {
    if (!orderId) return;

    const currentOrder = orderService.getOrderById(orderId);
    setOrder(currentOrder);

    const unsubscribe = orderService.subscribeToLiveOrders((updated) => {
      if (updated.id === orderId) {
        setOrder({ ...updated });
      }
    });

    // 1.5s active polling fallback to catch cross-tab kitchen updates
    const pollInterval = setInterval(() => {
      const fresh = orderService.getOrderById(orderId);
      if (fresh) {
        setOrder((prev) => {
          if (!prev || prev.status !== fresh.status || prev.updated_at !== fresh.updated_at) {
            return { ...fresh };
          }
          return prev;
        });
      }
    }, 1500);

    return () => {
      unsubscribe();
      clearInterval(pollInterval);
    };
  }, [orderId]);

  // 120-Second Cancellation Countdown Timer
  useEffect(() => {
    if (!order) return;

    const updateTimer = () => {
      const remaining = cancellationService.getRemainingSeconds(order);
      setRemainingSeconds(remaining);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [order]);

  if (!order) {
    return (
      <div className="min-h-screen bg-cream-200 flex flex-col items-center justify-center p-4">
        <div className="luxury-card rounded-2xl p-6 text-center max-w-sm">
          <h2 className="font-bold text-lg text-forest-900 mb-2">Order Not Found</h2>
          <p className="text-xs text-charcoal/70 mb-4">
            Could not find an order matching this reference.
          </p>
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 rounded-xl bg-forest-800 text-cream-100 font-bold text-xs"
          >
            Back to Menu
          </button>
        </div>
      </div>
    );
  }

  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const formattedCountdown = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  // Stages definition
  const stages: Array<{ status: OrderStatus; label: string; icon: any }> = [
    { status: 'PENDING', label: t('order.status_pending'), icon: BellRing },
    { status: 'ACCEPTED', label: t('order.status_accepted'), icon: CheckCircle },
    { status: 'PREPARING', label: t('order.status_preparing'), icon: ChefHat },
    { status: 'READY', label: t('order.status_ready'), icon: Utensils },
    { status: 'SERVED', label: t('order.status_served'), icon: CheckCircle },
  ];

  const getStageIndex = (status: OrderStatus) => {
    switch (status) {
      case 'PENDING': return 0;
      case 'ACCEPTED': return 1;
      case 'PREPARING': return 2;
      case 'READY': return 3;
      case 'SERVED':
      case 'COMPLETED': return 4;
      default: return -1;
    }
  };

  const currentIndex = getStageIndex(order.status);
  const isCancelled = order.status === 'CANCELLED';
  const isRejected = order.status === 'REJECTED';

  return (
    <div className="min-h-screen bg-cream-200 text-charcoal pb-16">
      {/* Top Navbar */}
      <div className="sticky top-0 z-40 bg-forest-800 text-cream-100 px-4 py-3 shadow-md border-b border-gold/30 flex items-center justify-between">
        <button
          onClick={() => navigate('/')}
          className="p-1.5 rounded-lg hover:bg-forest-700 text-cream-200 transition-colors flex items-center gap-1 text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Menu</span>
        </button>
        <span className="font-display font-bold text-sm tracking-wide text-gold-light">
          {order.order_number}
        </span>
        <span className="text-xs bg-gold/20 text-gold-light px-2.5 py-0.5 rounded-full font-bold border border-gold/40">
          Table {order.table_number}
        </span>
      </div>

      <div className="max-w-xl mx-auto p-4 space-y-4">
        {/* Status Hero Card */}
        <div className="luxury-card rounded-3xl p-6 text-center space-y-3 border-gold/30 shadow-xl">
          <div className="w-14 h-14 mx-auto rounded-full bg-forest-50 border border-forest-600/30 flex items-center justify-center text-forest-800">
            {isCancelled ? (
              <XCircle className="w-8 h-8 text-red-600" />
            ) : isRejected ? (
              <AlertTriangle className="w-8 h-8 text-red-600" />
            ) : (
              <ChefHat className="w-8 h-8 text-forest-800" />
            )}
          </div>

          <div>
            <h2 className="font-display font-bold text-xl text-forest-900">
              {isCancelled
                ? t('order.status_cancelled')
                : isRejected
                ? t('order.status_rejected')
                : stages[Math.max(0, currentIndex)]?.label}
            </h2>
            <p className="text-xs text-charcoal/60 mt-1">
              Table {order.table_number} • Order placed at {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>

          {/* 120-Second Cancellation Engine Banner */}
          {!isCancelled && !isRejected && order.can_cancel && remainingSeconds > 0 && (
            <div className="pt-3 border-t border-cream-400">
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-between text-xs">
                <div className="flex items-center space-x-2 text-left">
                  <Clock className="w-4 h-4 text-amber-700 animate-pulse shrink-0" />
                  <div>
                    <span className="font-bold text-amber-900 block">{t('order.countdown_title')}</span>
                    <span className="text-[11px] text-amber-800/80">Cancel without penalty:</span>
                  </div>
                </div>
                <button
                  onClick={() => setIsCancelDialogOpen(true)}
                  className="px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow transition-all active:scale-95"
                >
                  Cancel ({formattedCountdown})
                </button>
              </div>
            </div>
          )}

          {/* Cancellation expired notice */}
          {!isCancelled && !isRejected && remainingSeconds <= 0 && currentIndex >= 2 && (
            <div className="pt-2 text-[11px] text-forest-700 flex items-center justify-center space-x-1 font-medium">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>{t('order.cancellation_expired')}</span>
            </div>
          )}
        </div>

        {/* Progress Timeline */}
        {!isCancelled && !isRejected && (
          <div className="luxury-card rounded-3xl p-5 space-y-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-charcoal/60">
              {t('order.tracking')}
            </h4>

            <div className="space-y-4 relative pl-6 before:content-[''] before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-cream-400">
              {stages.map((stg, idx) => {
                const isPassed = idx <= currentIndex;
                const isCurrent = idx === currentIndex;
                const IconComponent = stg.icon;

                return (
                  <div key={stg.status} className="relative flex items-center space-x-3">
                    <div
                      className={`absolute -left-6 w-5 h-5 rounded-full border-2 flex items-center justify-center text-[10px] transition-colors ${
                        isPassed
                          ? 'bg-forest-800 border-forest-800 text-white'
                          : 'bg-white border-cream-400 text-charcoal/40'
                      }`}
                    >
                      <IconComponent className="w-3 h-3" />
                    </div>
                    <div>
                      <span
                        className={`text-xs font-semibold block ${
                          isCurrent
                            ? 'text-forest-900 font-bold'
                            : isPassed
                            ? 'text-forest-700'
                            : 'text-charcoal/40'
                        }`}
                      >
                        {stg.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Ordered Dishes List */}
        <div className="luxury-card rounded-3xl p-5 space-y-3">
          <h4 className="font-bold text-xs uppercase tracking-wider text-charcoal/60">
            Ordered Dishes ({order.items.length})
          </h4>

          <div className="divide-y divide-cream-300">
            {order.items.map((it, idx) => (
              <div key={idx} className="py-2.5 flex items-start justify-between text-xs">
                <div>
                  <span className="font-semibold text-forest-900">
                    {it.quantity}x {getLocalizedText(it.name, currentLang)}
                  </span>
                  {it.selected_customizations.length > 0 && (
                    <span className="text-[10px] text-charcoal/60 block">
                      {it.selected_customizations.map((c) => c.option_name).join(', ')}
                    </span>
                  )}
                </div>
                <span className="font-bold text-forest-900">{formatCurrency(it.item_total)}</span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-cream-400 text-xs space-y-1 text-charcoal/80">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            {order.discount_amount > 0 && (
              <div className="flex justify-between text-green-700 font-medium">
                <span>Festival Offer</span>
                <span>-{formatCurrency(order.discount_amount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>GST (5%)</span>
              <span>{formatCurrency(order.tax_amount)}</span>
            </div>
            <div className="flex justify-between font-bold text-sm text-forest-900 pt-1.5 border-t border-cream-300">
              <span>Total Amount</span>
              <span className="font-display">{formatCurrency(order.total_amount)}</span>
            </div>
          </div>
        </div>

        {/* Order Details Footer */}
        <div className="p-4 rounded-2xl bg-cream-100 border border-cream-400 text-xs space-y-1 text-charcoal/70">
          <div className="flex justify-between">
            <span>Payment Method:</span>
            <span className="font-bold text-forest-900">
              {order.payment_method === 'PAY_AT_COUNTER' ? 'Pay at Counter' : 'Online Paid'}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Payment Status:</span>
            <span
              className={`font-bold ${
                order.payment_status === 'PAID'
                  ? 'text-green-700'
                  : order.payment_status === 'REFUNDED'
                  ? 'text-purple-700'
                  : 'text-amber-800'
              }`}
            >
              {order.payment_status}
            </span>
          </div>
        </div>
      </div>

      {/* Cancellation Dialog */}
      <CancellationDialog
        order={order}
        isOpen={isCancelDialogOpen}
        remainingSeconds={remainingSeconds}
        onClose={() => setIsCancelDialogOpen(false)}
        onCancelled={(cancelled) => {
          setOrder(cancelled);
        }}
      />
    </div>
  );
};
