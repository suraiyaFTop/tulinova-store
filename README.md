# TuliNova — Online Painting & Art Supplies Store

**Course:** CSE 3292 — Software Development III  
**Live Demo:** [https://tulinova-store.vercel.app](https://tulinova-store.vercel.app)

![TuliNova](https://img.shields.io/badge/TuliNova-Art_Store-ff69b4?style=for-the-badge)
![Theme](https://img.shields.io/badge/Theme-Pink_Aesthetic-f472b6?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Live-ec4899?style=for-the-badge)
---

## Project Overview

**TuliNova** is a full-featured online painting and art supplies e-commerce web application built with **Next.js (App Router)**, **React**, **TypeScript**, and **Tailwind CSS**. Designed for artists, students, and studios, TuliNova lets visitors browse curated art supplies priced in **BDT (৳)**, filter products by category and price range, manage a persistent shopping cart, place and track orders, submit custom art requests, and sign in to view their profile.

On first visit when browser `localStorage` is empty, TuliNova automatically seeds **8 realistic painting and art supply products** (such as Acrylic Paint Set, Stretched Cotton Canvas, Watercolor Brush Kit, Wooden Table Easel, Oil Pastel Box, and Sketchbook Pad) along with **2 sample customer orders**, ensuring the storefront is immediately ready to explore without a backend database.

---

## Key Features

- **Product Catalog (`/shop`, `/dashboard`)**:
  - Pre-seeded with 8 painting and art supply products priced in BDT (`৳`), organized across collections (**Acrylic Paints**, **Canvas & Sketchbooks**, **Brushes**, **Easels**, and **Pastels & Colors**) with live stock status badges (`In Stock`, `Low Stock`).
- **Search & Filter**:
  - Real-time keyword search across product names, categories, and descriptions, paired with **Category** and **BDT Price Range** filters (`Under ৳500`, `৳500 – ৳1,500`, `Over ৳1,500`).
- **Shopping Cart & Checkout (`/cart`)**:
  - Live Navbar cart badge, quantity increment/decrement controls, item removal, automatic shipping calculation (free studio shipping on orders `৳2,000+`, `৳80` otherwise), and persistent order checkout.
- **Order Tracker & Custom Art Requests (`/orders`, `/react-tasks`)**:
  - View placed and sample orders with status badges (`Pending`, `Processing`, `Shipped`, `Delivered`), inline edit delivery details/status, delete orders, and create/edit/delete **Custom Art Requests**.
- **User Auth & Profile (`/register`, `/login`)**:
  - Student/artist account registration (`Name`, `ID`, `Department`, `Email`, `Password`), duplicate checking, credential-verified login against `localStorage`, persistent session profile view, and logout.
- **Dark Mode / Light Mode**:
  - Navbar theme toggle persisted in `localStorage` with an inline initialization script to prevent flash of unstyled content on reload.
- **Live Storefront Home (`/`)**:
  - E-commerce hero banner, featured art collections linking directly to filtered catalog views, and live `localStorage` store counters.

---

## Tech Stack

- **Framework:** Next.js `16.4.6` (App Router, Turbopack)
- **UI Library:** React `19.3.0`
- **Language:** TypeScript `^5`
- **Styling:** Tailwind CSS `4.3.3`
- **State & Persistence:** Browser `localStorage` synchronized via `useSyncExternalStore`

---

## Project Structure

```text
app/
├── page.tsx            # Home page (hero banner, featured collections, live stats)
├── shop/page.tsx       # Art Supplies Catalog (also accessible at /dashboard)
├── cart/page.tsx       # Shopping Cart & Checkout
├── orders/page.tsx     # My Orders & Custom Art Requests (also at /react-tasks)
├── register/page.tsx   # User Registration
├── login/page.tsx      # User Login & Profile
├── about/page.tsx      # About TuliNova
├── layout.tsx          # Root layout with Navbar, Footer, StoreSeeder & theme init
└── globals.css         # Tailwind CSS v4 & dark mode theme variables
components/
├── Navbar.tsx          # Navigation links, live cart badge & theme toggle
├── Footer.tsx          # Store footer & quick links
├── ArtCatalog.tsx      # Catalog grid with Search, Category & Price filters
├── OrdersTracker.tsx   # Order & Custom Art Request management
├── HomeStoreStats.tsx  # Live localStorage counters for Home page
├── StoreSeeder.tsx     # First-visit localStorage seeder (8 products, 2 orders)
├── CartNavLink.tsx     # Live cart item counter in Navbar
└── ThemeToggle.tsx     # Dark/Light Mode toggle button
lib/
├── catalog.ts          # Default 8 BDT art products, collections & 2 sample orders
└── storage.ts          # Typed localStorage hooks, BDT formatter & shared interfaces
```

---

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

3. **Lint & build for production:**
   ```bash
   npm run lint
   npm run build
   ```

---

## Team Members

| Name | Student ID |
| --- | --- |
| Mst Suraiya Khanam | `42240201618` |
| Sumaiya | `42240201588` |
updated Suraiya khanam

## 🎨 Design & Color Palette
- **Primary Accent:** Soft Pink (`#F472B6`) & Rose Pink (`#EC4899`)
- **Style:** Clean, artistic storefront designed for painting & art supplies

## 🛠️ Tech Stack
![Next.js](https://img.shields.io/badge/Next.js-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-ff69b4?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-ec4899?style=flat-square&logo=tailwind-css&logoColor=white)

## 💻 Run Locally
1. Clone the repository: `git clone https://github.com/suraiyaFTop/tulinova-store.git`
2. Install dependencies: `npm install`
3. Start the server: `npm run dev`

## 🌸 Upcoming Features
- 💖 Wishlist & Favorite Art Supplies
- 🎨 Pink / Pastel Theme Switcher
- 💳 Online Payment Gateway Integration

## 👩‍💻 Developed By
- **Mst Suraiya Khanam** & **Sumaiya** (CSE 3292 — Software Development III)
