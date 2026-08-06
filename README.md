# KrishiMitra (कृषिमित्र) 🌱

```
         ,@@@@@@@,
       ,,@@@@@/@@@@@@,,
      ,@@@/@@@@@@/@@@@@,
     ,@@/@@@@@@/@@@@@/@@,
    ,@@/@@@@@/@@@@@/@@@@,
    @@@/@@@@/@@@@@/@@@@@
    @@@/@@@/@@@@/@@@@@@
    `@@@@@/@@@@/@@@@@'
       `@@@@@@/@@@@@'
           \  /
            ||
            ||
            ||
```

**KrishiMitra** (meaning *Farmer's Friend* in Sanskrit/Hindi) is a comprehensive, offline-first super-app designed specifically for Indian farmers. It aggregates vital agricultural data, leverages advanced vision models for crop disease diagnostics, simplifies business accounting, and facilitates peer-to-peer commerce.

---

## 📖 Table of Contents
1. [Key Features](#-key-features)
2. [Tech Stack](#-tech-stack)
3. [System Directory Structure](#-system-directory-structure)
4. [Getting Started & Local Setup](#-getting-started--local-setup)
5. [Database Seeding & Schema Migrations](#-database-seeding--schema-migrations)
6. [Design System & Frontend Tokens](#-design-system--frontend-tokens)
7. [E2E Selenium Test Automation](#-e2e-selenium-test-automation)
8. [Mobile Native & PWA Strategy](#-mobile-native--pwa-strategy)
9. [Troubleshooting & Common Pitfalls](#-troubleshooting--common-pitfalls)

---

## ✨ Key Features

- 🌤️ **Micro-Local Weather**: 3-hourly weather forecasts with specialized alerts for frost, heavy rainfall, or heatwaves.
- 📈 **Mandi Price Analytics**: Real-time modal prices and historical price charts fetched from 500+ Indian markets via Agmarknet. Includes AI-driven peak price predictions.
- 🦠 **Vision Disease Diagnostic**: Point-and-shoot leaf photography to instantly diagnose crop infections and receive organic or chemical treatment plans.
- 🏛️ **Government Welfare Finder**: Smart matching engine that recommends central and state-specific subsidy schemes based on farm size and location.
- 📖 **Farm Ledger (Diary)**: Simplified accounting ledger to track input costs, labor wages, and harvest sales, calculating seasonal net profit.
- 👥 **Community Q&A Forum**: Regional discussion boards where farmers ask questions, attach crop images, and receive verified answers.
- 🛒 **Agricultural Marketplace**: Direct listing and purchase of seeds, organic fertilizers, tools, and produce.
- 📄 **Document Vault**: Encrypted cloud vault to securely store land deeds, soil health cards, Aadhaar, and insurance policies.

---

## 🛠️ Tech Stack

- **Frontend**: Next.js 16 (App Router) + Tailwind CSS + Framer Motion (Animations) + Recharts (Data Visualizations)
- **Backend API**: High-performance FastAPI (Python 3.14) with async SQLAlchemy ORM and asyncpg driver
- **Database**: PostgreSQL 15 (Docker) / SQLite (development default backend cache)
- **Caching & Broker**: Redis 7 powering queue workers and API payload caching
- **Automation Testing**: Jest + TypeScript + Selenium WebDriver (Page Object Model pattern)
- **Proxy Server**: Nginx for SSL termination, reverse proxy, and static routing

---

## 📂 System Directory Structure

```
KrishiMitra/
├── backend/                        # FastAPI Python application
│   ├── alembic/                    # DB Schema Migrations
│   ├── app/
│   │   ├── core/                   # Security, JWT, config initialization
│   │   ├── models/                 # SQLAlchemy schemas (users, crops, mandi, ledger)
│   │   ├── routers/                # API controllers (auth, mandi, ai, schemes)
│   │   ├── schemas/                # Pydantic response & validation schemas
│   │   ├── services/               # Weather, SMS (Twilio), Gemini AI services
│   │   └── database.py             # Connection pools and setup
│   ├── requirements.txt            # Python dependencies
│   ├── seed_data.py                # Pre-populates crops, schemes, and 500+ mandi prices
│   └── uvicorn                     # Runner
├── frontend/                       # Next.js Frontend PWA application
│   ├── src/
│   │   ├── app/                    # Next.js routes (auth, dashboard, mandi, ledger)
│   │   ├── components/             # Sidebar, Navbar, and UI widgets
│   │   ├── store/                  # Client-side stores (authStore, appStore)
│   │   ├── lib/                    # API clients and utility classes
│   │   └── i18n/                   # Language translation assets
│   ├── tests/
│   │   └── selenium/               # E2E Automation test suites
│   ├── tailwind.config.ts          # Styling tokens
│   └── package.json                # Dependencies
└── docker-compose.yml              # Standard container composer configuration
```

---

## 🚀 Getting Started & Local Setup

### Prerequisites
- Node.js 20 or higher
- Python 3.11 or higher
- Google Chrome browser (for running E2E automation tests)
- PostgreSQL 15 and Redis (optional if running locally without Docker)

### Option 1: Docker Compose (Recommended)
You can launch the complete ecosystem with a single command:
```bash
# Clone the repository
git clone https://github.com/shaaannn7/KrishiMitra.git
cd KrishiMitra

# Build and start all services
docker compose up --build -d
```
- **Nginx Entrypoint**: `http://localhost`
- **FastAPI API Docs**: `http://localhost/docs`
- **Next.js Frontend**: `http://localhost:3000`

### Option 2: Local Manual Setup

#### 1. Backend Server Setup
Navigate to the `backend/` directory, configure your virtual environment, and install dependencies:
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

Create a `.env` file from the example:
```bash
cp .env.example .env
```

Configure your environment variables:
| Variable | Description | Default |
| :--- | :--- | :--- |
| `DATABASE_URL` | SQLAlchemy Connection URL | `sqlite+aiosqlite:///./krishimitra.db` |
| `REDIS_URL` | Redis endpoint | `redis://localhost:6379/0` |
| `GOOGLE_AI_API_KEY` | Gemini API Key for Diagnostics | `your-api-key` |
| `TWILIO_ACCOUNT_SID`| SMS Dispatch SID | `your-twilio-sid` |

Launch the development server:
```bash
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

#### 2. Frontend Server Setup
Navigate to the `frontend/` directory, install package dependencies, and run the developer server:
```bash
cd ../frontend
npm install

# Run the dev server (configured to proxy API calls to port 8000)
npm run dev
```
Open **[http://localhost:3001](http://localhost:3001)** in your browser.

---

## 🗄️ Database Seeding & Schema Migrations

When altering SQLAlchemy models in `backend/app/models/`, use Alembic to manage database revisions:

```bash
# Activate virtual environment
source backend/venv/bin/activate
cd backend

# Create a new migration revision
alembic revision --autogenerate -m "describe_model_changes"

# Run pending migrations
alembic upgrade head

# Rollback last migration
alembic downgrade -1

# Seed sample data (users, 510+ mandi prices, govt schemes)
python3 seed_data.py
```

---

## 🎨 Design System & Frontend Tokens

KrishiMitra utilizes a customized **Liquid Glassmorphism** design system with a dark forest accent aesthetic.

### CSS Tokens (`frontend/src/app/globals.css`)
```css
:root {
  --bg: #0A0F0D;                         /* Dark background undertone */
  --surface-1: #0F1510;                  /* Card background */
  --surface-2: #141B15;                  /* Input background */
  --border-subtle: rgba(255,255,255,0.06);
  --border-default: rgba(255,255,255,0.09);
  --primary: #10B981;                    /* Neon Emerald Accent */
  --sky: #0EA5E9;                        /* Weather Blue */
  --amber: #F59E0B;                      /* Price Peak Gold */
}
```
- **Haptic Physics**: Interactive elements incorporate `active:scale-[0.97]` spring responses for tactile touch feedback.
- **Dynamic Glows**: Background ambient orbs utilize compositor-only keyframe loops (`animate-float-slow` and `animate-float-reverse`) to prevent CPU reflows.

---

## 🧪 E2E Selenium Test Automation

We use a self-contained Jest + TypeScript Selenium automation project located under `frontend/tests/selenium/`.

### Configuration
The automation framework uses **Selenium Manager** (Selenium 4.6+), which automatically downloads the matching driver version for your system's Google Chrome binary at runtime.

### Running Tests
Navigate to the automation folder and run tests:
```bash
cd frontend/tests/selenium
npm install

# Run the entire test suite in headless mode (default)
npm run test

# Run tests in headed mode (opens physical Chrome window)
HEADLESS=false npm run test
```

---

## 📱 Mobile Native & PWA Strategy

KrishiMitra is built mobile-first and can be packaged or compiled for mobile:
1. **Next.js PWA**: Integrates service workers, offline index files, and a manifest configuration to allow "Add to Home Screen" installations directly from mobile browsers.
2. **Native iOS & Android Proposal**: To expand beyond PWA, we've drafted a comprehensive **Expo Router & React Native** proposal. Refer to our [Native Mobile Strategy Guide](file:///home/shan/Downloads/Projects/KrishiMitra/docs/MOBILE_NATIVE_STRATEGY.md) for layout guidelines, library mapping (`framer-motion` to `react-native-reanimated`), and sensor integrations.

---

## 🔍 Troubleshooting & Common Pitfalls

### Port Conflict on `3000`
- **Problem**: Next.js fails to bind to port `3000` because a docker container or other service (e.g. `open-webui`) is already using it.
- **Solution**: The development server is configured to run on port **`3001`**. Access the client at `http://localhost:3001`.

### ChromeDriver Version Mismatches
- **Problem**: Running tests returns session initialization timeouts.
- **Solution**: Uninstall the local static `chromedriver` package (`npm uninstall chromedriver`) to let **Selenium Manager** resolve the matching driver dynamically for Chrome.

### Hydration Mismatch Warnings
- **Problem**: Next.js throws `Hydration failed because the initial UI does not match...` due to checking localStorage language settings on mount.
- **Solution**: The app uses mounting hydration checks (`const [mounted, setMounted] = useState(false)`) inside `providers.tsx` to delay locale-dependent render passes until client-side hydration is complete.
