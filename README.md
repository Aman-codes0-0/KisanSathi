# 🌾 KisanSaathi — किसान साथी

> **किसान का डिजिटल साथी — हर मंडी भाव, हर मौसम, हर सलाह।**
> *Your Digital Farming Companion — Every Mandi Price, Every Season, Every Advisory.*

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Python](https://img.shields.io/badge/Python-3.11-blue.svg)](https://python.org)
[![React](https://img.shields.io/badge/React-18-61DAFB.svg)](https://reactjs.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.111-009688.svg)](https://fastapi.tiangolo.com)

---

## 📖 About

KisanSaathi is a multilingual (Hindi/English) farmer advisory platform that provides:

- **Real-time Mandi Prices** — Live crop prices from Eastern UP Mandis via Agmarknet
- **AI-powered Advisory** — Chat with an AI assistant (Gemini-powered) for crop advice
- **Weather Alerts** — Hyperlocal weather forecasts and alerts
- **Price Alerts** — Get SMS/WhatsApp notifications when your crop hits target price
- **Sponsor Ads** — Revenue model via targeted seed/fertiliser company ads

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        KisanSaathi Platform                     │
├──────────────┬──────────────────┬──────────────────────────────┤
│   Frontend   │   Admin Panel    │         Backend API          │
│  (React PWA) │   (React Vite)   │        (FastAPI)             │
│  Port: 5173  │   Port: 3001     │        Port: 8000            │
├──────────────┴──────────────────┴──────────────────────────────┤
│                    Docker Compose Network                        │
├──────────────────────────┬──────────────────────────────────────┤
│    PostgreSQL 15          │           Redis 7                   │
│    Port: 5432             │           Port: 6379               │
│  (Primary Database)       │   (Cache + Job Queue)              │
└──────────────────────────┴──────────────────────────────────────┘

External Services:
  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
  │  Agmarknet API   │  │   Gemini API     │  │  Twilio / WABA   │
  │  (Mandi Prices)  │  │ (AI Advisory)    │  │ (SMS/WhatsApp)   │
  └──────────────────┘  └──────────────────┘  └──────────────────┘
```

---

## 🛠️ Tech Stack

| Layer       | Technology                        | Version  |
|-------------|-----------------------------------|----------|
| Frontend    | React + Vite + TypeScript         | 18 / 5.x |
| Styling     | Tailwind CSS                      | 3.4      |
| State       | Zustand                           | 4.x      |
| i18n        | react-i18next                     | 14.x     |
| Backend     | FastAPI (async)                   | 0.111    |
| ORM         | SQLAlchemy (async)                | 2.x      |
| Database    | PostgreSQL                        | 15       |
| Cache       | Redis                             | 7        |
| AI          | Google Gemini API                 | 1.5 Pro  |
| Scheduler   | APScheduler                       | 3.10     |
| SMS         | Twilio                            | 9.x      |
| WhatsApp    | Meta Cloud API                    | v19      |
| Admin UI    | React + Recharts + Tailwind       | 18 / 2.x |
| Container   | Docker + Docker Compose           | 3.9      |

---

## ✅ Prerequisites

- **Docker Desktop** 24+ with Docker Compose v2
- **Node.js** 20+ (for local development without Docker)
- **Python** 3.11+ (for local development without Docker)
- **Git**

---

## 🚀 Quick Start (Docker — Recommended)

```bash
# 1. Clone the repository
git clone https://github.com/your-org/kisansathi.git
cd kisansathi

# 2. Copy and configure environment variables
cp backend/.env.example backend/.env
# Edit backend/.env and fill in your API keys

# 3. Start all services with a single command
docker compose up -d

# 4. Seed the database with initial data
docker compose exec backend python scripts/seed_data.py

# 5. Open the apps
#   Frontend: http://localhost:5173
#   Admin:    http://localhost:3001
#   API Docs: http://localhost:8000/docs
```

---

## 🔧 Manual Development Setup

### Backend

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy env file and configure
cp .env.example .env

# Start PostgreSQL and Redis (via Docker or locally)
docker run -d --name pg -e POSTGRES_USER=kisanuser -e POSTGRES_PASSWORD=kisanpass \
  -e POSTGRES_DB=kisansathi -p 5432:5432 postgres:15-alpine
docker run -d --name redis -p 6379:6379 redis:7-alpine

# Run database migrations / table creation
python -m app.main  # Tables created on startup

# Seed initial data
python scripts/seed_data.py

# Start the development server
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
# → http://localhost:5173
```

### Admin Panel

```bash
cd admin

# Install dependencies
npm install

# Start development server
npm run dev
# → http://localhost:3001
```

---

## 🔑 Environment Variables

Create `backend/.env` from `backend/.env.example`:

| Variable                   | Description                              | Required |
|----------------------------|------------------------------------------|----------|
| `DATABASE_URL`             | PostgreSQL connection string (asyncpg)   | ✅       |
| `REDIS_URL`                | Redis connection string                  | ✅       |
| `JWT_SECRET_KEY`           | Secret key for JWT tokens                | ✅       |
| `GEMINI_API_KEY`           | Google Gemini API key for AI advisory    | ✅       |
| `OPENWEATHER_API_KEY`      | OpenWeatherMap API key for weather       | ⚠️       |
| `AGMARKNET_API_KEY`        | data.gov.in API key for mandi prices     | ⚠️       |
| `TWILIO_ACCOUNT_SID`       | Twilio account SID for SMS               | ⚠️       |
| `TWILIO_AUTH_TOKEN`        | Twilio auth token                        | ⚠️       |
| `TWILIO_PHONE_NUMBER`      | Twilio sender phone number               | ⚠️       |
| `WHATSAPP_ACCESS_TOKEN`    | Meta WhatsApp Cloud API access token     | ⚠️       |
| `WHATSAPP_PHONE_NUMBER_ID` | Meta WhatsApp phone number ID            | ⚠️       |
| `ADMIN_SECRET_TOKEN`       | Admin panel auth token                   | ✅       |

> ⚠️ Optional but required for full functionality. The app runs in mock/demo mode without these.

---

## 📚 API Documentation

Once the backend is running, visit:

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

### Key Endpoints

| Method | Endpoint                     | Description                  |
|--------|------------------------------|------------------------------|
| POST   | `/api/v1/users/register`     | Register farmer               |
| GET    | `/api/v1/prices`             | Get latest mandi prices       |
| GET    | `/api/v1/prices/trend/{crop}`| Get price trend for a crop    |
| POST   | `/api/v1/chat`               | AI crop advisory chat         |
| GET    | `/api/v1/weather`            | Get weather for location      |
| POST   | `/api/v1/alerts`             | Set price alert               |
| GET    | `/api/v1/admin/stats`        | Admin dashboard stats         |
| POST   | `/api/v1/admin/broadcast`    | Send broadcast message        |

---

## 📁 Folder Structure

```
kisansathi/
├── docker-compose.yml          # All services
├── README.md
│
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── .env.example
│   └── app/
│       ├── main.py             # FastAPI app + startup
│       ├── config.py           # Settings (pydantic)
│       ├── database.py         # SQLAlchemy async engine
│       ├── models/             # SQLAlchemy ORM models
│       ├── routers/            # API route handlers
│       ├── services/           # Business logic
│       ├── jobs/               # APScheduler background jobs
│       └── utils/              # Helpers (auth, sms, etc.)
│
├── frontend/
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.ts
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── components/
│       ├── pages/
│       ├── store/              # Zustand stores
│       ├── hooks/
│       ├── services/           # API calls
│       ├── i18n/               # Hindi/English translations
│       └── utils/
│
├── admin/
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.ts
│   └── src/
│       ├── main.tsx
│       ├── App.tsx
│       ├── components/
│       │   ├── Sidebar.tsx
│       │   └── StatCard.tsx
│       └── pages/
│           ├── Dashboard.tsx
│           ├── ManagePrices.tsx
│           ├── Users.tsx
│           ├── Sponsors.tsx
│           └── BroadcastAlert.tsx
│
├── scripts/
│   ├── seed_data.py            # Database seeder
│   └── fetch_agmarknet.py      # Agmarknet price fetcher
│
└── knowledge_base/
    ├── crops/                  # Crop advisory markdown files
    └── pests/                  # Pest & disease guides
```

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m 'feat: add my feature'`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a Pull Request

Please ensure:
- Code follows the existing style
- New backend endpoints have Pydantic schemas
- New UI components are accessible and mobile-friendly
- Hindi translations are added for any user-facing text

---

## 📄 License

This project is licensed under the MIT License — see [LICENSE](LICENSE) for details.

---

## 🙏 Acknowledgements

- [Agmarknet / data.gov.in](https://data.gov.in) — Mandi price data
- [Google Gemini](https://ai.google.dev) — AI advisory engine
- [OpenWeatherMap](https://openweathermap.org) — Weather data
- All the farmers of Eastern Uttar Pradesh 🌾
