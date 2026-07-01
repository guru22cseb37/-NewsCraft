# NewsCraft

NewsCraft is an AI-powered pipeline that turns a bare topic or a full-length article into a
concise, SEO-optimized news brief — headline, summary, keywords, SEO title, meta description,
category, readability score, and a confidence-scored fact-check pass — using the Claude API.

- **Frontend:** React 18 (Vite) + Tailwind CSS
- **Backend:** FastAPI (Python 3.11+) + the `anthropic` SDK
- **AI:** Claude (`claude-sonnet-4-6`), with a structured-JSON system prompt, three few-shot
  examples, and an optional second-pass fact-verification call

---

## 1. Architecture

```
┌──────────────────────┐        POST /api/v1/generate         ┌───────────────────────────┐
│                       │ ────────────────────────────────────▶│                            │
│   React (Vite) SPA    │                                       │   FastAPI backend          │
│   - InputPanel        │        JSON: headline, summary,       │   - Pydantic validation    │
│   - ResultCard        │◀──────  keywords, seo_title,           │   - Rate limiting (slowapi)│
│   - HistoryPanel      │         confidence_score, etc.         │   - CORS                   │
│   (localStorage)      │                                       │                            │
└──────────────────────┘                                       └─────────────┬──────────────┘
                                                                                │
                                                                                │ claude_client.py
                                                                                ▼
                                                          ┌──────────────────────────────────┐
                                                          │   Anthropic Claude API            │
                                                          │   1) Generate brief (JSON)        │
                                                          │   2) Verify summary (2nd pass,     │
                                                          │      skippable via query param)   │
                                                          └──────────────────────────────────┘
                                                                                │
                                                                                ▼
                                                          ┌──────────────────────────────────┐
                                                          │   readability.py (local, textstat) │
                                                          │   Flesch Reading Ease + grade level│
                                                          └──────────────────────────────────┘
```

---

## 2. Prerequisites

- **Node.js** 18+ and npm (frontend)
- **Python** 3.11+ and pip (backend)
- An **Anthropic API key** — https://console.anthropic.com/settings/keys

---

## 3. Local installation

### 3.1 Backend

**macOS / Linux**
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # then edit .env and paste your real ANTHROPIC_API_KEY
uvicorn app.main:app --reload
```

**Windows (PowerShell)**
```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env      # then edit .env and paste your real ANTHROPIC_API_KEY
uvicorn app.main:app --reload
```

The backend starts on `http://localhost:8000`. Visit `http://localhost:8000/docs` for the
interactive Swagger UI, or `http://localhost:8000/api/v1/health` for a health check.

### 3.2 Frontend

Same commands on all platforms:
```bash
cd frontend
npm install
cp .env.example .env         # macOS/Linux — on Windows use: copy .env.example .env
npm run dev
```

The frontend starts on `http://localhost:5173` and expects the backend at the URL set in
`VITE_API_BASE_URL` (defaults to `http://localhost:8000`).

### 3.3 Running backend tests

```bash
cd backend
pytest -v
```

Tests mock the Claude client entirely, so no API calls or costs are incurred while testing.

---

## 4. Environment variables

### Backend (`backend/.env`)

| Variable | Required | Default | Description |
|---|---|---|---|
| `ANTHROPIC_API_KEY` | Yes | — | Your Anthropic API key |
| `ALLOWED_ORIGINS` | No | `http://localhost:5173` | Comma-separated list of allowed CORS origins |
| `CLAUDE_MODEL` | No | `claude-sonnet-4-6` | Model used for generation |
| `MAX_INPUT_CHARS` | No | `20000` | Max characters accepted in `content` |
| `MIN_INPUT_CHARS` | No | `20` | Min characters accepted in `content` |
| `RATE_LIMIT` | No | `10/minute` | slowapi rate limit applied to `/api/v1/generate` per IP |
| `ENVIRONMENT` | No | `development` | Informational only |

### Frontend (`frontend/.env`)

| Variable | Required | Default | Description |
|---|---|---|---|
| `VITE_API_BASE_URL` | No | `http://localhost:8000` | Base URL of the backend API |

---

## 5. API documentation

### `POST /api/v1/generate`

Query params:
- `skip_verification` (boolean, default `false`) — skip the second-pass fact-check call for
  lower latency/cost.

Request body:
```json
{
  "input_type": "topic" | "article",
  "content": "string, 20–20000 chars"
}
```

Response `200 OK`:
```json
{
  "headline": "string",
  "summary": "string",
  "keywords": ["string", "..."],
  "seo_title": "string, max 60 chars",
  "meta_description": "string, max 160 chars",
  "category": "Politics | Business | Technology | Health | Science | Sports | Entertainment | World | Environment | Other",
  "readability_score": { "flesch_reading_ease": 0.0, "grade_level": "string" },
  "confidence_score": 0.0,
  "fact_check_flags": ["string"],
  "generated_at": "ISO 8601 timestamp"
}
```

Error responses (always this shape):
```json
{ "error": true, "message": "string", "code": "VALIDATION_ERROR | AI_PROVIDER_ERROR | RATE_LIMIT | SERVER_ERROR" }
```

| Code | HTTP status | Meaning |
|---|---|---|
| `VALIDATION_ERROR` | 422 | Input missing, empty, or outside the char-length bounds |
| `AI_PROVIDER_ERROR` | 502 | Claude API failed after retries, or returned unparsable output |
| `RATE_LIMIT` | 429 | Too many requests from this IP |
| `SERVER_ERROR` | 500 | Unexpected server error |

### `GET /api/v1/health`

Returns `{"status": "ok"}`. Used as the Render health check path.

---

## 6. Deployment

### 6.1 Backend → Render

1. Push this repo to GitHub/GitLab.
2. In Render, create a **new Web Service** pointing at the repo, root directory `backend`.
3. **Build command:** `pip install -r requirements.txt`
4. **Start command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. **Environment variables:** add `ANTHROPIC_API_KEY`, `ALLOWED_ORIGINS` (set this to your
   Vercel frontend URL once deployed), and optionally `CLAUDE_MODEL`, `MAX_INPUT_CHARS`,
   `MIN_INPUT_CHARS`, `RATE_LIMIT`.
6. **Health check path:** `/api/v1/health`

### 6.2 Frontend → Vercel

1. Import the repo into Vercel, set the project root to `frontend`.
2. **Build command:** `npm run build`
3. **Output directory:** `dist`
4. **Environment variable:** `VITE_API_BASE_URL` = your Render backend URL (e.g.
   `https://newscraft-api.onrender.com`).
5. **Custom domain:** add it under Project → Settings → Domains. If you use a custom domain
   for the frontend, remember to update `ALLOWED_ORIGINS` on the Render backend to match it
   exactly (including `https://`), or CORS requests will be rejected.

---

## 7. Cost & rate-limit considerations

- Each `/api/v1/generate` call makes **one or two** Claude API calls: the primary generation
  call, plus an optional second-pass verification call (skippable via `skip_verification=true`).
  Skipping verification roughly halves per-request token cost and latency, at the cost of a
  less thorough fact-check pass.
- The backend rate-limits `/api/v1/generate` to `RATE_LIMIT` (default 10 requests/minute per
  IP) via `slowapi`, which caps worst-case Claude API spend from any single client.
- Retries (max 2, exponential backoff) only re-fire on transient failures (429s, connection
  errors, 5xx) — client errors (4xx other than 429) fail fast rather than burning extra calls.
- `MAX_INPUT_CHARS` bounds the size (and therefore token cost) of any single request.

---

## 8. Screenshots

*(Add screenshots of the input panel, a generated result card, and dark mode here before
publishing.)*

- `docs/screenshot-input.png`
- `docs/screenshot-result.png`
- `docs/screenshot-dark-mode.png`

---

## 9. Project structure

```
newscraft/
├── frontend/     React (Vite) + Tailwind SPA
├── backend/      FastAPI service + Claude integration
├── README.md
└── .gitignore
```

See `backend/app/prompts/` for the system prompt, few-shot examples, and user-prompt template
used for generation — these are the core of NewsCraft's prompt engineering and are kept as
standalone, importable Python modules for easy iteration and testing.
