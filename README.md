# Lumen Optics — Full-Stack MERN Optical E-Commerce Platform

A full-stack **MongoDB + Express + React + Node.js** e-commerce web application built specifically for an optical & eyewear retail brand.

## Features Implemented

### Storefront & Optical Shopping
- **Editorial Home Page**: Hero showcase, category navigation, bestsellers, face-shape styling guide, Home Try-On & Eye Exam sections.
- **Full Optical Catalog (`/shop`)**: Multi-criteria filtering by category (`eyeglasses`, `sunglasses`, `blue-light`, `reading`, `contact-lenses`, `accessories`), frame shape, material (`acetate`, `titanium`, `stainless-steel`, `tr90`), frame width (`narrow`, `medium`, `wide`), gender/collection, face shape, Rx eligibility, polarized lenses, search, and sorting.
- **Product Detail Page (`/product/:slug`)**: Interactive color swatch switcher, live SVG frame studio render with toggleable **optical dimension overlay** (lens width, bridge, temple, total width in mm), contact lens SPH selector, customer reviews with fit feedback (`Runs Small`, `True to Size`, `Runs Large`).

### Optical-Specific Workflows
- **4-Step Prescription & Lens Configurator**:
  1. Vision Type: Single Vision, Progressive (No-Line Multifocal), Reading, or Non-Prescription
  2. Prescription Entry: Manual OD/OS (`SPH`, `CYL`, `Axis`, `ADD`, `PD`), Saved Account Rx, File Upload, or Send Later
  3. Lens Index: `1.50` Standard to `1.74` Super-Thin with automatic thickness recommendation based on `SPH`
  4. Protective Coatings & Tints: Blue-Light Defense, Photochromic (Light-Adaptive), Polarized Sun Tint (Smoke Grey, G-15 Green, Warm Amber), Anti-Fog Pro
- **Interactive Virtual Try-On (`/product/:slug` & quick button on cards)**:
  - Works via **Live Webcam**, **Studio Model Faces**, or **Uploaded Selfie**
  - Draggable frame SVG overlay with size scaling, bridge tilt, color switching, and an **Optical PD Fit Check**
- **Free 5-Frame Home Try-On Kit (`/home-try-on`)**: Pick up to 5 frames for a $0.00 5-day home trial order.
- **Eye Exam & Clinic Appointment Booking (`/eye-exam`)**: Book optometrist visits across 4 studio locations with slot conflict detection.

### Cart, Checkout, Account & Admin
- **Slide-Over Cart Drawer & Bag Page (`/cart`)**: Line-item optical breakdowns, quantity controls, promo code validation (`WELCOME10`, `VISION15`, `LUMEN25`).
- **Checkout (`/checkout`)**: Shipping address, delivery methods (Standard, Express, Boutique Pickup), payment options (Card, HSA/FSA Card, COD), itemized printable HSA/FSA receipt.
- **Order & Optical Lab Tracker (`/track-order`)**: Track progression (`Placed` → `Rx Verified` → `Lab Grinding` → `Quality Check` → `Shipped` → `Delivered`).
- **User Account (`/account`)**: Order history, Saved Prescriptions CRUD, Saved Addresses CRUD, Wishlist, Eye Exam bookings.
- **Admin Console (`/admin`)**: Revenue & pending Rx analytics, Low-stock alerts, Order & Rx verification status management, Product catalog CRUD, Appointment status updates, Coupon management.

## Tech Stack
- **MongoDB / Mongoose** (with automatic `MongoMemoryServer` fallback if no local `mongod` is running)
- **Express.js** REST API with JWT authentication (`bcryptjs` + `jsonwebtoken`)
- **React 18 + Vite + Tailwind CSS + Lucide Icons**

## Getting Started

1. **Install dependencies**
   ```bash
   npm run install:all
   ```
2. **Start both Backend API (`:5000`) and Frontend (`:5173`)**
   ```bash
   npm run dev
   ```
   > On first boot, the server connects to `MONGODB_URI` (from `server/.env`) or automatically starts an in-memory MongoDB instance and seeds 14 optical products, coupons, sample orders, and demo accounts.

## Demo Credentials
- **Customer**: `claire@lumenoptics.com` / `Password123!`
- **Admin / Optician**: `admin@lumenoptics.com` / `Admin123!`
