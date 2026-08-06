# KrishiMitra Architecture Documentation 🏛️

This document describes the high-level system architecture, design decisions, data flow, scaling practices, security configurations, and AI integration systems for the **KrishiMitra** farmer super-app.

---

## 🏗️ System Overview & Topology

**KrishiMitra** utilizes a micro-service inspired, Docker-orchestrated multi-tier web application architecture. It is built to serve thousands of concurrent agricultural workers in high-latency, low-bandwidth geographic environments.

```
                  ┌───────────────────────┐
                  │   Mobile/Web Client   │
                  │   (Next.js React PWA) │
                  └───────────┬───────────┘
                              │
                              │ HTTP / WebSocket (Port 80/443)
                              ▼
                  ┌───────────────────────┐
                  │      Nginx Proxy      │
                  │      (SSL Termination)│
                  └─────┬───────────┬─────┘
                        │           │
           /api/v1/*    │           │ /_next/* (Static assets)
        ┌───────────────┘           └──────────────┐
        ▼                                          ▼
┌─────────────────────────┐               ┌─────────────────────────┐
│     FastAPI Backend     │               │     Next.js Frontend    │
│  (Python 3.11 Runtime)  │               │   (Node.js Serverless)  │
└─────┬─────────────┬─────┘               └─────────────────────────┘
      │             │
      │             │  Redis Cache / PubSub
      │             ▼
      │      ┌──────────────┐
      │      │  Redis Cache │ <====== [Agmarknet API Cache]
      │      └──────────────┘         [Weather API Cache]
      │
      ▼ (PostgreSQL Async Dialect)
┌──────────────┐
│  PostgreSql  │ <====== [Welfare Schemes Database]
│  15 Database │         [Mandi Price Time-Series]
└──────────────┘         [User Document Assets]
```

---

## 🎨 Frontend Architecture

The **Next.js 15 (React)** frontend serves as a responsive Progressive Web App (PWA) configured for mobile-first user interfaces.

* **Key Pillars**:
  * **PWA & Offline Capability**: Uses `next-pwa` to cache index assets, critical icons, and crop diagnostics pages, allowing local access during field connectivity dropouts.
  * **Internationalization (i18n)**: Implements client-side translation layers across 10 Indian vernacular dialects, switching contexts reactively based on the user's configuration in the backend DB.
  * **State Management**: Uses **Zustand** for global application variables (e.g. user authentication, active cart, and profile context).
  * **Data Fetching & Caching**: **TanStack Query (React Query)** is configured for caching network responses (e.g. Mandi trends and weather alerts) to reduce repeated API calls.

---

## ⚙️ Backend Architecture

The backend is a **FastAPI** application designed around async database operations and low-overhead processing.

* **Key Components**:
  * **Asynchronous Execution Loop**: Utilizing `asyncpg` and SQLAlchemy's async driver to prevent I/O blocking during high database read volumes (such as Mandi price queries).
  * **Rate Limiting & Protection**: Integrated with `slowapi` using Token Bucket rate limiters backed by the Redis store to mitigate API abuse.
  * **Logging and Observability**: Configured with `loguru` capturing request metrics, database latency (via SQLAlchemy events), and API failures.

---

## 🧠 AI & Vision Integration Systems

KrishiMitra embeds advanced artificial intelligence directly into the agricultural workflow:

```
┌──────────────┐         Upload Image          ┌─────────────────┐
│  PWA Client  │ ────────────────────────────> │ Vision Endpoint │
└──────────────┘                               └────────┬────────┘
       ▲                                                │
       │                                                │ Send to LLM
       │ Output diagnosis, treatments, chemical details │ with prompt context
       └─────────────────────────────────────────      ▼
                                               ┌─────────────────┐
                                               │ OpenAI/Gemini/  │
                                               │ Anthropic API   │
                                               └─────────────────┘
```

1. **Vision-based Pest & Disease Detection**:
   - The user uploads a leaf/crop image via `/api/v1/ai-assistant/disease-detection`.
   - The image is safely uploaded to a secure, private S3 bucket.
   - The Vision endpoint invokes Google Gemini or OpenAI GPT-4o-vision. The LLM is provided with strict system instructions (few-shot prompting) to return structured JSON containing:
     * Crop Type
     * Disease/Pest Identification
     * Confidence Score (0.0 - 1.0)
     * Severity Rating (Mild / Moderate / Severe)
     * Biological Remedies & Chemical Treatments (along with safety guidelines)
2. **Regional AI Agbot**:
   - Accessible via `/api/v1/ai-assistant/chat`, leveraging the Google Gemini API to respond to queries in 10 different Indian languages.
   - User context (e.g., location, soil type, crops grown, and local weather) is injected into the LLM system prompt to provide tailored regional advice.

---

## 💾 Caching & Background Processing Strategy

* **Caching Layer (Redis)**:
  * **Agmarknet Mandi Price Cache**: Mandi price records are updated once daily, but queried frequently. These queries are cached in Redis with a Time-To-Live (TTL) of 12 hours.
  * **Weather Alert Cache**: Weather forecasts from OpenWeatherMap are cached for 30 minutes (1800s) matching location coordinates, which saves API costs and reduces network latency.
  * **Session Cache**: Authenticated user sessions and OTP limits are stored directly in Redis.
* **Background Tasks (Celery & APScheduler)**:
  * **Twilio SMS Dispatch**: Automated alerts (e.g., watering alerts and frost warnings) are dispatched to Celery worker threads to prevent blocking HTTP threads.
  * **Agmarknet API Scraper**: Cron jobs run nightly to scrape Agmarknet CSVs/APIs, calculate daily price trends, and update the `mandi_prices` database table.

---

## 🔐 Security Architecture & Compliance

1. **OTP-based Passwordless Authentication**:
   - Removes password complexity. Farmers authenticate using their mobile phone numbers via a temporary 6-digit OTP code sent via Twilio/SMS.
   - OTP codes are hashed in the DB, valid for 5 minutes, and capped at a maximum of 3 validation attempts to prevent brute force attacks.
2. **JWT Security & Token Lifespan**:
   - Access tokens have a 24-hour expiration (`ACCESS_TOKEN_EXPIRE_MINUTES = 1440`).
   - Refresh tokens are securely stored in client-side HttpOnly cookies with a 30-day lifespan.
3. **Data Protection & Encryption**:
   - Sensitive documents (e.g., land records and Aadhaar cards) uploaded to the Document Vault are encrypted at rest using AES-256 before storage on Amazon S3.
   - File retrieval endpoints use S3 Pre-signed URLs with a short 15-minute expiration period.
