# EcoSort — AI-Powered Waste Management & Recycling Platform

> *"Sort Smart. Recycle Better. Live Greener."*

![React](https://img.shields.io/badge/React-19-174D38?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-27845A?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-173B2D?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Google Gemini API](https://img.shields.io/badge/Google_Gemini_API-%40google%2Fgenai-27845A?style=for-the-badge&logo=googlegemini&logoColor=white)
![Transformers.js](https://img.shields.io/badge/Transformers.js-ONNX_WebGPU%2FWASM-174D38?style=for-the-badge&logo=huggingface&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Optional_Cloud_Sync-A9C8A5?style=for-the-badge&logo=firebase&logoColor=1E3028)

EcoSort is a full-stack environmental technology web application designed to eliminate household and campus "wishcycling," prevent cross-contamination of dry recyclables, and connect residents directly with doorstep collection, local drop-off infrastructure, and peer-to-peer reuse.

Across university campuses and urban neighbourhoods, recyclable paper, plastics, glass, and metals frequently end up in landfills because residents face confusing resin codes, greasy food-container edge cases, and unsafe disposal of lithium batteries or e-waste. EcoSort combines **cloud multimodal AI (Google Gemini)**, **in-browser edge computer vision (ONNX via `@huggingface/transformers`)**, and **actionable waste logistics** inside one cohesive platform.

---

## Key Platform Features

- **AI Waste Scanner & Live Multi-Item Radar:**
  - **Single Item Deep Scan (Gemini AI):** Multimodal image inspection returning waste category (across 8 streams), recyclability status, material/resin identification, step-by-step preparation instructions, contamination warnings, and ambiguity checks for blurry uploads.
  - **Live Multi-Item Radar (Edge Vision Model):** Real-time in-browser bounding-box object detection (`Xenova/yolos-tiny` via `@huggingface/transformers` on WebGPU/WASM) supporting both uploaded multi-item photos and live laptop/mobile camera streams, with confidence thresholds, waste stream mapping, and one-click cropping into Gemini Deep Scan.
- **EcoBot Smart Assistant:**
  - Conversational recycling and safe-disposal assistant rendered with `react-markdown` + `remark-gfm` for clean Forest Green headings, indented lists, and highlighted safety warning callout boxes (e.g., battery, sharps, and e-waste cautions), backed by a built-in **Offline Eco-Guide Responder** when no Gemini API key is connected.
- **Doorstep Waste Collection Booking & 3D Depth Volume Estimator:**
  - 4-step pickup booking wizard across 10 waste categories (`Wet Waste`, `Dry Waste`, `Plastic`, `Paper & Cardboard`, `E-Waste`, `Batteries`, `Old Furniture`, `Household Appliances`, `Bulk Waste`, and `Garden Waste`) with status tracking in **My Bookings**.
  - Integrated **3D Pile Volume & Vehicle Size Estimator** powered by in-browser monocular depth estimation (`en970/depth-anything-v3-small-onnx` with automatic fallback to `onnx-community/depth-anything-v2-small`) generating a side-by-side Thermal/Raw Depth Heatmap Canvas, foreground coverage metrics, approximate load volume, and recommended pickup vehicle sizing.
- **EcoExchange Marketplace (with AI Listing Composer):**
  - Peer-to-peer donation and low-cost resale marketplace (`Electronics`, `Furniture`, `Books`, `Clothing`, `Household Appliances`, `Toys`) featuring photo-to-listing AI auto-fill for title, condition assessment, persuasive description, price/impact estimate, and searchable tags.
- **Recycling Centre Locator, Collection Calendar, Report Waste & EcoRewards Quiz:**
  - Interactive regional drop-off centre locator with category filters, civic waste issue reporting with status tracking, scheduled pickup & community drive calendar, and a 10-question EcoRewards quiz + eco-points challenge ledger.
- **Role-Based Access Control:**
  - Dedicated standalone **Login Page** (`AuthPage`) with a **User Login / Admin Login** role toggle, show/hide password controls, Sign Up view, one-click demo access, and isolated role-based navigation for the **User Dashboard** and **Admin Dashboard** (with `ProviderDashboardPage` available for dispatch operations).

---

## System Architecture & Tech Stack

```text
+-----------------------------------------------------------------------------------+
|                        CLIENT LAYER (React 19 + TypeScript + Vite)                |
|  LandingPage · AuthPage · UserDashboard · AdminDashboard · BookCollection ·       |
|  EcoExchange · EcoBot (react-markdown) · Locator · Calendar · ReportWaste · Quiz  |
+-----------------------------------+-----------------------+-----------------------+
                                    |                       |
          In-Browser Edge Inference |                       | AI Requests (Proxy / Direct)
                                    v                       v
+-----------------------------------------+   +-------------------------------------+
|      IN-BROWSER EDGE VISION LAYER       |   |     CLOUD MULTIMODAL AI LAYER       |
|  @huggingface/transformers (WebGPU/WASM)|   |  Express Proxy (/server.ts) &       |
|  - Xenova/yolos-tiny (Object Detection) |   |  geminiService.ts (@google/genai)   |
|  - Depth Anything v3/v2 Small ONNX      |   |  - gemini-4-hydrogen (Primary)      |
|  - Local browser cache + spatial backup |   |  - gemini-3.5-flash-lite (Fallback) |
+-----------------------------------------+   |  - Offline Eco-Guide Responder      |
                                              +-------------------------------------+
                                    |
                                    v
+-----------------------------------------------------------------------------------+
|                      PERSISTENCE & AUTHENTICATION LAYER                           |
|  LocalStorage State Engine (EcoSortContext.tsx · Demo Mode out-of-the-box)        |
|  Optional Production Integrations: Firebase Auth / Firestore & Google Maps Key    |
+-----------------------------------------------------------------------------------+
```

### Technology Summary

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend Framework** | React 19, TypeScript, Vite 8 |
| **Styling & UI** | Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React, Motion |
| **Markdown & Chat Rendering** | `react-markdown`, `remark-gfm` |
| **Cloud Multimodal AI** | Google Gemini API via `@google/genai` (`gemini-4-hydrogen`, `gemini-3.5-flash-lite`) |
| **In-Browser Edge Vision** | `@huggingface/transformers` (ONNX Runtime WebGPU / WASM) |
| **Backend Server** | Node.js, Express 4, `tsx`, `dotenv` (`server.ts` on port `3000`) |
| **State & Auth** | React Context + `localStorage` Demo Persistence (Optional Firebase config support) |

---

## Actual Project Structure

```text
.
├── .env.example
├── index.html
├── metadata.json
├── package.json
├── server.ts                         # Express API proxy (/api/health, /api/ai/*) + Vite dev middleware
├── tsconfig.json
├── vite.config.ts
├── public/
│   └── assets/                       # Static visual assets
└── src/
    ├── App.tsx                       # Role-guarded application router
    ├── main.tsx                      # React root mount
    ├── index.css                     # Tailwind CSS v4 tokens & custom theme styles
    ├── components/
    │   ├── booking/
    │   │   └── DepthVolumeEstimator.tsx  # In-browser Depth Anything 3D volume & vehicle estimator
    │   ├── ecobot/
    │   │   └── EcoBotMessage.tsx     # Markdown + safety callout renderer for EcoBot
    │   ├── layout/
    │   │   └── AppShell.tsx          # Role-based User & Admin sidebar/topbar layout
    │   ├── scanner/
    │   │   └── MultiItemRadar.tsx    # Live webcam/photo YOLOS multi-object detection radar
    │   └── ui/
    │       └── ToastRack.tsx         # Global toast notification stack
    ├── context/
    │   └── EcoSortContext.tsx        # App state, Demo Auth, bookings, listings, points & localStorage sync
    ├── data/
    │   └── demoData.ts               # Seed data for guides, centres, quiz, bookings & marketplace
    ├── pages/
    │   ├── AIScannerPage.tsx         # Dual-mode AI Waste Scanner (Deep Scan + Multi-Item Radar)
    │   ├── AdminDashboardPage.tsx    # Admin console for bookings, reports, centres & providers
    │   ├── AuthPage.tsx              # Standalone Login & Sign Up page with User/Admin toggle
    │   ├── BookCollectionPage.tsx    # 4-step pickup booking wizard with 3D Depth AI integration
    │   ├── CollectionCalendarPage.tsx# Pickup schedule & recurring drive calendar
    │   ├── EcoBotPage.tsx            # Conversational recycling assistant UI
    │   ├── EcoExchangePage.tsx       # Peer-to-peer marketplace + AI Listing Composer
    │   ├── EcoRewardsPage.tsx        # Eco points ledger, challenges & reward catalog
    │   ├── LandingPage.tsx           # Public home page, stream explorer & FAQ
    │   ├── MyBookingsPage.tsx        # User pickup lifecycle tracking & rescheduling
    │   ├── ProfileSettingsPage.tsx   # Account preferences & demo reset controls
    │   ├── ProviderDashboardPage.tsx # Service provider pickup dispatch view
    │   ├── RecyclingGuidePage.tsx    # Searchable 7-library material & contaminant guide
    │   ├── RecyclingLocatorPage.tsx  # Filterable drop-off centre finder
    │   ├── RecyclingQuizPage.tsx     # Interactive 10-question waste segregation quiz
    │   ├── ReportWastePage.tsx       # Civic waste issue reporting portal
    │   └── UserDashboard.tsx         # Member overview & impact dashboard
    ├── services/
    │   └── geminiService.ts          # Unified Gemini proxy + direct SDK + Offline Eco-Guide fallback
    ├── types/
    │   └── ecosort.ts                # Core TypeScript domain models & interfaces
    └── utils/
        └── wasteMapping.ts           # COCO label-to-waste-stream mapping for Multi-Item Radar
```

---

## Getting Started & Local Setup

### Prerequisites
- **Node.js** `v18+` (recommended `v20+`)
- **npm** `v9+`

### Installation & Running Locally

```bash
# 1. Clone the repository
git clone <your-repository-url>
cd ecosort

# 2. Install project dependencies
npm install

# 3. Configure environment variables (optional — see Demo Mode note below)
cp .env.example .env

# 4. Start the full-stack Express + Vite development server on http://localhost:3000
npm run dev
```

### Available npm Scripts

| Script | Command | Description |
| :--- | :--- | :--- |
| `npm run dev` | `tsx server.ts` | Starts the Express backend + Vite middleware server on port `3000` |
| `npm run build` | `vite build` | Builds the production frontend bundle into `dist/` |
| `npm run start` | `node server.ts` | Serves the production build and `/api/*` endpoints |
| `npm run preview` | `vite preview` | Previews the built static Vite bundle |
| `npm run lint` | `tsc --noEmit` | Runs TypeScript type checking across the project |

### Environment Variables (`.env.example`)

```env
# GEMINI_API_KEY: Required for Gemini AI API calls.
# AI Studio automatically injects this at runtime from user secrets.
GEMINI_API_KEY="MY_GEMINI_API_KEY"

# APP_URL: The URL where this applet is hosted.
APP_URL="MY_APP_URL"

# Optional Live Production Integrations (when running outside Demo Mode)
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_GOOGLE_MAPS_API_KEY=
```

> **Built-In Demo Mode & Offline Eco-Guide:** EcoSort works immediately without external API keys. When `GEMINI_API_KEY` (or optional `VITE_GEMINI_API_KEY`) and Firebase keys are omitted, EcoSort persists bookings, listings, reports, scan history, and EcoPoints locally in browser `localStorage`, provides **One-Click Demo Login** for both User and Admin roles, runs object detection and 3D depth estimation directly in the browser via ONNX, and powers EcoBot, the Waste Scanner, and EcoExchange Auto-Fill through its built-in **Offline Eco-Guide Mode**.

---

## Team Contributors & License

| Contributor | USN | Key Contributions |
| :--- | :--- | :--- |
| **Akanksha Kinalkar** | `R25EA018` | UI/UX Architecture, Prompt Engineering, Object Detection & 3D Depth Estimation |
| **Adithi A** | `R25EA010` | Edge Computer Vision Integration & Multimodal AI Integration |
| **Bindu Shree Y** | `R25EA048` | Community Reporting Module & EcoRewards Gamification |
| **Baasim Ahmed** | `R25EA037` | EcoExchange Marketplace, Recycling Centre Locator & ChatBot |
| **Samuel Naveen** | `R25EQ077` | Waste Collection Booking, Collection Calendar, GitHub Repository Management & Deployment |

### Academic Context
Developed for the **B.Tech CSE — AIML Studio Course** at **REVA University** (December 2026).

### License
This project is released under the **MIT License**.
