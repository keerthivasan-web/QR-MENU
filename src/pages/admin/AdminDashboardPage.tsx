import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  ShoppingBag,
  TrendingUp,
  Clock,
  XCircle,
  Users,
  CheckCircle,
  AlertTriangle,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { orderService } from '../../services/orderService';
import { mockRepo } from '../../db/supabase';
import { formatCurrency, getLocalizedText } from '../../i18n/utils';
import type { Order } from '../../types';

export const AdminDashboardPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>(orderService.getAllOrders());
  const tables = mockRepo.getTables();
  const menuItems = mockRepo.getMenuItems();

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

  // Compute analytics
  const totalRevenue = orders
    .filter((o) => o.status !== 'CANCELLED' && o.status !== 'REJECTED')
    .reduce((sum, o) => sum + o.total_amount, 0);

  const pendingOrders = orders.filter((o) => o.status === 'PENDING').length;
  const preparingOrders = orders.filter((o) => o.status === 'PREPARING').length;
  const completedOrders = orders.filter((o) => o.status === 'SERVED' || o.status === 'COMPLETED').length;
  const cancelledOrders = orders.filter((o) => o.status === 'CANCELLED').length;
  const avgOrderValue = orders.length > 0 ? Math.round(totalRevenue / orders.length) : 0;

  return (
    <AdminLayout title="Restaurant Overview & Analytics">
      <div className="space-y-6">
        {/* KPI Cards Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-cream-400 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-charcoal/60 uppercase">Today's Revenue</span>
              <h3 className="font-display font-bold text-2xl text-forest-900 mt-1">
                {formatCurrency(totalRevenue)}
              </h3>
              <span className="text-[11px] text-green-700 font-medium">● Confirmed orders</span>
            </div>
            <div className="p-3 rounded-2xl bg-forest-50 text-forest-800">
              <DollarSign className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-cream-400 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-charcoal/60 uppercase">Total Orders</span>
              <h3 className="font-display font-bold text-2xl text-forest-900 mt-1">
                {orders.length}
              </h3>
              <span className="text-[11px] text-forest-600 font-medium">{pendingOrders} pending kitchen</span>
            </div>
            <div className="p-3 rounded-2xl bg-amber-50 text-amber-700">
              <ShoppingBag className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-cream-400 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-charcoal/60 uppercase">Average Order</span>
              <h3 className="font-display font-bold text-2xl text-forest-900 mt-1">
                {formatCurrency(avgOrderValue)}
              </h3>
              <span className="text-[11px] text-forest-600 font-medium">Per table visit</span>
            </div>
            <div className="p-3 rounded-2xl bg-blue-50 text-blue-700">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-cream-400 shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-charcoal/60 uppercase">120s Cancellations</span>
              <h3 className="font-display font-bold text-2xl text-red-600 mt-1">
                {cancelledOrders}
              </h3>
              <span className="text-[11px] text-red-600/80 font-medium">Customer initiated</span>
            </div>
            <div className="p-3 rounded-2xl bg-red-50 text-red-700">
              <XCircle className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Status Distribution Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
            <span className="text-xs text-amber-800 font-semibold block">Pending</span>
            <span className="text-xl font-bold text-amber-900">{pendingOrders}</span>
          </div>
          <div className="p-4 rounded-xl bg-orange-50 border border-orange-200">
            <span className="text-xs text-orange-800 font-semibold block">In Preparation</span>
            <span className="text-xl font-bold text-orange-900">{preparingOrders}</span>
          </div>
          <div className="p-4 rounded-xl bg-green-50 border border-green-200">
            <span className="text-xs text-green-800 font-semibold block">Served / Done</span>
            <span className="text-xl font-bold text-green-900">{completedOrders}</span>
          </div>
          <div className="p-4 rounded-xl bg-forest-50 border border-forest-200">
            <span className="text-xs text-forest-800 font-semibold block">Active Tables</span>
            <span className="text-xl font-bold text-forest-900">{tables.length}</span>
          </div>
        </div>

        {/* Live Orders Stream & Best Sellers */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Live Orders (2 cols) */}
          <div className="lg:col-span-2 bg-white rounded-2xl p-5 border border-cream-400 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-forest-900">
                Live Table Orders
              </h3>
              <span className="text-xs text-charcoal/50">Auto-refreshing stream</span>
            </div>

            {orders.length === 0 ? (
              <div className="text-center py-10 text-charcoal/50 text-xs">
                No orders placed yet. Scan a table QR code or create a test order!
              </div>
            ) : (
              <div className="divide-y divide-cream-300">
                {orders.slice(0, 6).map((o) => (
                  <div key={o.id} className="py-3 flex items-center justify-between text-xs">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-forest-900">{o.order_number}</span>
                        <span className="px-2 py-0.5 rounded-full bg-cream-300 font-semibold text-forest-900">
                          Table {o.table_number}
                        </span>
                      </div>
                      <p className="text-charcoal/60 mt-0.5">
                        {o.items.length} item(s) • {new Date(o.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="font-bold text-forest-900 block">{formatCurrency(o.total_amount)}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                          o.status === 'PENDING'
                            ? 'bg-amber-100 text-amber-800'
                            : o.status === 'PREPARING'
                            ? 'bg-orange-100 text-orange-800'
                            : o.status === 'CANCELLED'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-green-100 text-green-800'
                        }`}
                      >
                        {o.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Popular Dishes Widget */}
          <div className="bg-white rounded-2xl p-5 border border-cream-400 shadow-sm space-y-4">
            <h3 className="font-display font-bold text-base text-forest-900">
              Heritage Highlights
            </h3>

            <div className="space-y-3">
              {menuItems.slice(0, 4).map((dish) => (
                <div key={dish.id} className="flex items-center space-x-3 text-xs">
                  <img
                    src={dish.image_url}
                    alt={dish.name.en}
                    className="w-12 h-12 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 truncate">
                    <h5 className="font-semibold text-forest-900 truncate">{dish.name.en}</h5>
                    <span className="text-[11px] text-charcoal/50">{formatCurrency(dish.price)}</span>
                  </div>
                  <span className="text-[11px] font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded-full">
                    Available
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};
