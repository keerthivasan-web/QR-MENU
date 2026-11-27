import React, { useState } from 'react';
import { Sparkles, Award, Plus, Calendar, Clock, Check } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { menuService } from '../../services/menuService';
import { formatCurrency, getLocalizedText } from '../../i18n/utils';
import type { DailySpecial, FestivalCampaign } from '../../types';

export const AdminSpecialsPage: React.FC = () => {
  const [dailySpecials, setDailySpecials] = useState<DailySpecial[]>(menuService.getDailySpecials());
  const [campaigns, setCampaigns] = useState<FestivalCampaign[]>(menuService.getFestivalCampaigns());
  const menuItems = menuService.getMenuItems();

  return (
    <AdminLayout title="Daily Specials & Festival Campaigns">
      <div className="space-y-8">
        {/* Section 1: Daily Specials */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display font-bold text-lg text-forest-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-gold" />
                <span>Today's Specials</span>
              </h3>
              <p className="text-xs text-charcoal/60 mt-0.5">
                Featured prominently on the customer home screen with limited portions countdown.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dailySpecials.map((ds) => {
              const item = menuItems.find((m) => m.id === ds.menu_item_id);
              if (!item) return null;

              return (
                <div
                  key={ds.id}
                  className="bg-white rounded-2xl p-5 border border-cream-400 shadow-sm flex items-start space-x-4"
                >
                  <img
                    src={item.image_url}
                    alt={item.name.en}
                    className="w-20 h-20 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 space-y-1 text-xs">
                    <span className="font-bold text-sm text-forest-900 block">{item.name.en}</span>
                    <p className="text-charcoal/60 text-[11px] line-clamp-1">{ds.banner_headline.en}</p>
                    <div className="flex items-center space-x-2 pt-1 font-semibold">
                      <span className="text-forest-900 text-sm">{formatCurrency(ds.special_price)}</span>
                      <span className="text-charcoal/40 line-through">{formatCurrency(item.price)}</span>
                    </div>
                    <div className="flex items-center space-x-3 text-[11px] text-charcoal/60 pt-1">
                      <span>Portions: <strong>{ds.remaining_quantity}/{ds.available_quantity}</strong></span>
                      <span>Hours: <strong>{ds.start_time} - {ds.end_time}</strong></span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Section 2: Festival & Seasonal Campaigns */}
        <div className="space-y-4 pt-4 border-t border-cream-400">
          <div>
            <h3 className="font-display font-bold text-lg text-forest-900 flex items-center gap-2">
              <Award className="w-5 h-5 text-gold" />
              <span>Festival &amp; Seasonal Campaigns</span>
            </h3>
            <p className="text-xs text-charcoal/60 mt-0.5">
              Scheduled seasonal promotions (Pongal, Diwali, Ramadan, Christmas) with automatic activation and expiration.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {campaigns.map((camp) => (
              <div
                key={camp.id}
                className="bg-white rounded-2xl overflow-hidden border border-cream-400 shadow-sm flex flex-col justify-between"
              >
                <div className="h-28 bg-cream-300 relative">
                  <img src={camp.banner_url} alt="Campaign" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                  <span className="absolute bottom-3 left-3 text-xs font-bold text-white bg-green-700 px-2.5 py-0.5 rounded-full">
                    {camp.discount_percentage}% OFF
                  </span>
                </div>

                <div className="p-4 space-y-2 text-xs">
                  <h4 className="font-bold text-sm text-forest-900">{camp.name.en}</h4>
                  <p className="text-charcoal/70 text-[11px] line-clamp-2">{camp.description.en}</p>
                  <div className="flex items-center space-x-1.5 text-charcoal/60 text-[10px] pt-1">
                    <Calendar className="w-3.5 h-3.5 text-gold" />
                    <span>
                      Active: {new Date(camp.start_date).toLocaleDateString()} – {new Date(camp.end_date).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};
