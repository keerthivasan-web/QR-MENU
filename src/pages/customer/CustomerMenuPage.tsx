import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Search,
  Flame,
  Leaf,
  Utensils,
  QrCode,
  ShoppingBag,
  ArrowRight,
  Sparkles,
  Receipt,
  Bell,
  Smartphone,
  Monitor,
  CheckCircle2,
  X,
  UtensilsCrossed,
} from 'lucide-react';
import confetti from 'canvas-confetti';

import type { MenuItem, CartItem, Order, RestaurantTable } from '../../types';
import { Header } from '../../components/common/Header';
import { DishCard } from '../../components/customer/DishCard';
import { CustomizationModal } from '../../components/customer/CustomizationModal';
import { CartDrawer } from '../../components/customer/CartDrawer';
import { CheckoutModal } from '../../components/customer/CheckoutModal';
import { PromosHeroBar } from '../../components/customer/PromosHeroBar';
import { OfflineIndicator } from '../../components/customer/OfflineIndicator';

import { menuService } from '../../services/menuService';
import { cartService } from '../../services/cartService';
import { qrService } from '../../services/qrService';
import { orderService } from '../../services/orderService';
import { authService } from '../../services/authService';
import { mockRepo } from '../../db/supabase';
import { getLocalizedText, formatCurrency } from '../../i18n/utils';

export const CustomerMenuPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language as any;
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { slug } = useParams<{ slug?: string }>();

  // Resolve table from query param or fallback to Table 1 for demo
  const tableTokenParam = searchParams.get('tableToken') || searchParams.get('table') || 'SRK-T01-7X9P2';
  
  const [activeTable, setActiveTable] = useState<RestaurantTable | null>(null);
  const [restaurant, setRestaurant] = useState(mockRepo.getRestaurant());
  const [categories, setCategories] = useState(menuService.getCategories());
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [dietaryFilter, setDietaryFilter] = useState<'ALL' | 'VEG' | 'NON_VEG' | 'SPICY'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Cart & Modals State
  const [cartItems, setCartItems] = useState<CartItem[]>(cartService.getItems());
  const [billSummary, setBillSummary] = useState(cartService.getBillSummary());
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);

  // Specials & Orders State
  const dailySpecials = menuService.getDailySpecials();
  const festivalCampaigns = menuService.getFestivalCampaigns();
  const [sessionOrders, setSessionOrders] = useState<Order[]>([]);

  // Mobile device simulation mode & Waiter Call State
  const [isMobileFrameView, setIsMobileFrameView] = useState(false);
  const [waiterCalled, setWaiterCalled] = useState(false);
  const menuTopRef = useRef<HTMLDivElement>(null);
  const specialsRef = useRef<HTMLDivElement>(null);

  // 1. Resolve QR Code and establish guest table session
  useEffect(() => {
    let resolved = qrService.resolveQRToken(tableTokenParam);
    if (!resolved) {
      const tables = mockRepo.getTables();
      const fallbackTable = tables.find((t) => t.table_number === tableTokenParam) || tables[0];
      resolved = { restaurant: mockRepo.getRestaurant(), table: fallbackTable };
    }

    if (resolved) {
      setActiveTable(resolved.table);
      setRestaurant(resolved.restaurant);

      const session = authService.getOrCreateCustomerSession(
        resolved.restaurant.id,
        resolved.table.branch_id,
        resolved.table.id,
        resolved.table.table_number,
        i18n.language as any
      );

      // Load session orders
      setSessionOrders(orderService.getSessionOrders(session.id));
    }
  }, [tableTokenParam, i18n.language]);

  // 2. Subscribe to Cart changes
  useEffect(() => {
    return cartService.subscribe((updatedItems) => {
      setCartItems(updatedItems);
      setBillSummary(cartService.getBillSummary());
    });
  }, []);

  // 3. Listen to live orders for this table session
  useEffect(() => {
    const session = authService.getCurrentSession();
    if (!session) return;

    const unsubscribe = orderService.subscribeToLiveOrders(() => {
      setSessionOrders(orderService.getSessionOrders(session.id));
    });

    return () => unsubscribe();
  }, []);

  // 4. Filtered Menu Items
  const displayedItems = menuService
    .searchDishes(searchQuery, dietaryFilter === 'ALL' ? undefined : dietaryFilter)
    .filter((item) => (selectedCategory === 'all' ? true : item.category_id === selectedCategory));

  // Find daily special item details
  const dailySpecialItem = dailySpecials.length > 0 ? menuService.getMenuItemById(dailySpecials[0].menu_item_id) : undefined;

  // Add Item to cart handler
  const handleAddToCart = (item: MenuItem) => {
    if (item.customizations && item.customizations.length > 0) {
      setCustomizingItem(item);
    } else {
      cartService.addItem(item, 1);
    }
  };

  // Place Order Action
  const handleConfirmOrder = async (method: any) => {
    if (!activeTable) return;

    const newOrder = await orderService.createOrder({
      tableId: activeTable.id,
      tableNumber: activeTable.table_number,
      items: cartItems,
      paymentMethod: method,
    });

    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#C5A46D', '#173D32', '#87966B'],
    });

    // Update session orders
    const session = authService.getCurrentSession();
    if (session) {
      setSessionOrders(orderService.getSessionOrders(session.id));
    }

    // Navigate to live tracking
    navigate(`/orders/${newOrder.id}`);
  };

  // Call Staff trigger
  const handleCallStaff = () => {
    setWaiterCalled(true);
    setTimeout(() => {
      setWaiterCalled(false);
    }, 4000);
  };

  // Container styling depending on Mobile Frame Preview
  const containerClass = isMobileFrameView
    ? 'w-full max-w-[420px] mx-auto min-h-[880px] bg-cream-200 shadow-2xl rounded-[40px] border-[10px] border-charcoal/90 overflow-hidden relative'
    : 'min-h-screen bg-cream-200 text-charcoal pb-32';

  return (
    <div className={`min-h-screen bg-cream-300/60 ${isMobileFrameView ? 'py-8 px-2 flex flex-col items-center justify-center' : ''}`}>
      {/* Desktop Helper Toggle: Switch between Mobile Device Frame and Responsive Mode */}
      <div className="hidden lg:flex items-center justify-between max-w-4xl mx-auto px-4 py-2 text-xs text-charcoal/70">
        <div className="flex items-center space-x-2">
          <span className="font-semibold text-forest-900">QR DINE Mobile-First Engine:</span>
          <span>Adaptive viewport configured for touch & handheld devices</span>
        </div>
        <button
          onClick={() => setIsMobileFrameView(!isMobileFrameView)}
          className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest-800 text-cream-100 hover:bg-forest-700 font-semibold shadow-sm transition-all"
        >
          {isMobileFrameView ? (
            <>
              <Monitor className="w-3.5 h-3.5" />
              <span>Switch to Full Responsive View</span>
            </>
          ) : (
            <>
              <Smartphone className="w-3.5 h-3.5" />
              <span>Simulate Mobile Phone Frame</span>
            </>
          )}
        </button>
      </div>

      <div className={containerClass}>
        <div ref={menuTopRef} />

        {/* Top Header */}
        <Header
          restaurantName={restaurant.name}
          tableNumber={activeTable?.table_number}
          cartCount={billSummary.itemCount}
          onOpenCart={() => setIsCartOpen(true)}
          ordersCount={sessionOrders.length}
          onOpenOrders={() => {
            if (sessionOrders.length > 0) {
              navigate(`/orders/${sessionOrders[0].id}`);
            }
          }}
        />

        {/* Waiter Alert Notification Toast */}
        {waiterCalled && (
          <div className="fixed top-20 inset-x-4 z-50 max-w-md mx-auto bg-forest-900 text-cream-100 p-4 rounded-2xl shadow-2xl border border-gold flex items-center justify-between animate-slide-up">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-full bg-gold text-forest-900 flex items-center justify-center font-bold">
                <Bell className="w-5 h-5 animate-bounce" />
              </div>
              <div>
                <h4 className="font-bold text-xs text-gold">Staff Alerted</h4>
                <p className="text-[11px] text-cream-200">
                  A team member has been notified for Table {activeTable?.table_number || 'T01'}!
                </p>
              </div>
            </div>
            <button onClick={() => setWaiterCalled(false)} className="text-cream-400 hover:text-white p-1">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <main className="max-w-4xl mx-auto px-3.5 sm:px-4 pt-2 space-y-3">
          {/* Compact Offers & Specials Hero (Replaces bulky stacked billboards) */}
          <div ref={specialsRef}>
            <PromosHeroBar
              festivalCampaign={festivalCampaigns.length > 0 ? festivalCampaigns[0] : undefined}
              dailySpecial={dailySpecials.length > 0 ? dailySpecials[0] : undefined}
              dailySpecialItem={dailySpecialItem}
              onAddToCart={handleAddToCart}
            />
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-forest-700/60" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('nav.search_placeholder')}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-cream-100 border border-cream-400/80 text-xs sm:text-sm text-forest-900 placeholder:text-charcoal/40 focus:outline-none focus:ring-2 focus:ring-forest-800 transition-all shadow-sm"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal/40 hover:text-charcoal"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Dietary Filter Pills */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-1 no-scrollbar">
            <button
              onClick={() => setDietaryFilter('ALL')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                dietaryFilter === 'ALL'
                  ? 'bg-forest-800 text-cream-100 shadow'
                  : 'bg-cream-100 text-charcoal/70 hover:bg-cream-300 border border-cream-400'
              }`}
            >
              {t('nav.all')}
            </button>
            <button
              onClick={() => setDietaryFilter('VEG')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap flex items-center gap-1 transition-all ${
                dietaryFilter === 'VEG'
                  ? 'bg-green-700 text-white shadow'
                  : 'bg-cream-100 text-green-800 hover:bg-green-50 border border-green-300'
              }`}
            >
              <Leaf className="w-3 h-3 text-green-500 fill-green-500" />
              {t('nav.veg')}
            </button>
            <button
              onClick={() => setDietaryFilter('NON_VEG')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap flex items-center gap-1 transition-all ${
                dietaryFilter === 'NON_VEG'
                  ? 'bg-red-700 text-white shadow'
                  : 'bg-cream-100 text-red-800 hover:bg-red-50 border border-red-300'
              }`}
            >
              <Utensils className="w-3 h-3" />
              {t('nav.non_veg')}
            </button>
            <button
              onClick={() => setDietaryFilter('SPICY')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap flex items-center gap-1 transition-all ${
                dietaryFilter === 'SPICY'
                  ? 'bg-orange-600 text-white shadow'
                  : 'bg-cream-100 text-orange-800 hover:bg-orange-50 border border-orange-300'
              }`}
            >
              <Flame className="w-3 h-3 text-orange-500 fill-orange-500" />
              {t('nav.spicy')}
            </button>
          </div>

          {/* Sticky Category Horizontal Navigation */}
          <div className="sticky top-[47px] sm:top-[52px] z-20 bg-cream-200/95 backdrop-blur-md pt-1 pb-2 border-b border-cream-400/80 -mx-3.5 px-3.5 sm:-mx-4 sm:px-4">
            <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-3.5 py-1.5 font-bold text-xs whitespace-nowrap rounded-xl transition-all ${
                  selectedCategory === 'all'
                    ? 'bg-forest-900 text-gold shadow-sm'
                    : 'bg-cream-100 text-charcoal/60 hover:text-forest-800 border border-cream-400/80'
                }`}
              >
                {t('nav.all')} ({menuService.getMenuItems().length})
              </button>
              {categories.map((cat) => {
                const count = menuService.getMenuItems().filter((m) => m.category_id === cat.id).length;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3.5 py-1.5 font-bold text-xs whitespace-nowrap rounded-xl transition-all ${
                      selectedCategory === cat.id
                        ? 'bg-forest-900 text-gold shadow-sm'
                        : 'bg-cream-100 text-charcoal/60 hover:text-forest-800 border border-cream-400/80'
                    }`}
                  >
                    {getLocalizedText(cat.name, currentLang)} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dishes List / Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
            {displayedItems.length === 0 ? (
              <div className="col-span-full py-12 text-center text-charcoal/60">
                <p className="text-sm font-semibold">No dishes matched your filter or search.</p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setDietaryFilter('ALL');
                    setSelectedCategory('all');
                  }}
                  className="mt-3 px-4 py-1.5 bg-forest-800 text-cream-100 text-xs font-bold rounded-xl"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              displayedItems.map((item) => {
                const inCart = cartItems.find((c) => c.menu_item_id === item.id)?.quantity || 0;
                return (
                  <DishCard
                    key={item.id}
                    item={item}
                    cartQuantity={inCart}
                    onAddToCart={handleAddToCart}
                  />
                );
              })
            )}
          </div>

          {/* Footer with Staff / Admin Access */}
          <footer className="pt-8 pb-4 text-center text-xs text-charcoal/50 border-t border-cream-400/60 mt-8 space-y-1">
            <p className="font-semibold text-forest-900">SRK Royal Dining</p>
            <p className="text-[10px]">Flagship Residency • Anna Nagar, Chennai</p>
            <button
              onClick={() => navigate('/login')}
              className="inline-flex items-center gap-1 mt-2 px-3 py-1 rounded-full bg-cream-100 hover:bg-cream-300 border border-cream-400 text-[11px] font-semibold text-forest-800 transition-colors shadow-xs"
            >
              <span>Staff & Admin Portal →</span>
            </button>
          </footer>
        </main>

        {/* Floating Bottom Cart Bar (Positioned directly above mobile bottom nav) */}
        {billSummary.itemCount > 0 && (
          <div className="fixed bottom-16 inset-x-0 z-30 p-3 bg-gradient-to-t from-cream-200 via-cream-200/90 to-transparent pointer-events-none">
            <div className="max-w-md mx-auto pointer-events-auto">
              <button
                onClick={() => setIsCartOpen(true)}
                className="w-full py-3 px-4 rounded-2xl bg-forest-800 hover:bg-forest-700 text-cream-100 flex items-center justify-between shadow-2xl transition-all transform active:scale-95 border border-gold/40 animate-slide-up"
              >
                <div className="flex items-center space-x-2.5">
                  <div className="w-7 h-7 rounded-full bg-gold text-forest-900 font-bold text-xs flex items-center justify-center shadow">
                    {billSummary.itemCount}
                  </div>
                  <div className="text-left">
                    <span className="text-[10px] text-gold-light uppercase tracking-wider block font-semibold leading-tight">
                      {t('cart.title')}
                    </span>
                    <span className="font-bold text-sm text-cream-50 font-display">
                      {formatCurrency(billSummary.finalTotal)}
                    </span>
                  </div>
                </div>
                <div className="flex items-center space-x-1.5 text-xs font-bold text-gold-light">
                  <span>View Tray</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </button>
            </div>
          </div>
        )}

        {/* Native Mobile Bottom Navigation Bar */}
        <nav className="fixed bottom-0 inset-x-0 z-40 bg-cream-100/95 backdrop-blur-md border-t border-cream-400/80 shadow-lg px-4 py-2">
          <div className="max-w-md mx-auto flex items-center justify-around">
            {/* Menu Tab */}
            <button
              onClick={() => {
                setSelectedCategory('all');
                menuTopRef.current?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="flex flex-col items-center py-1 text-forest-900 font-bold text-[10px] transition-colors"
            >
              <UtensilsCrossed className="w-4 h-4 mb-0.5 text-forest-800" />
              <span>Menu</span>
            </button>

            {/* Specials Tab */}
            <button
              onClick={() => {
                specialsRef.current?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="flex flex-col items-center py-1 text-charcoal/60 hover:text-forest-900 font-medium text-[10px] transition-colors"
            >
              <Sparkles className="w-4 h-4 mb-0.5 text-gold-dark" />
              <span>Specials</span>
            </button>

            {/* Orders Tab */}
            <button
              onClick={() => {
                if (sessionOrders.length > 0) {
                  navigate(`/orders/${sessionOrders[0].id}`);
                } else {
                  navigate(`/login`);
                }
              }}
              className="flex flex-col items-center py-1 text-charcoal/60 hover:text-forest-900 font-medium text-[10px] transition-colors relative"
            >
              <Receipt className="w-4 h-4 mb-0.5" />
              <span>Orders</span>
              {sessionOrders.length > 0 && (
                <span className="absolute top-0 right-1 w-4 h-4 rounded-full bg-red-600 text-white font-bold text-[9px] flex items-center justify-center border border-white">
                  {sessionOrders.length}
                </span>
              )}
            </button>

            {/* Call Staff Button */}
            <button
              onClick={handleCallStaff}
              className="flex flex-col items-center py-1 text-charcoal/60 hover:text-forest-900 font-medium text-[10px] transition-colors"
            >
              <Bell className="w-4 h-4 mb-0.5 text-gold-dark" />
              <span>Call Staff</span>
            </button>
          </div>
        </nav>

        {/* Customization Modal */}
        <CustomizationModal
          item={customizingItem}
          isOpen={Boolean(customizingItem)}
          onClose={() => setCustomizingItem(null)}
          onConfirm={(item, options, instructions) => {
            cartService.addItem(item, 1, options, instructions);
          }}
        />

        {/* Cart Drawer */}
        <CartDrawer
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          items={cartItems}
          bill={billSummary}
          onProceedToCheckout={() => setIsCheckoutOpen(true)}
        />

        {/* Checkout Modal */}
        <CheckoutModal
          isOpen={isCheckoutOpen}
          onClose={() => setIsCheckoutOpen(false)}
          tableNumber={activeTable?.table_number || 'T01'}
          bill={billSummary}
          onConfirmOrder={handleConfirmOrder}
        />

        {/* Offline Status Float */}
        <OfflineIndicator />
      </div>
    </div>
  );
};
