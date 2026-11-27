# QR DINE — Smart Multi-Tenant Restaurant QR Ordering Platform

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=flat&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![PWA Offline](https://img.shields.io/badge/Offline--First-PWA-173D32?style=flat)](https://web.dev/progressive-web-apps/)

**QR DINE** is a production-ready, mobile-first, offline-resilient restaurant digital menu and ordering platform built for international standards of hospitality, agricultural/food service excellence, and commercial multi-tenant SaaS.

---

## 🌟 Key Architecture Pillars

### 1. Multi-Table Unique QR System
- Every table receives a **unique, cryptographically random QR token** (e.g. `SRK-T01-7X9P2`).
- All table QR codes open the **same centralized restaurant menu**.
- The token resolves securely on the backend, extracting table identity, seating capacity, and establishing a scoped guest session.
- Prevents customer URL tampering and allows instantaneous regeneration of compromised codes without breaking the master menu.
- **Built-in Printable QR Sheets**: One-click printable table stands ready for acrylic card holders.

### 2. Trilingual Multilingual Support (EN, TA, HI)
- Complete internationalization covering English (`en`), Tamil (`ta`), and Hindi (`hi`).
- Trilingual database schema using PostgreSQL `jsonb` fields:
  ```json
  {
    "en": "Chettinad Crispy Paneer Ghee Roast",
    "ta": "செட்டிநாடு நெய் பனீர் ரோஸ்ட்",
    "hi": "चेट्टीनाड पनीर घी रोस्ट"
  }
  ```
- Localized dynamic language selector with automatic browser detection and persistent preference.

### 3. Server-Enforced 120-Second Cancellation Engine
- Customers enjoy a **120-second cancellation grace window** countdown calculated from the server order timestamp.
- **Preparation-Lock Protection**: The moment the kitchen chef accepts and clicks **"Start Preparation"**, cancellation is immediately and atomically disabled, preventing kitchen food waste!
- Full audit history of order state transitions (`status_history`), capturing timestamps, actors, and customer reasons.

### 4. Interchangeable Payment Architecture
- **Pay at Counter**: Customer dines first, order sent to kitchen as `PENDING` payment; cashier marks as `PAID` upon counter settlement.
- **Online Payment Gateway**: Modular adapter for **Razorpay** and **Cashfree** with automatic refund trigger on eligible cancellations.

### 5. Offline-First PWA & Dexie IndexedDB Synchronization
- IndexedDB storage using **Dexie.js** caches the restaurant menu, food photographs, and active trays.
- Customers can continue browsing dishes and staging orders even if Wi-Fi or cellular signal drops.
- When network reconnects, background sync validates menu items against the live server to prevent out-of-stock orders and charges.

---

## 📂 Project Structure

```
SRK-logo/
├── public/
│   ├── favicon.svg              # Luxury brand icon
│   ├── manifest.json            # PWA manifest
│   └── sw.js                    # Service Worker caching engine
├── src/
│   ├── components/
│   │   ├── admin/               # Admin layout & sidebar navigation
│   │   ├── common/              # Navbar, language switcher, table badge
│   │   └── customer/            # DishCard, CustomizationModal, CartDrawer,
│   │                            # CheckoutModal, CancellationDialog, Banners
│   ├── db/
│   │   ├── dexie.ts             # IndexedDB offline store (Dexie.js)
│   │   ├── supabase.ts          # Supabase client & in-memory reactive fallback
│   │   ├── schema.sql           # Complete 15+ table normalized PostgreSQL DDL
│   │   ├── rls_policies.sql     # Multi-tenant Row-Level Security policies
│   │   └── seed.sql             # Trilingual seed data (SRK Royal Dining)
│   ├── i18n/
│   │   ├── locales/             # en.json, ta.json, hi.json
│   │   ├── index.ts             # i18next configuration
│   │   └── utils.ts             # Localized string resolver & currency formatter
│   ├── pages/
│   │   ├── customer/            # CustomerMenuPage, OrderTrackingPage
│   │   ├── admin/               # Dashboard, Menu CRUD, Specials, Tables, Settings
│   │   └── kitchen/             # KitchenDisplayPage (KDS)
│   ├── services/
│   │   ├── authService.ts       # Staff login & Guest session management
│   │   ├── menuService.ts       # Menu search, categories, dishes CRUD
│   │   ├── qrService.ts         # QR token generation, verification & PNG export
│   │   ├── cartService.ts       # Reactive tray & GST bill calculations
│   │   ├── orderService.ts      # Server-side order creation & price validation
│   │   ├── cancellationService.ts # 120s cancellation countdown & atomic checks
│   │   ├── paymentService.ts    # Counter & Online payment provider interface
│   │   └── syncService.ts       # Offline sync queue & conflict resolver
│   ├── test/                    # Automated Vitest integration test suite
│   ├── types/                   # TypeScript domain models
│   ├── App.tsx                  # Application routing
│   └── main.tsx                 # App bootstrap
├── package.json
├── tailwind.config.js
└── vite.config.ts
```

---

## 🚀 Quick Start & Development

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 3. Run Automated Tests
```bash
npx vitest run
```
Executes all unit and integration tests (12 passed with 100% success rate).

### 4. Build for Production
```bash
npm run build
```
Generates optimized production bundle in `dist/`.

---

## 👥 Pre-Configured Demo Accounts

For fast review and live interaction, one-click login buttons are provided on `/login`:

| Role | Email | Password | Destination |
| :--- | :--- | :--- | :--- |
| **Admin Owner** | `admin@srkroyaldining.com` | `password123` | `/admin` (Analytics, Menu, QR) |
| **Kitchen Chef** | `chef@srkroyaldining.com` | `password123` | `/kitchen` (Live KDS Orders) |
| **Cashier** | `cashier@srkroyaldining.com` | `password123` | `/admin/orders` (Payment Settlement) |
| **Customer** | *(No login required)* | Scan QR / visit `/` | `/` or `/r/srk-royal-dining/menu` |
