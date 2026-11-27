import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Utensils, ChefHat, Banknote, ShieldCheck } from 'lucide-react';
import { authService } from '../../services/authService';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@srkroyaldining.com');
  const [password, setPassword] = useState('password123');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    authService.loginStaff(email);
    if (email.includes('chef')) {
      navigate('/kitchen');
    } else {
      navigate('/admin');
    }
  };

  const handleQuickRole = (roleEmail: string) => {
    setEmail(roleEmail);
    authService.loginStaff(roleEmail);
    if (roleEmail.includes('chef')) {
      navigate('/kitchen');
    } else {
      navigate('/admin');
    }
  };

  return (
    <div className="min-h-screen bg-cream-200 text-charcoal flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 border border-cream-400 shadow-2xl space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 mx-auto rounded-full bg-forest-900 border border-gold flex items-center justify-center text-gold shadow-md">
            <Utensils className="w-7 h-7" />
          </div>
          <h1 className="font-display font-bold text-2xl text-forest-900">
            QR DINE PORTAL
          </h1>
          <p className="text-xs text-charcoal/60">
            Sign in to access restaurant administrative controls and kitchen display.
          </p>
        </div>

        {/* 1-Click Role Login Presets */}
        <div className="space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-charcoal/50 block text-center">
            Instant Test Login Presets
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleQuickRole('admin@srkroyaldining.com')}
              className="p-3 rounded-2xl bg-forest-50 hover:bg-forest-100 text-forest-900 border border-forest-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
            >
              <ShieldCheck className="w-4 h-4 text-gold" />
              <span>Admin Owner</span>
            </button>
            <button
              onClick={() => handleQuickRole('chef@srkroyaldining.com')}
              className="p-3 rounded-2xl bg-forest-50 hover:bg-forest-100 text-forest-900 border border-forest-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
            >
              <ChefHat className="w-4 h-4 text-orange-600" />
              <span>Kitchen Chef</span>
            </button>
          </div>
        </div>

        {/* Standard Login Form */}
        <form onSubmit={handleLogin} className="space-y-4 text-xs pt-2 border-t border-cream-300">
          <div>
            <label className="block font-semibold mb-1 text-charcoal">Staff Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 rounded-xl border border-cream-400 focus:outline-none focus:border-forest-800"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1 text-charcoal">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 rounded-xl border border-cream-400 focus:outline-none focus:border-forest-800"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-forest-800 hover:bg-forest-700 text-cream-100 font-bold text-sm shadow-md transition-all active:scale-95"
          >
            Sign In to Dashboard
          </button>
        </form>

        <div className="text-center pt-2">
          <a
            href="/"
            className="text-xs text-forest-800 font-semibold hover:underline"
          >
            ← Return to Customer Menu
          </a>
        </div>
      </div>
    </div>
  );
};
