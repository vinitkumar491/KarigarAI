<div align="center">

# 🧵 KarigarAI — Artisan Commerce Platform

**AI-Powered Market Linkage & Smart Cataloging Platform for Artisans**

*Built in support of the Ministry of Social Justice and Empowerment*

</div>

---

## About

KarigarAI is a full-stack marketplace that connects local artisans directly with buyers, using Google Gemini to remove the biggest barriers artisans face when selling online: professional product photography, catalog writing, and pricing. Artisans can speak or type a product description, snap a photo, and let AI turn it into a polished, ready-to-sell listing — while buyers get a clean marketplace to browse, inquire, chat, and check out.

## Key Features

- **AI Photo Enhancer** — cleans up and enhances raw product photos into professional, marketplace-ready images.
- **AI Product Studio** — generates full product catalogs (titles, descriptions, tags) from a voice note or text description via Gemini's speech-to-text and structured generation.
- **AI Price Suggestion** — recommends fair, competitive pricing for a listed product.
- **Three role-based dashboards**
  - **Artisan Dashboard** — manage products, inquiries, orders, and profile.
  - **Buyer Marketplace** — browse/search products, message artisans, place orders.
  - **Admin / Government Dashboard** — national-level stats and reporting for program oversight.
- **Real-time chat** between artisans and buyers via Socket.IO.
- **Order & inquiry management** with status tracking and final-payment flow.
- **Razorpay checkout** integration for payments.
- **Cloudinary** integration for image uploads/storage.
- **JWT-based authentication** for artisans and buyers.
- **Shipping cost calculator** endpoint.
- Multi-language UI support via Google Translate widget.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite, React Router, Tailwind CSS, Socket.IO client, Framer Motion |
| Backend | Node.js, Express, TypeScript (via `tsx`), Socket.IO |
| Database | MongoDB (Mongoose) |
| AI | Google Gemini API (`@google/genai`) |
| Auth | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| Media | Cloudinary |
| Payments | Razorpay |

## Project Structure

```
KarigarAI-main/
├── backend/
│   ├── server.ts              # Express app, Socket.IO, all API routes
│   ├── src/
│   │   ├── models/            # Mongoose models (Artisan, Buyer, Product, Order, Inquiry, Message)
│   │   ├── routes/            # auth.ts, payment.ts
│   │   ├── mockData.ts        # Seed/demo data
│   │   └── types.ts
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── pages/             # LandingPage, AuthPage, ArtisanDashboard, BuyerMarketplace, AdminGovernmentDashboard
│   │   ├── components/        # AI modals, Navbar, ImageUpload, RazorpayCheckoutButton, etc.
│   │   └── utils/              # speech.ts, razorpay.ts
│   └── vite.config.ts
└── package.json                # Root scripts to run both apps together
```

## Prerequisites

- Node.js (v18+ recommended)
- npm (or Bun — a `bun.lock` is included)
- A MongoDB connection string (local or Atlas)
- API keys for:
  - Google Gemini (`GEMINI_API_KEY`)
  - Razorpay (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`)
  - Cloudinary (cloud name, API key, API secret)

## Getting Started

1. **Clone and install dependencies** (installs root, backend, and frontend):
   ```bash
   npm run install-all
   ```

2. **Configure environment variables**

   Copy the example env file and fill in your own values:
   ```bash
   cp backend/.env.example backend/.env
   ```
   Set at minimum:
   ```
   GEMINI_API_KEY=your_gemini_api_key
   APP_URL=http://localhost:3000
   RAZORPAY_KEY_ID=your_razorpay_key_id
   RAZORPAY_KEY_SECRET=your_razorpay_key_secret
   ```
   You'll also need a MongoDB connection string and a JWT secret — check `backend/server.ts` and `backend/src/routes/auth.ts` for the exact environment variable names they read (e.g. `MONGODB_URI`, `JWT_SECRET`), and add those to your `.env` as well.

   > **Note:** Cloudinary credentials currently appear hard-coded in `backend/server.ts`. Before deploying or committing further changes, move these into environment variables too.

3. **Run the app** (starts backend and frontend together):
   ```bash
   npm run dev
   ```
   - Backend runs on `http://localhost:3000`
   - Frontend runs on Vite's default port (check terminal output, typically `http://localhost:5173`)

## Available Scripts

From the project root:

| Command | Description |
|---|---|
| `npm run install-all` | Installs dependencies for root, backend, and frontend |
| `npm run dev` | Runs backend and frontend concurrently in dev mode |

From `frontend/`:

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Build for production |
| `npm run preview` | Preview the production build |
| `npm run lint` | Type-check with `tsc --noEmit` |

From `backend/`:

| Command | Description |
|---|---|
| `npm run dev` | Start the API server with hot-reload (`tsx watch`) |
| `npm run start` | Start the API server (`tsx server.ts`) |

## API Overview

The backend exposes REST endpoints under `/api`, including:

- `POST /api/auth/register-artisan`, `/api/auth/*` — authentication
- `GET/POST/PUT/DELETE /api/products` — product catalog CRUD
- `POST /api/ai/enhance-image` — AI photo enhancement
- `POST /api/ai/transcribe-and-extract` — voice-to-catalog extraction
- `POST /api/ai/generate-catalog` — AI-generated product catalog content
- `POST /api/ai/suggest-price` — AI price suggestion
- `GET/POST /api/inquiries`, `/api/orders`, `/api/messages` — buyer/artisan interactions
- `GET /api/admin/dashboard`, `/api/admin/reports` — admin/government insights
- `POST /api/shipping/calculate` — shipping cost estimation
- `GET /api/cloudinary-signature` — signed upload credentials for Cloudinary
- Real-time chat via Socket.IO (`chat_message`, `join` events)

## Contributing

Issues and pull requests are welcome. Please avoid committing secrets — the `.gitignore` already excludes `.env*` files (except `.env.example`).

## License

No license file is currently included in this repository. Add one (e.g. MIT) if you intend to open-source this project.