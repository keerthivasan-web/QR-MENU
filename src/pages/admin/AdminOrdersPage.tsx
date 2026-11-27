import React, { useState, useEffect } from 'react';
import { Search, CheckCircle, Clock, XCircle, CreditCard, Banknote } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { orderService } from '../../services/orderService';
import { paymentService } from '../../services/paymentService';
import { formatCurrency, getLocalizedText } from '../../i18n/utils';
import type { Order, OrderStatus } from '../../types';

export const AdminOrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>(orderService.getAllOrders());
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const unsubscribe = orderService.subscribeToLiveOrders(() => {
      setOrders([...orderService.getAllOrders()]);
    });
    const interval = setInterval(() => {
      setOrders([...orderService.getAllOrders()]);
    }, 2000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, []);

  const handleCollectCounterPayment = (orderId: string) => {
    paymentService.recordCounterPayment(orderId, 'staff-admin-01');
    setOrders([...orderService.getAllOrders()]);
  };

  const handleUpdateStatus = (orderId: string, status: OrderStatus) => {
    orderService.updateStatus(orderId, status, 'ADMIN');
    setOrders([...orderService.getAllOrders()]);
  };

  const filtered = orders.filter((o) => {
    const matchesStatus = filterStatus === 'ALL' || o.status === filterStatus;
    const matchesSearch =
      o.order_number.toLowerCase().includes(search.toLowerCase()) ||
      o.table_number.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <AdminLayout title="Live Orders Management">
      <div className="space-y-5">
        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-cream-400 shadow-sm">
          <div className="flex items-center space-x-2 overflow-x-auto">
            {['ALL', 'PENDING', 'ACCEPTED', 'PREPARING', 'READY', 'SERVED', 'CANCELLED'].map((st) => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  filterStatus === st
                    ? 'bg-forest-800 text-cream-100 shadow'
                    : 'bg-cream-100 text-charcoal/70 hover:bg-cream-300'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal/40" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by order or table..."
              className="pl-9 pr-4 py-2 rounded-xl border border-cream-400 bg-white text-xs text-charcoal focus:outline-none focus:border-forest-800"
            />
          </div>
        </div>

        {/* Orders Table */}
        <div className="bg-white rounded-2xl border border-cream-400 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-cream-100 border-b border-cream-400 text-charcoal/70 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="p-3.5">Order</th>
                  <th className="p-3.5">Table</th>
                  <th className="p-3.5">Items</th>
                  <th className="p-3.5">Total</th>
                  <th className="p-3.5">Payment</th>
                  <th className="p-3.5">Order Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-300">
                {filtered.map((o) => (
                  <tr key={o.id} className="hover:bg-cream-50 transition-colors">
                    <td className="p-3.5 font-bold text-forest-900">
                      {o.order_number}
                      <span className="block text-[10px] text-charcoal/50 font-normal">
                        {new Date(o.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded-full bg-cream-300 font-bold text-forest-900">
                        Table {o.table_number}
                      </span>
                    </td>
                    <td className="p-3.5 max-w-xs truncate">
                      {o.items.map((it) => `${it.quantity}x ${it.name.en}`).join(', ')}
                    </td>
                    <td className="p-3.5 font-bold text-forest-900 font-display">
                      {formatCurrency(o.total_amount)}
                    </td>
                    <td className="p-3.5">
                      <div className="flex items-center space-x-1.5">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            o.payment_status === 'PAID'
                              ? 'bg-green-100 text-green-800'
                              : o.payment_status === 'REFUNDED'
                              ? 'bg-purple-100 text-purple-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {o.payment_status}
                        </span>
                        {o.payment_method === 'PAY_AT_COUNTER' && o.payment_status === 'PENDING' && (
                          <button
                            onClick={() => handleCollectCounterPayment(o.id)}
                            className="px-2 py-0.5 rounded bg-forest-800 text-cream-100 text-[10px] font-semibold hover:bg-forest-700"
                          >
                            Mark Paid
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          o.status === 'PENDING'
                            ? 'bg-amber-100 text-amber-800'
                            : o.status === 'PREPARING'
                            ? 'bg-orange-100 text-orange-800'
                            : o.status === 'READY'
                            ? 'bg-blue-100 text-blue-800'
                            : o.status === 'CANCELLED'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-green-100 text-green-800'
                        }`}
                      >
                        {o.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-right space-x-1">
                      {o.status === 'READY' && (
                        <button
                          onClick={() => handleUpdateStatus(o.id, 'SERVED')}
                          className="px-2.5 py-1 rounded bg-green-700 text-white font-bold text-[10px]"
                        >
                          Served
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};
