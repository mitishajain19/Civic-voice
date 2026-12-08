# CivicVoice — AI-Powered Public Grievance Intelligence System

> **“Every Complaint Has a Story. AI Finds the Pattern.”**

CivicVoice is an end-to-end, competition-ready **AI-Powered Public Grievance Intelligence Platform** that transforms multilingual citizen complaints into actionable citywide intelligence.

Unlike traditional ticketing systems that evaluate complaints independently, CivicVoice synthesizes hundreds or thousands of complaints collectively using **Multilingual NLP**, **384-dimensional dense semantic embeddings**, **HDBSCAN density-based clustering**, **CivicPulse velocity anomaly detection (Z-scores)**, **Google Maps geographic intelligence**, and **ReportLab automated PDF directive generation**.

---

## 1. System Architecture & Differentiators

```mermaid
graph TD
    A[Citizen Grievance Submission<br/>Hindi / Hinglish / English] --> B[Browser Geolocation API<br/>+ Google Geocoding]
    B --> C[FastAPI Backend Engine]
    C --> D[Unified NLP Pipeline]
    D --> D1[Unicode Normalization & Negation Preservation]
    D --> D2[Script & Language Detection]
    D --> D3[Multilingual TF-IDF Classifier: 10 Civic Domains]
    D --> D4[Named Entity Recognition: Places, Durations, Infra]
    D --> D5[384D Dense Semantic Embedding Projection]
    D --> D6[Explainable Urgency & Hazard Scorer]
    D5 --> E[(PostgreSQL / pgvector / SQLite)]
    E --> F[HDBSCAN Semantic Complaint Clustering]
    E --> G[CivicPulse Velocity Anomaly Detector: Z-scores]
    E --> H[Spatial Google Maps Visualizer]
    E --> I[ReportLab PDF Executive Compiler]
    F --> J[React + TypeScript + Tailwind Command Center]
    G --> J
    H --> J
    I --> J
```

---

## 2. Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide React, Recharts, React Router DOM |
| **Backend** | Python 3.13, FastAPI, Uvicorn, Pydantic v2, SQLAlchemy, Requests |
| **NLP & ML** | Multilingual Semantic Embeddings (384D), Calibrated Logistic Regression, HDBSCAN / DBSCAN, c-TF-IDF / BERTopic, Regex NER, Sentiment & Explainable Urgency Scoring |
| **Geographic** | Browser Geolocation API, Google Maps JavaScript API (`@googlemaps/js-api-loader`), Google Geocoding API |
| **Database** | PostgreSQL + pgvector ready (with zero-dependency SQLite fallback for instant evaluation) |
| **Reporting** | ReportLab 5.1 (Automated publication-grade PDF generation) |

---

## 3. Five Core Competition Demonstration Workflows

### 1. Cross-Lingual Semantic Equivalence Demonstration
Submit these 5 distinct variations across English, Hindi, and Hinglish:
1. `Hamare area mein paani nahi aa raha.`
2. `There is no water supply.`
3. `Paani ki supply band hai since yesterday.`
4. `Water supply has stopped in our locality.`
5. `Hamare yahan 3 din se water nahi aa raha.`

*Result*: CivicVoice computes **cosine similarity > 0.99** between English, Hindi, and Hinglish equivalents, automatically categorizing all of them under **Water Supply Disruption** and associating them with **CL-005**.

### 2. Automatic Location Detection with Google Maps
- Citizen opens `/submit`.
- Browser requests Geolocation permission.
- Latitude & Longitude are automatically captured.
- Coordinates are reverse geocoded into a human-readable street address (`Vijay Nagar, Indore, MP`).
- Interactive Google Map displays a draggable marker. Citizen can drag the pin to adjust exact coordinates before submission.

### 3. CivicPulse Velocity Anomaly Detection (Spike Detection)
- Detects that **Water Supply** complaints in **Vijay Nagar** surged from **12 complaints** (previous 7-day rolling baseline) to **86 complaints** (current 7 days).
- Computes **Z-score = 3.2 (+616% acceleration)**.
- Triggers a **Critical Spike Alert** with supporting complaint evidence and an automated dispatch directive.

### 4. Admin Geographic Intelligence Map
- Accessible at `/geo`.
- Renders all 1,200+ complaint markers across Indore.
- Markers are color-coded by urgency:
  - 🔴 **Red**: Critical safety hazard (live sparking transformer, open manhole)
  - 🟠 **Orange**: High urgency (total water disruption > 3 days)
  - 🟡 **Amber**: Medium urgency (potholes, streetlights)
  - 🟢 **Green**: Routine / low urgency
- Clicking any marker opens an interactive detail modal with complaint text, category, department, and coordinates.

### 5. Automated PDF Directive Generation
- Accessible at `/reports`.
- Generates an official, publication-grade executive PDF report using ReportLab containing executive summaries, category charts, cluster breakdowns, and strategic directives.

---

## 4. Getting Started & Running Locally

### Prerequisites
- Python 3.10+ (Python 3.13 tested)
- Node.js 18+ & npm

### Quick Start: Both Services

#### 1. Backend (FastAPI on Port 8000)
```bash
cd backend
python3 -m pip install -r requirements.txt
python3 -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```
*Note: On first startup, the backend automatically seeds 1,200 realistic Indore civic complaints with 14 clusters and CivicPulse anomalies.*

#### 2. Frontend (Vite on Port 5173)
```bash
cd frontend
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```
Open [http://127.0.0.1:5173](http://127.0.0.1:5173) in your browser.

---

## 5. Google Maps Configuration

In `frontend/.env`:
```env
VITE_GOOGLE_MAPS_API_KEY="YOUR_GOOGLE_MAPS_API_KEY"
```

In `backend/.env`:
```env
GOOGLE_MAPS_API_KEY="YOUR_GOOGLE_MAPS_API_KEY"
```

**Required Google Cloud APIs**:
1. Maps JavaScript API
2. Geocoding API
3. Places API (New)

*Note: If no Google Maps API key is configured, CivicVoice automatically activates its built-in Smart City Vector Map Engine, ensuring 100% functionality without configuration blocking.*

---

## 6. Default Demo Credentials

- **Chief City Intelligence Officer (Admin)**:
  - Email: `admin@civicvoice.gov.in`
  - Password: `admin123`
- **Citizen Demo User**:
  - Email: `citizen@civicvoice.gov.in`
  - Password: `citizen123`

---

## 7. Folder Structure

```
civicvoice/
├── backend/
│   ├── app/
│   │   ├── api/             # REST Routers (auth, complaints, nlp, clusters, analytics, geo, civicpulse, reports, demo)
│   │   ├── core/            # Config, database engine, JWT & security
│   │   ├── models/          # SQLAlchemy ORM (User, Complaint, Cluster, IssueAlert, Report)
│   │   ├── schemas/         # Pydantic validation schemas
│   │   ├── nlp/             # Modular NLP engine (preprocessing, language, classification, sentiment, NER, embeddings, similarity, clustering, topics, urgency, anomaly)
│   │   ├── services/        # Geo geocoding, ReportLab PDF generator, 1200+ seed generator
│   │   └── main.py          # FastAPI application & startup hook
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/      # Navbar, Footer, GoogleMapComponent (with Geolocation)
│   │   ├── pages/           # 7 complete pages (Landing, Submit, Dashboard, AI Center, Geo, CivicPulse, Reports, Track, Login)
│   │   ├── services/        # Backend API client
│   │   ├── types/           # TypeScript data models
│   │   ├── App.tsx          # Router layout
│   │   └── index.css        # Dark theme styling & glassmorphism
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.js
└── README.md
```
