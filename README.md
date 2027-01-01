# CampusCycle — Smart Bicycle Demand Intelligence

**Understand demand. Explore patterns. Predict smarter.**

CampusCycle is a bicycle-sharing analytics platform that explores historical rental demand, estimates hourly rentals with machine learning, and answers questions about the project through a retrieval-based assistant.

## Live deployment

- **Web app:** https://claude.ai/chat/a20c1e56-6fd5-3ac4-8a2e-3583d45d94c9 (Vercel)
- **API health:** https://campuscycle-production-fc16edaa.up.railway.app/api/health (Railway)

## Problem statement

Bicycle-sharing demand changes with the hour, weather, season and calendar. Operators need to understand these patterns to plan ahead. CampusCycle explores them in historical data and estimates hourly demand for a chosen scenario.

It analyses historical data only. It does not show live bicycle or station availability.

## Dataset

[Bike Sharing Demand (Kaggle)](https://www.kaggle.com/c/bike-sharing-demand): 10,886 hourly records from 2011–2012 in `data/train.csv`. The target is `count`. `casual` and `registered` are excluded from the model because they add up to `count`.

## Features

- **Dashboard:** key figures and demand by hour, weekday, month, season and weather.
- **Explore Data:** search, filter, sort and export records.
- **Demand Insights:** filtered summaries and a weekday-by-hour heatmap.
- **Prediction Studio:** hourly rental estimate for selected conditions.
- **AI Assistant:** answers from the project documents, with sources.

## Architecture

```text
React + Vite (Vercel) --HTTP/JSON--> FastAPI (Railway)
                                       |-- Pandas analytics  <- data/train.csv
                                       |-- Linear Regression <- campuscycle_model.pkl
                                       `-- LangGraph + FAISS <- rag/documents/
```

The assistant uses FastEmbed (`BAAI/bge-small-en-v1.5`) for retrieval. It returns prepared or extracted text, not text written by a language model.

| Folder / file | Contents |
|---|---|
| `backend/app/` | FastAPI application |
| `backend/rag/` | Retrieval assistant and FAISS index |
| `frontend/` | React application |
| `notebooks/` | Data cleaning, EDA and modelling |
| `rag/documents/` | Knowledge base |
| `docs/` | Project report and evaluation output |
| `app.py` | Backend entry point for deployment |

## Setup

Requires Python 3.12, Node.js 22 and Git. Run from the repository root.

### Backend

```bash
git clone https://github.com/RridaFfatima/CampusCycle.git
cd CampusCycle
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app:app --reload
```

The API runs at `http://127.0.0.1:8000`. The first assistant question downloads the embedding model.

### Frontend (second terminal)

```bash
cd frontend
npm ci
npm run dev
```

The app runs at `http://localhost:5173`.

### Environment variables

| Variable | Where | Value |
|---|---|---|
| `VITE_API_URL` | Frontend | Backend URL ending in `/api` (see `frontend/.env.example`) |
| `ALLOWED_ORIGINS` | Backend | Comma-separated frontend URLs; defaults to localhost |

### Rebuild the assistant index

After editing `rag/documents/`:

```bash
python -c "from backend.rag.vector_store import create_vector_store; create_vector_store()"
```

## API

Interactive documentation is at `/docs`.

| Method and path | Purpose |
|---|---|
| `GET /api/health` | Service status |
| `GET /api/summary` | Key figures |
| `GET /api/analytics/{name}` | `hourly`, `weekday`, `monthly`, `season`, `weather`, `workingday`, `heatmap`, `temperature`, `humidity`, `monthly-season`, `correlation` |
| `GET /api/records` | Filtered, paginated records |
| `GET /api/insights` | Summary for selected filters |
| `GET /api/model/evaluation` | Test metrics |
| `GET /api/model/feature-influence` | Model coefficients |
| `POST /api/predict` | Demand estimate |
| `POST /api/assistant/ask` | Ask the assistant |

Example prediction body for `POST /api/predict`:

```json
{"datetime": "2012-06-15T17:00:00", "season": 2, "holiday": 0, "workingday": 1,
 "weather": 1, "temp": 28, "atemp": 31, "humidity": 50, "windspeed": 10}
```

## Evaluation results

Linear Regression, chronological 80/20 holdout (8,708 training and 2,178 test records). Saved in [`docs/model_evaluation.json`](docs/model_evaluation.json).

| MAE | RMSE | R² |
|---|---|---|
| 98.38 rentals | 131.27 rentals | 0.636 |

See the [project report](docs/project_report.md).
## Docker (untested)

The repository includes `backend/Dockerfile`, `frontend/Dockerfile` and `docker-compose.yml` to containerize the application.

These files have not been built or tested. The development machine runs macOS 12.7.6, and the Docker Desktop version offered for download requires macOS 14.0 or later.

Intended command:

    docker compose up --build
## Limitations

- Predictions are estimates from past patterns, not guarantees.
- Linear Regression misses some nonlinear relationships.
- Correlation does not establish causation.
- The data comes from a city bike-share system, not a university campus.

## Development workflow

`main` holds stable work. Separate tasks used branches such as `feature/eda`, `feature/cleaning`, `feature/model`, `feature/rag`, `feature/backend` and `frontend`.

## Screenshots

### 1. Landing Page
<img width="100%" src="https://github.com/user-attachments/assets/bd8207ad-dfcd-4d2f-85de-019c03dfaba0" alt="Landing Page">

### 2. Dashboard Overview
<img width="100%" src="https://github.com/user-attachments/assets/b7c85720-013e-453e-ba94-95f30b704378" alt="Dashboard Overview">

### 3. Explore Data
<img width="100%" src="https://github.com/user-attachments/assets/9bb2f27b-18bc-4436-8791-c3cec7ca48a4" alt="Explore Data">

### 4. Demand Insights
<img width="100%" src="https://github.com/user-attachments/assets/558ff6be-2334-4b5f-a292-dcae09f31716" alt="Demand Insights">

### 5. Demand Analysis
<img width="100%" src="https://github.com/user-attachments/assets/edaa62f6-450e-4f7b-8c11-3630a0f9c381" alt="Demand Analysis">

### 6. Prediction Studio
<img width="100%" src="https://github.com/user-attachments/assets/dfe28552-a6c1-44ce-ac99-ecae61ed2b7c" alt="Prediction Studio">

### 7. AI Assistant
<img width="100%" src="https://github.com/user-attachments/assets/e0f2bfb2-43ca-460b-b5b0-0b031191ef27" alt="AI Assistant">

**CampusCycle — Data, in Motion.**
