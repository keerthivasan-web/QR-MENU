import React, { useState } from 'react';
import { Settings, Save, ShieldCheck, Volume2 } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { mockRepo } from '../../db/supabase';

export const AdminSettingsPage: React.FC = () => {
  const currentSettings = mockRepo.getSettings();
  const [tax, setTax] = useState(String(currentSettings.tax_percentage));
  const [cancellationWindow, setCancellationWindow] = useState(
    String(currentSettings.cancellation_window_seconds)
  );
  const [allowCounter, setAllowCounter] = useState(currentSettings.allow_counter_payment);
  const [allowOnline, setAllowOnline] = useState(currentSettings.allow_online_payment);
  const [sound, setSound] = useState(currentSettings.sound_notifications);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    mockRepo.updateSettings({
      tax_percentage: parseFloat(tax) || 5.0,
      cancellation_window_seconds: parseInt(cancellationWindow) || 120,
      allow_counter_payment: allowCounter,
      allow_online_payment: allowOnline,
      sound_notifications: sound,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <AdminLayout title="Restaurant Settings">
      <div className="max-w-2xl bg-white rounded-3xl p-6 border border-cream-400 shadow-sm space-y-6">
        <div>
          <h3 className="font-bold text-base text-forest-900">Ordering &amp; Cancellation Policies</h3>
          <p className="text-xs text-charcoal/60 mt-0.5">
            Configure default taxes, checkout rules, and the two-minute order cancellation engine.
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold mb-1 text-charcoal">GST / Tax Percentage (%)</label>
              <input
                type="number"
                step="0.1"
                value={tax}
                onChange={(e) => setTax(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-cream-400 text-charcoal focus:outline-none focus:border-forest-800"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1 text-charcoal">
                Cancellation Window (Seconds)
              </label>
              <input
                type="number"
                value={cancellationWindow}
                onChange={(e) => setCancellationWindow(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-cream-400 text-charcoal focus:outline-none focus:border-forest-800"
              />
              <span className="text-[10px] text-charcoal/50 mt-1 block">Default: 120 seconds (2 mins)</span>
            </div>
          </div>

          <div className="pt-3 border-t border-cream-300 space-y-3">
            <h4 className="font-bold text-xs uppercase tracking-wider text-charcoal/70">
              Payment Acceptance Methods
            </h4>
            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                id="counterPay"
                checked={allowCounter}
                onChange={(e) => setAllowCounter(e.target.checked)}
                className="w-4 h-4 rounded text-forest-800"
              />
              <label htmlFor="counterPay" className="text-xs font-medium cursor-pointer">
                Allow Pay at Counter (Cash / UPI at desk after dining)
              </label>
            </div>
            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                id="onlinePay"
                checked={allowOnline}
                onChange={(e) => setAllowOnline(e.target.checked)}
                className="w-4 h-4 rounded text-forest-800"
              />
              <label htmlFor="onlinePay" className="text-xs font-medium cursor-pointer">
                Allow Online UPI / Card Checkout
              </label>
            </div>
          </div>

          <div className="pt-3 border-t border-cream-300 space-y-2">
            <h4 className="font-bold text-xs uppercase tracking-wider text-charcoal/70">
              Kitchen Display Alerts
            </h4>
            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                id="soundAlert"
                checked={sound}
                onChange={(e) => setSound(e.target.checked)}
                className="w-4 h-4 rounded text-forest-800"
              />
              <label htmlFor="soundAlert" className="text-xs font-medium cursor-pointer flex items-center gap-1.5">
                <Volume2 className="w-4 h-4 text-gold" />
                <span>Play audible chime alert when a new table order arrives</span>
              </label>
            </div>
          </div>

          {savedNotice && (
            <div className="p-3 rounded-xl bg-green-100 text-green-800 font-semibold text-xs animate-fade-in">
              Settings saved successfully!
            </div>
          )}

          <div className="pt-4 border-t border-cream-300 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-700 text-cream-100 font-bold text-xs shadow flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>Save Configuration</span>
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
};
