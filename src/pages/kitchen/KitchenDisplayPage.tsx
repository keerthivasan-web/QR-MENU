import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChefHat,
  Volume2,
  VolumeX,
  Clock,
  CheckCircle,
  AlertOctagon,
  ArrowRight,
  RefreshCw,
  QrCode,
  LogOut,
  UtensilsCrossed,
} from 'lucide-react';

import type { Order, OrderStatus } from '../../types';
import { orderService } from '../../services/orderService';
import { authService } from '../../services/authService';
import { formatCurrency, getLocalizedText } from '../../i18n/utils';

export const KitchenDisplayPage: React.FC = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>(orderService.getAllOrders());
  const [activeTab, setActiveTab] = useState<'ACTIVE' | 'PREPARING' | 'READY' | 'COMPLETED' | 'CANCELLED'>('ACTIVE');
  const [isMuted, setIsMuted] = useState(false);
  const [rejectingOrder, setRejectingOrder] = useState<Order | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  // Audio notification chime using Web Audio API (zero external assets needed)
  const playChime = () => {
    if (isMuted) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880.0, audioCtx.currentTime + 0.15); // A5
      gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.4);
    } catch {}
  };

  useEffect(() => {
    // Initial fetch
    setOrders([...orderService.getAllOrders()]);

    // Real-time subscription to orders (instant BroadcastChannel & storage event)
    const unsubscribe = orderService.subscribeToLiveOrders((newOrUpdatedOrder) => {
      setOrders([...orderService.getAllOrders()]);
      if (newOrUpdatedOrder.status === 'PENDING') {
        playChime();
      }
    });

    // 1.5s active polling fallback to guarantee catch-up across background tabs
    const pollInterval = setInterval(() => {
      const freshOrders = orderService.getAllOrders();
      setOrders((prev) => {
        // Play chime if a brand new PENDING order has arrived
        const prevPendingIds = new Set(prev.filter((o) => o.status === 'PENDING').map((o) => o.id));
        const hasNewPending = freshOrders.some(
          (o) => o.status === 'PENDING' && !prevPendingIds.has(o.id)
        );
        if (hasNewPending) {
          playChime();
        }
        return [...freshOrders];
      });
    }, 1500);

    return () => {
      unsubscribe();
      clearInterval(pollInterval);
    };
  }, [isMuted]);

  const handleUpdateStatus = (orderId: string, newStatus: OrderStatus) => {
    orderService.updateStatus(orderId, newStatus, 'KITCHEN');
    setOrders([...orderService.getAllOrders()]);
  };

  const handleConfirmReject = () => {
    if (!rejectingOrder) return;
    orderService.updateStatus(
      rejectingOrder.id,
      'REJECTED',
      'KITCHEN',
      rejectReason || 'Item ingredients unavailable'
    );
    setOrders([...orderService.getAllOrders()]);
    setRejectingOrder(null);
    setRejectReason('');
  };

  // Filter orders according to active tab
  const filteredOrders = orders.filter((o) => {
    if (activeTab === 'ACTIVE') {
      return o.status === 'PENDING' || o.status === 'ACCEPTED' || o.status === 'PREPARING';
    }
    if (activeTab === 'PREPARING') return o.status === 'PREPARING';
    if (activeTab === 'READY') return o.status === 'READY';
    if (activeTab === 'COMPLETED') return o.status === 'SERVED' || o.status === 'COMPLETED';
    if (activeTab === 'CANCELLED') return o.status === 'CANCELLED' || o.status === 'REJECTED';
    return true;
  });

  return (
    <div className="min-h-screen bg-forest-950 text-cream-100 flex flex-col">
      {/* Top KDS Header */}
      <header className="bg-forest-900 border-b border-gold/30 px-6 py-4 flex items-center justify-between shadow-lg">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-2xl bg-gold text-forest-950 font-bold shadow-md">
            <ChefHat className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display font-bold text-xl text-cream-50 tracking-wide">
              KITCHEN DISPLAY SYSTEM (KDS)
            </h1>
            <span className="text-xs text-gold-light">
              SRK Royal Dining • Realtime Table Order Stream
            </span>
          </div>
        </div>

        {/* Header Right Actions */}
        <div className="flex items-center space-x-3">
          {/* Audio Chime Mute Toggle */}
          <button
            onClick={() => setIsMuted(!isMuted)}
            className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
              isMuted
                ? 'bg-red-900/60 text-red-200 border-red-500/40'
                : 'bg-forest-800 text-gold-light border-gold/40'
            }`}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-gold" />}
            <span>{isMuted ? 'Muted' : 'Sound On'}</span>
          </button>

          <button
            onClick={() => navigate('/admin')}
            className="px-3.5 py-2 rounded-xl bg-forest-800 hover:bg-forest-700 text-cream-200 text-xs font-semibold border border-forest-600 transition-colors"
          >
            Admin Dashboard
          </button>

          <button
            onClick={() => navigate('/')}
            className="px-3.5 py-2 rounded-xl bg-gold hover:bg-gold-light text-forest-950 text-xs font-bold transition-all shadow"
          >
            View Customer Menu
          </button>
        </div>
      </header>

      {/* Filter Tabs Bar */}
      <div className="bg-forest-900/80 px-6 py-3 border-b border-forest-800 flex items-center justify-between">
        <div className="flex items-center space-x-2 overflow-x-auto">
          {[
            { id: 'ACTIVE', label: 'Active Kitchen Orders' },
            { id: 'PREPARING', label: 'In Preparation' },
            { id: 'READY', label: 'Ready to Serve' },
            { id: 'COMPLETED', label: 'Served' },
            { id: 'CANCELLED', label: 'Cancelled / Rejected' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-gold text-forest-950 shadow-md'
                  : 'bg-forest-800/80 text-forest-200 hover:bg-forest-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="text-xs text-forest-300 font-mono">
          Live Orders: <span className="font-bold text-gold-light">{filteredOrders.length}</span>
        </div>
      </div>

      {/* Orders Grid */}
      <main className="flex-1 p-6 overflow-y-auto">
        {filteredOrders.length === 0 ? (
          <div className="h-72 flex flex-col items-center justify-center text-center text-forest-400">
            <UtensilsCrossed className="w-12 h-12 opacity-30 mb-3" />
            <h3 className="font-semibold text-base text-cream-100">No Orders in this View</h3>
            <p className="text-xs text-forest-300 mt-1">
              New customer orders from tables will appear here in real-time.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredOrders.map((order) => {
              const isPending = order.status === 'PENDING';
              const isAccepted = order.status === 'ACCEPTED';
              const isPreparing = order.status === 'PREPARING';
              const isReady = order.status === 'READY';
              const isCancelled = order.status === 'CANCELLED';

              return (
                <div
                  key={order.id}
                  className={`rounded-2xl p-4 flex flex-col justify-between border shadow-xl transition-all ${
                    isPending
                      ? 'bg-forest-900 border-amber-500/80 ring-2 ring-amber-500/30 animate-pulse-slow'
                      : isPreparing
                      ? 'bg-forest-900 border-orange-500/70'
                      : isReady
                      ? 'bg-forest-900 border-green-500/70'
                      : isCancelled
                      ? 'bg-red-950/40 border-red-800/60 opacity-75'
                      : 'bg-forest-900 border-forest-700'
                  }`}
                >
                  {/* Card Header */}
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-forest-800">
                      <div className="flex items-center space-x-2">
                        <span className="font-display font-bold text-lg text-gold-light">
                          {order.order_number}
                        </span>
                      </div>
                      <div className="px-3 py-1 rounded-full bg-gold/20 text-gold-light font-bold text-xs border border-gold/40">
                        Table {order.table_number}
                      </div>
                    </div>

                    {/* Meta Time & Status */}
                    <div className="py-2.5 flex items-center justify-between text-xs text-forest-300">
                      <span className="flex items-center gap-1 font-mono">
                        <Clock className="w-3.5 h-3.5 text-gold" />
                        {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span
                        className={`font-bold px-2 py-0.5 rounded text-[11px] uppercase tracking-wider ${
                          isPending
                            ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                            : isPreparing
                            ? 'bg-orange-500/20 text-orange-300 border border-orange-500/40'
                            : isReady
                            ? 'bg-green-500/20 text-green-300 border border-green-500/40'
                            : isCancelled
                            ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                            : 'bg-forest-700 text-forest-200'
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>

                    {/* Ordered Items Snapshot */}
                    <div className="py-3 border-t border-forest-800 space-y-2">
                      {order.items.map((it, idx) => (
                        <div key={idx} className="text-xs">
                          <div className="flex items-start justify-between font-semibold text-cream-100">
                            <span className="flex-1 pr-2">
                              <span className="text-gold font-bold mr-1.5">{it.quantity}x</span>
                              {getLocalizedText(it.name, 'en')}
                            </span>
                          </div>
                          {it.selected_customizations?.length > 0 && (
                            <p className="text-[11px] text-forest-300 ml-5">
                              {it.selected_customizations.map((c) => c.option_name).join(', ')}
                            </p>
                          )}
                          {it.cooking_instructions && (
                            <p className="text-[10px] text-amber-300 ml-5 italic">
                              "{it.cooking_instructions}"
                            </p>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Table-level cooking instructions */}
                    {order.cooking_instructions && (
                      <div className="p-2.5 rounded-xl bg-forest-950/80 border border-forest-700 text-xs text-amber-300">
                        <span className="font-bold text-[10px] uppercase tracking-wider block text-forest-300">
                          Special Request:
                        </span>
                        "{order.cooking_instructions}"
                      </div>
                    )}

                    {/* Cancellation reason */}
                    {order.cancellation_reason && (
                      <div className="p-2.5 rounded-xl bg-red-900/30 border border-red-800/40 text-xs text-red-300 mt-2">
                        <span className="font-bold text-[10px] uppercase block">Cancelled Reason:</span>
                        {order.cancellation_reason}
                      </div>
                    )}
                  </div>

                  {/* KDS Action Buttons */}
                  {!isCancelled && order.status !== 'REJECTED' && order.status !== 'SERVED' && (
                    <div className="pt-4 border-t border-forest-800 mt-4 space-y-2">
                      {isPending && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleUpdateStatus(order.id, 'ACCEPTED')}
                            className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-forest-950 font-bold text-xs shadow transition-all active:scale-95"
                          >
                            Accept Order
                          </button>
                          <button
                            onClick={() => setRejectingOrder(order)}
                            className="px-3 py-2.5 rounded-xl bg-red-900/60 hover:bg-red-800 text-red-200 text-xs font-semibold border border-red-700/60"
                          >
                            Reject
                          </button>
                        </div>
                      )}

                      {isAccepted && (
                        <button
                          onClick={() => handleUpdateStatus(order.id, 'PREPARING')}
                          className="w-full py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs shadow transition-all active:scale-95 flex items-center justify-center gap-1.5"
                        >
                          <ChefHat className="w-4 h-4" />
                          <span>Start Preparation</span>
                        </button>
                      )}

                      {isPreparing && (
                        <button
                          onClick={() => handleUpdateStatus(order.id, 'READY')}
                          className="w-full py-2.5 rounded-xl bg-green-600 hover:bg-green-500 text-white font-bold text-xs shadow transition-all active:scale-95 flex items-center justify-center gap-1.5"
                        >
                          <CheckCircle className="w-4 h-4" />
                          <span>Mark Food Ready</span>
                        </button>
                      )}

                      {isReady && (
                        <button
                          onClick={() => handleUpdateStatus(order.id, 'SERVED')}
                          className="w-full py-2.5 rounded-xl bg-forest-700 hover:bg-forest-600 text-cream-100 font-bold text-xs shadow transition-all active:scale-95 flex items-center justify-center gap-1.5"
                        >
                          <span>Mark Served at Table</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Reject Order Reason Modal */}
      {rejectingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-forest-900 rounded-3xl p-5 max-w-sm w-full border border-red-500/40 text-cream-100 space-y-4">
            <h3 className="font-bold text-base text-red-400">Reject Order {rejectingOrder.order_number}?</h3>
            <p className="text-xs text-forest-200">
              Please specify a reason so the customer can be notified directly.
            </p>
            <input
              type="text"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Ingredients finished, kitchen closing..."
              className="w-full p-3 rounded-xl bg-forest-950 border border-forest-700 text-xs text-cream-100 focus:outline-none focus:border-red-500"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setRejectingOrder(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-forest-300 hover:bg-forest-800"
              >
                Back
              </button>
              <button
                onClick={handleConfirmReject}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
