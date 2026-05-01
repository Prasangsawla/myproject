# PharmaConnect HCP CRM — AI-First Interaction Logging System

## Overview
An AI-powered CRM for pharmaceutical field representatives to log Healthcare Professional (HCP) interactions. The centerpiece is the **Log Interaction Screen** — a dual-mode interface supporting both structured form entry and a conversational AI chat powered by LangGraph + Groq.

## Architecture

```
┌────────────────────────────────────────────────────────────┐
│                    React Frontend (Port 3000)               │
│  Redux Store → LogInteractionScreen (Form | Chat modes)    │
└────────────────────┬───────────────────────────────────────┘
                     │ REST API
┌────────────────────▼───────────────────────────────────────┐
│                 FastAPI Backend (Port 8000)                  │
│   /api/interactions  /api/hcp  /api/chat                   │
└────────────────────┬───────────────────────────────────────┘
                     │
┌────────────────────▼───────────────────────────────────────┐
│              LangGraph Agent Pipeline                        │
│  conversation_node (gemma2-9b-it)                          │
│       ↓ [if ready_to_save]                                 │
│  summarize_node (llama-3.3-70b-versatile)                  │
└────────────────────┬───────────────────────────────────────┘
                     │
┌────────────────────▼───────────────────────────────────────┐
│               PostgreSQL Database                            │
│   hcps table + interactions table                          │
└────────────────────────────────────────────────────────────┘
```

## Tech Stack
| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + TypeScript + Redux Toolkit |
| Styling | CSS Modules · Google Inter font |
| Backend | Python 3.12 · FastAPI 0.111 |
| AI Agent | LangGraph 0.1 · StateGraph workflow |
| Primary LLM | Groq `gemma2-9b-it` (conversational extraction) |
| Summary LLM | Groq `llama-3.3-70b-versatile` (rich summarization) |
| Database | PostgreSQL 16 · SQLAlchemy 2.0 + Alembic |
| Container | Docker Compose |

## Quick Start

### 1. Prerequisites
- Docker & Docker Compose
- Groq API key (free at https://console.groq.com)

### 2. Configure Environment
```bash
cd backend
cp .env.example .env
# Edit .env — set GROQ_API_KEY=gsk_your_key_here
```

### 3. Run with Docker Compose
```bash
docker-compose up --build
```

### 4. Apply Migrations
```bash
docker-compose exec backend alembic upgrade head
```

Visit `http://localhost:3000` — the app will have 5 sample HCPs pre-loaded.

---

## Log Interaction Screen — Feature Guide

### Mode 1: Structured Form
Step-by-step form with:
- **HCP Selector** — dropdown with pre-loaded HCP database
- **Interaction Type** — icon buttons (In Person / Phone / Virtual / Email / Conference)
- **Date & Time + Location** — datetime picker + free text
- **Products Discussed** — pill toggle buttons for product portfolio
- **Topics Covered** — multi-select topic tags
- **Samples Provided** — product + quantity tracker with add/remove
- **Outcome** — color-coded outcome selector (Positive / Neutral / Negative / Follow-up Required)
- **Notes + Next Steps** — free text areas
- **Follow-up Date** — date picker

### Mode 2: AI Chat (LangGraph)
Conversational interface where reps can describe interactions naturally:

> *"I met Dr. Sharma today at AIIMS around 2pm. We discussed Cardivex 20mg dosing protocols, she had concerns about the titration schedule. Gave her 10 samples. She's considering prescribing but wants more efficacy data first. I'll send a clinical study paper by EOW."*

The LangGraph agent:
1. Extracts all structured data from natural language (`gemma2-9b-it`)
2. Asks clarifying questions if information is missing
3. Confirms extracted fields with the user
4. Generates a professional AI summary (`llama-3.3-70b-versatile`)
5. Presents a "Save to CRM" banner when ready

---

## LangGraph Agent Design

```python
# State definition
class AgentState(TypedDict):
    messages: List[BaseMessage]      # Full conversation history
    hcp_id: Optional[int]            # Pre-selected HCP context
    extracted_data: Optional[dict]   # Parsed interaction fields
    ready_to_save: bool              # Confirmation flag
    iteration_count: int             # Loop guard

# Graph topology
conversation_node → [conditional] → summarize_node → END
                                  → END
```

The agent embeds structured data in `<interaction_data>` XML tags within responses, which the backend strips and parses before sending clean text to the frontend.

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/hcp` | List all HCPs |
| GET | `/api/hcp/{id}` | Get HCP details |
| GET | `/api/hcp/search/{query}` | Search HCPs |
| POST | `/api/interactions` | Create interaction |
| GET | `/api/interactions` | List interactions (filterable by hcp_id) |
| GET | `/api/interactions/{id}` | Get interaction |
| PUT | `/api/interactions/{id}` | Update interaction |
| POST | `/api/chat/message` | Send chat message to LangGraph agent |
| POST | `/api/chat/generate-summary` | Generate AI summary from notes |

---

## Database Schema

### `hcps`
| Column | Type | Notes |
|--------|------|-------|
| id | SERIAL PK | |
| name | VARCHAR(200) | Required |
| specialty | VARCHAR(100) | Cardiology, Oncology, etc. |
| institution | VARCHAR(200) | Hospital/clinic name |
| territory | VARCHAR(100) | Sales territory |
| npi | VARCHAR(20) UNIQUE | National Provider Identifier |
| prescriber_tier | VARCHAR(10) | A/B/C or 1/2/3 |

### `interactions`
| Column | Type | Notes |
|--------|------|-------|
| id | SERIAL PK | |
| hcp_id | INTEGER FK | → hcps.id |
| interaction_type | ENUM | in_person/phone/virtual/email/conference |
| interaction_date | TIMESTAMPTZ | |
| products_discussed | JSON | Array of product names |
| topics_covered | JSON | Array of topic strings |
| samples_provided | JSON | Array of {product, quantity} |
| outcome | ENUM | positive/neutral/negative/follow_up_required |
| ai_summary | TEXT | LLM-generated professional summary |
| sentiment_score | INTEGER | 1-10 scale |

---

## Obtaining a Groq API Key
1. Visit https://console.groq.com
2. Sign up for a free account
3. Navigate to API Keys → Create new key
4. Copy key starting with `gsk_...`
5. Paste into `backend/.env` as `GROQ_API_KEY=gsk_...`

Free tier includes ~14,400 requests/day on `gemma2-9b-it`.
