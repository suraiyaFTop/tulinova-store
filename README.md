# TuliNova Art Supplies Store

**Course:** Software Development 3 (CSE 3292)  
**Group:** No Syntax, No Panic  
**Repository:** [suraiyaFTop/tulinova-store](https://github.com/suraiyaFTop/tulinova-store)  
**Live Demo:** [https://tulinova-store.vercel.app](https://tulinova-store.vercel.app)

![TuliNova](https://img.shields.io/badge/TuliNova-Art_Store-ff69b4?style=for-the-badge)
![Theme](https://img.shields.io/badge/Theme-Pink_Aesthetic-f472b6?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Live-ec4899?style=for-the-badge)

---

## Project Overview

**TuliNova Art Supplies Store** is a full-featured online painting and art supplies e-commerce web application built with **Next.js (App Router)**, **React**, **TypeScript**, and **Tailwind CSS**. Designed for artists, students, and studios, TuliNova lets visitors browse curated art supplies priced in **BDT (৳)**, mix paint shades interactively before buying, search and filter products, check out with Cash on Delivery or bKash/Nagad (with TrxID verification), apply promo codes, print clean invoices, track and manage orders, and sign in with persistent browser `localStorage`.

On first visit when browser `localStorage` is empty, TuliNova automatically seeds its art supply catalog (including acrylic paint sets, stretched cotton canvases, brush kits, wooden easels, pastels, sketchbooks, and primary/mixing studio acrylic tubes) along with **2 sample customer orders** (`TN-1001` and `TN-1002`), so the storefront is ready to explore immediately without a backend database.

---

## Key Features

- **Interactive Color Mixing Lab**: Mix studio paint colors directly in the app to preview resulting shades, explore product quick-view details with customer ratings and **Mix & Save** tips, and get smart cart alerts when you already have the base colors to mix a shade yourself.
- **Product Search & Filters (`/shop`, `/dashboard`)**: Real-time keyword search across product names, categories, and descriptions, paired with **Category** filters (`Acrylic Paints`, `Canvas & Sketchbooks`, `Brushes`, `Easels`, `Pastels & Colors`) and **BDT Price Range** filters (`Under ৳500`, `৳500 – ৳1,500`, `Over ৳1,500`).
- **Persistent Cart & Checkout (`/cart`)**: Live navbar cart badge, quantity controls, item removal, required phone number field, automatic Full Name and Email auto-fill for logged-in users, and payment options supporting **Cash on Delivery (COD)** and **bKash / Nagad** (dynamically showing required **Sender Mobile Number** and **Transaction ID / TrxID** inputs).
- **Promo Codes (`ART10`, `FREESHIP`)**: Apply **`ART10`** for a **10% discount** on the subtotal or **`FREESHIP`** to set shipping to **৳0 (Free)**, alongside automatic free studio shipping on orders `৳2,000+` (`৳80` otherwise).
- **Printable Invoice & Order Confirmation**: After placing an order, a rose-accented **"Order Confirmed!"** modal displays the sequential Order ID (e.g., `TN-1003`), customer details, payment method and TrxID (if applicable), itemized products, discount, shipping, and total—with a **"Print / Save Invoice"** button using `window.print()` and clean print CSS so only the invoice prints in both Light and Dark mode.
- **Order Tracking & Custom Art Requests (`/orders`, `/react-tasks`)**: View placed and sample orders with status badges (`Pending`, `Processing`, `Shipped`, `Delivered`), phone number, payment method, sender mobile, TrxID, and promo details; **Edit** or **Delete** orders; open any order's printable invoice; and create/edit/delete **Custom Art Requests**.
- **User Auth & Profile (`localStorage`, `/register`, `/login`)**: Register student/artist accounts (`Name`, `Student ID`, `Department`, `Email`, `Password`) with duplicate checking, log in using either **Email or Student ID** and password, view your persistent profile, and log out.
- **Light / Dark Mode**: Navbar theme toggle persisted in `localStorage` with an inline initialization script to prevent flash of unstyled content on reload, styled with TuliNova's soft pink / rose pink theme.

---

## Design & Color Palette

- **Primary Accent:** Soft Pink (`#F472B6`) & Rose Pink (`#EC4899`)
- **Style:** Clean, artistic storefront designed for painting & art supplies with full Light & Dark mode support

---

## Tech Stack

![Next.js](https://img.shields.io/badge/Next.js-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-ff69b4?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-ec4899?style=flat-square&logo=tailwind-css&logoColor=white)

- **Framework:** Next.js `16.4.6` (App Router, Turbopack)
- **UI Library:** React `19.3.0`
- **Language:** TypeScript `^5`
- **Styling:** Tailwind CSS `4.3.3`
- **State & Persistence:** Browser `localStorage` synchronized via `useSyncExternalStore`

---

## Project Structure

```text
app/
├── page.tsx                       # Home page (hero banner, featured collections, live stats)
├── shop/page.tsx                  # Art Supplies Catalog (also accessible at /dashboard)
├── cart/page.tsx                  # Shopping Cart & Checkout (COD, bKash/Nagad TrxID, promo codes)
├── orders/page.tsx                # My Orders & Custom Art Requests (also at /react-tasks)
├── register/page.tsx              # User Registration
├── login/page.tsx                 # User Login (Email or Student ID) & Profile
├── about/page.tsx                 # About TuliNova
├── layout.tsx                     # Root layout with Navbar, Footer, StoreSeeder & theme init
└── globals.css                    # Tailwind CSS v4, dark mode theme variables & print invoice CSS
components/
├── Navbar.tsx                     # Navigation links, live cart badge & theme toggle
├── Footer.tsx                     # Store footer & quick links
├── ArtCatalog.tsx                 # Catalog grid with Search, Category, Price filters & Quick View
├── ColorMixingLab.tsx             # Interactive Color Mixing Lab
├── MixAndSaveTip.tsx              # Product-level color mixing tips
├── MixSavingsAlertModal.tsx       # Smart Mix & Save cart alert modal
├── ProductQuickViewModal.tsx      # Product quick-view modal with reviews & quantity selector
├── OrderConfirmationModal.tsx     # Order Confirmed & Printable Invoice modal
├── OrdersTracker.tsx              # Order tracking (Edit/Delete/Invoice) & Custom Art Requests
├── HomeStoreStats.tsx             # Live localStorage counters for Home page
├── StoreSeeder.tsx                # First-visit localStorage seeder
├── CartNavLink.tsx                # Live cart item counter in Navbar
└── ThemeToggle.tsx                # Light / Dark Mode toggle button
lib/
├── catalog.ts                     # Default BDT art products, collections & 2 sample orders
├── colorMixing.ts                 # Paint swatch data & color mixing recipes
├── productReviews.ts              # Product rating summaries & sample reviews
└── storage.ts                     # Typed localStorage hooks, BDT formatter & shared interfaces
```

---

## Getting Started

1. **Clone the repository:**
   ```bash
   git clone https://github.com/suraiyaFTop/tulinova-store.git
   cd tulinova-store
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. **Lint & build for production:**
   ```bash
   npm run lint
   npm run build
   ```

---

## Upcoming Features

- Wishlist & Favorite Art Supplies
- Pink / Pastel Theme Switcher
- Online Payment Gateway Integration

---

## Team Members

**Group:** No Syntax, No Panic  
**Course:** Software Development 3 (CSE 3292)

| Name | Student ID |
| --- | --- |
| Mst Suraiya Khanam | `42240201618` |
| Sumaiya | `42240201588` |

### Key Features
- Interactive **Color Mixing Lab** for artists
- **Art Guide** with beginner-friendly tutorials
- **TuliNova Support** (`/community-support`) for students and underprivileged communities
-
