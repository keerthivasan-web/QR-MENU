import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Customer Pages
import { CustomerMenuPage } from './pages/customer/CustomerMenuPage';
import { OrderTrackingPage } from './pages/customer/OrderTrackingPage';

// Kitchen Pages
import { KitchenDisplayPage } from './pages/kitchen/KitchenDisplayPage';

// Admin Pages
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminMenuPage } from './pages/admin/AdminMenuPage';
import { AdminSpecialsPage } from './pages/admin/AdminSpecialsPage';
import { AdminTablesPage } from './pages/admin/AdminTablesPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Customer Experience Routes */}
        <Route path="/" element={<CustomerMenuPage />} />
        <Route path="/r/:slug/menu" element={<CustomerMenuPage />} />
        <Route path="/orders/:orderId" element={<OrderTrackingPage />} />

        {/* Kitchen Display System */}
        <Route path="/kitchen" element={<KitchenDisplayPage />} />

        {/* Staff & Admin Routes */}
        <Route path="/login" element={<AdminLoginPage />} />
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="/admin/menu" element={<AdminMenuPage />} />
        <Route path="/admin/specials" element={<AdminSpecialsPage />} />
        <Route path="/admin/tables" element={<AdminTablesPage />} />
        <Route path="/admin/orders" element={<AdminOrdersPage />} />
        <Route path="/admin/settings" element={<AdminSettingsPage />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
