# OniT Services — Interactive Frontend Demo

> **Tagline:** *Ab har kaam bahut asaan.*  
> **Brand:** OniT Services (`Everything OniT`)  
> **Palette:** Obsidian Black (`#0A0A0A`), Pure White (`#FFFFFF`), and OniT Teal/Cyan (`#0D9488` / `#0891B2` / `#14B8A6`)

This is a clean, minimal, mobile-first frontend demo covering the full **OniT Services** ecosystem described in the Website Development Requirement Document — built without needing a backend server yet.

## Tech Stack
- **React 19 + TypeScript + Vite**
- **Tailwind CSS v4** (minimal utility styling with crisp typography via `Plus Jakarta Sans` & `JetBrains Mono`)
- **TanStack Query (`@tanstack/react-query`)** for caching, smart invalidation, and stale-state indicators
- **Axios** with a custom `localStorage`-backed mock adapter (`src/api/client.ts`) — swap it for your real `baseURL` when connecting the production backend
- **Framer Motion** for subtle page transitions, QR scan-line polish, modal/drawer motion, and staggered reveals
- **Recharts** for Super Admin, B2B Client, and OEM TAT/MIS analytics
- **qrcode.react** for real dynamic QR code generation linking directly to `/#/book`
- **Lucide React** icons

## What's Included
1. **Public Homepage (`/#/`)**:
   - Sticky Navigation Menu (Home, Our Services, About Us, Customer Reviews, ONIT Vlogs, Contact Us, Scan QR to Book, Login / Register)
   - Prominent **QR Code Section** at the top ("Scan the QR to Book the Service") with live scanning animation
   - Main Heading **"Ab har kaam bahut asaan."** & **PIN Code Service Search** (try `201014`, `201010`, `201301`, `110092`, `122001` — personal technician phone details remain masked until booking)
   - All **9 clickable service categories** (Electrician, Plumber, Carpenter, RO Services, Kitchen Appliances, AC Services, CCTV, Digital Lock, Pick & Drop)
   - **Customer Ratings & Reviews** (category filters, verified booking badges)
   - **ONIT Vlogs / Videos Section** (category tabs, YouTube modal playback, copy-link share)
   - **About ONIT** & 4 Login Portals overview + Super Admin shortcut
   - **Floating AI Chatbot** connected live to the cached PIN search, ticket lookup, complaint creation, booking launch & human support info
   - **Contact Us & Footer** with Indirapuram office address, phones (`9148236080`, `7204027477`), and email (`services.onit@gmail.com`)
2. **Dynamic Booking Flow (`/#/book` & Quick-Book Modal)**:
   - Category-aware sub-service dropdowns, conditional appliance/brand fields, simulated Mobile OTP verification (`1234`), optional image upload preview, live PIN technician count, and unique `ONIT-2026-XXXX` Ticket ID generation.
3. **4 Role Portals + Super Admin Console (`/#/login`)**:
   - **Customer Dashboard** (`/dashboard/customer`): Active/Completed/Cancelled bookings, live stepper tracking, private completion OTP, Re-book button, verified review submission, addresses, support & profile.
   - **Client / Corporate B2B Dashboard** (`/dashboard/client`): Sites, bulk bookings, order history, PIN coverage, invoices, complaints & volume chart.
   - **OEM & Manufacturers Dashboard** (`/dashboard/oem`): Warranty vs non-warranty calls, ticket generation, parts/material log, TAT vs SLA chart & product categories.
   - **Service Provider / Technician Dashboard** (`/dashboard/provider`): Accept/Reject alerts, Start Job, OTP-based job completion with Before/After photo upload, KYC upload, PIN areas & earnings.
   - **Super Admin Dashboard** (`/dashboard/admin`): Executive KPIs + Recharts graphs, Bookings assignment/cancellation, Services CRUD, PIN Codes CRUD, Review Approve/Reject (syncs live to homepage!), Vlogs Publish/Delete (syncs live to homepage!), Chatbot KB, Alert channel toggles (SMS/Email/WhatsApp) & Website CMS banner/tagline editor.

## Quick Start
```bash
npm install
npm run dev
```

## Notes for Production Handover
- **Official Logo Asset:** Replace the vector mark in `src/components/ui/OnitLogo.tsx` with the exact unmodified PNG logo file when deploying.
- **API Integration:** Replace the `adapter: mockAdapter` in `src/api/client.ts` with your real REST API `baseURL`. All TanStack Query hooks in `src/hooks/useOnitQueries.ts` remain unchanged.
- **Reset Demo Data:** Click **Reset Data** inside the Super Admin card on `/#/login` to restore initial seed data.
