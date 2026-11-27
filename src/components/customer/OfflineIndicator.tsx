import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { WifiOff, Wifi, RefreshCw } from 'lucide-react';
import { db } from '../../db/dexie';

export const OfflineIndicator: React.FC = () => {
  const { t } = useTranslation();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Check Dexie for pending offline orders
    const checkPending = async () => {
      try {
        const count = await db.offlineOrdersQueue.where('is_offline_sync').equals(1).count();
        setPendingOrdersCount(count);
      } catch {}
    };

    checkPending();
    const interval = setInterval(checkPending, 5000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(interval);
    };
  }, []);

  if (isOnline && pendingOrdersCount === 0) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:w-80 z-50 animate-slide-up">
      <div
        className={`p-3 rounded-2xl shadow-xl flex items-center space-x-3 text-xs font-medium border ${
          !isOnline
            ? 'bg-charcoal text-cream-100 border-gold/40'
            : 'bg-forest-800 text-cream-100 border-forest-600'
        }`}
      >
        <div
          className={`p-2 rounded-xl shrink-0 ${
            !isOnline ? 'bg-amber-500/20 text-amber-400' : 'bg-green-500/20 text-green-400'
          }`}
        >
          {!isOnline ? <WifiOff className="w-4 h-4" /> : <RefreshCw className="w-4 h-4 animate-spin" />}
        </div>

        <div className="flex-1">
          <span className="font-bold block">
            {!isOnline ? t('offline.badge_offline') : t('offline.badge_syncing')}
          </span>
          <span className="text-[11px] text-cream-300 leading-tight block">
            {!isOnline
              ? t('offline.cached_menu_notice')
              : `${pendingOrdersCount} queued order(s) synchronizing with kitchen...`}
          </span>
        </div>
      </div>
    </div>
  );
};
