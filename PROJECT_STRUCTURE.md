# CivicVoice — Complete Project Structure & Organization

This document details the complete file tree and architectural organization of **CivicVoice**.

```
civicvoice/
├── start.sh                 # 🚀 One-click script to run Backend & Frontend simultaneously
├── run_backend.sh           # 🐍 One-click script to run FastAPI backend only (Port 8000)
├── run_frontend.sh          # ⚡ One-click script to run React+Vite frontend only (Port 5173)
├── README.md                # 📖 Complete documentation, architecture & competition guide
├── PROJECT_STRUCTURE.md     # 📂 This file (tree breakdown & module catalog)
│
├── backend/                 # 🐍 Python FastAPI Backend & NLP Engine
│   ├── .env                 # Environment variables (configured for local SQLite zero-setup)
│   ├── .env.example         # Template for environment configuration
│   ├── requirements.txt     # Python dependencies (FastAPI, SQLAlchemy, scikit-learn, etc.)
│   ├── civicvoice.db        # SQLite database pre-seeded with 1200+ complaints across Indore
│   ├── generated_reports/   # Directory storing dynamically generated ReportLab PDF files
│   └── app/
│       ├── main.py          # FastAPI application entrypoint with CORS & API routing
│       │
│       ├── api/             # REST API Endpoint Routers
│       │   ├── auth.py          # Login, Register, JWT token generation
│       │   ├── complaints.py    # Complaint submission, listing, filtering & search
│       │   ├── clusters.py      # Semantic clusters & recurring issue endpoints
│       │   ├── geo.py           # Geographic map coordinates, heatmap & filters
│       │   ├── civicpulse.py    # Temporal anomaly & sudden spike detection (Z-scores)
│       │   ├── nlp.py           # Direct NLP analysis & cross-lingual similarity testing
│       │   ├── topics.py        # Dynamic topic extraction & keyword discovery
│       │   ├── analytics.py     # Administrative dashboard statistics & charts
│       │   ├── reports.py       # PDF directive generator & download endpoints
│       │   └── demo.py          # 1-click competition demo resets & scenario triggers
│       │
│       ├── core/            # Core Infrastructure & Configuration
│       │   ├── config.py        # Pydantic environment settings
│       │   ├── database.py      # SQLAlchemy session factory & database engine
│       │   └── security.py      # Passlib bcrypt password hashing & PyJWT tokens
│       │
│       ├── models/          # SQLAlchemy ORM Database Models
│       │   ├── user.py          # User & Administrator accounts
│       │   ├── complaint.py     # Complaints with NLP attributes & Geo-coordinates
│       │   ├── cluster.py       # Grouped semantic clusters
│       │   ├── alert.py         # CivicPulse velocity alerts
│       │   └── report.py        # Generated executive PDF reports
│       │
│       ├── nlp/             # Native Multilingual NLP & Machine Learning Engine
│       │   ├── pipeline.py            # Unified NLP pipeline coordinator
│       │   ├── preprocessing.py       # Unicode normalization & Hinglish cleaner
│       │   ├── language_detection.py  # Hindi / Hinglish / English script detector
│       │   ├── embeddings.py          # 384D dense semantic vector projection
│       │   ├── classification.py      # Multilingual 10-domain civic classifier
│       │   ├── similarity.py          # Vector cosine similarity matching (>0.99)
│       │   ├── clustering.py          # HDBSCAN / DBSCAN density clustering
│       │   ├── topic_modeling.py      # c-TF-IDF / BERTopic topic modeler
│       │   ├── sentiment.py           # Lexicon & rule-based sentiment scorer
│       │   ├── urgency.py             # Hazard, emergency & safety priority scorer
│       │   ├── ner.py                 # Named Entity Recognizer (locations, times)
│       │   └── anomaly_detection.py   # Statistical rolling Z-score spike detector
│       │
│       ├── schemas/         # Pydantic v2 Request/Response Validation Schemas
│       │   ├── auth.py, complaint.py, cluster.py, nlp.py, alert.py, report.py, analytics.py
│       │
│       └── services/        # Business Logic Services
│           ├── geo_service.py     # Distance calculations, bounding box & geocoding
│           ├── report_service.py  # ReportLab PDF executive compiler & layout builder
│           └── seed_service.py    # Database seeder (realistic Indore civic dataset)
│
└── frontend/                # ⚡ React 18 + TypeScript + Vite + Tailwind CSS
    ├── index.html           # HTML template with dark theme and typography
    ├── package.json         # NPM scripts and dependencies (Framer Motion, Recharts, Lucide, Maps)
    ├── vite.config.ts       # Vite config with path aliases (`@/`) and backend proxy
    ├── tailwind.config.js   # Tailwind custom palette & glassmorphism utilities
    ├── postcss.config.js    # PostCSS configuration
    ├── tsconfig.json        # TypeScript configuration
    ├── .env                 # Frontend environment settings (Vite port & API URL)
    ├── .env.example         # Environment template
    │
    └── src/
        ├── main.tsx         # React DOM entrypoint
        ├── App.tsx          # React Router setup & global navigation layout
        ├── index.css        # Tailwind directives, custom glass scrollbar & glow utilities
        ├── vite-env.d.ts    # Vite environment type declarations
        │
        ├── types/           # TypeScript interface definitions
        │   └── index.ts         # User, Complaint, Cluster, Alert, Map & NLP types
        │
        ├── services/        # API Client Service
        │   └── api.ts           # Axios/Fetch client connecting to FastAPI backend
        │
        ├── components/      # Reusable UI Components
        │   ├── Navbar.tsx             # Responsive header with navigation & live status
        │   ├── Footer.tsx             # Application footer with links & status badges
        │   └── GoogleMapComponent.tsx # Interactive Google Map / Leaflet fallback component
        │
        └── pages/           # High-Aesthetic Dashboard & Application Pages
            ├── LandingPage.tsx                # Hero presentation, metrics & competition pitch
            ├── ComplaintPortalPage.tsx        # Citizen submission form with live GPS & NLP preview
            ├── TrackComplaintPage.tsx         # Citizen grievance status tracker with timeline
            ├── AdminDashboardPage.tsx         # Executive command center with Recharts analytics
            ├── GeographicIntelligencePage.tsx # Fullscreen interactive complaint map & heatmaps
            ├── CivicPulsePage.tsx             # Velocity spike detector & emerging crisis alerts
            ├── AIIntelligenceCenterPage.tsx   # Live multilingual NLP tester & semantic clusterer
            ├── ReportGenerationPage.tsx       # 1-Click executive PDF directive generator
            └── LoginPage.tsx                  # Citizen and official authentication portal
```
