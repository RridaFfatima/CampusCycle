# CampusCycle — Smart Bicycle Demand Intelligence

**Understand demand. Explore patterns. Predict smarter.**

CampusCycle is an end-to-end bicycle-sharing analytics platform that explores historical rental demand, identifies patterns in time and weather conditions, and estimates bicycle rental demand using machine learning.

The platform combines an interactive React dashboard, a Python-based analytics and prediction backend, and a domain-specific Retrieval-Augmented Generation (RAG) assistant to make bicycle-sharing data easier to explore and understand.

## Project Overview

Bicycle-sharing demand changes with time, weather, seasonality and calendar conditions. Understanding these patterns can help operators make more informed planning decisions.

CampusCycle uses historical bicycle-sharing data to:
- Explore rental demand across different time periods.
- Analyse relationships between weather conditions and rentals.
- Estimate hourly rental demand using machine learning.
- Compare predictions under different scenarios.
- Answer domain-specific questions using retrieved knowledge and source references.

**Note:** CampusCycle analyses historical rental data. Its predictions are model estimates, not live bicycle availability or real-time operational forecasts.

## Key Features

### 1. Interactive Analytics Dashboard
- Overview KPIs and demand summaries.
- Hourly, weekday, monthly and seasonal demand analysis.
- Weather and working-day comparisons.
- Demand heatmaps.
- Interactive charts and detailed data exploration.

### 2. Exploratory Data Analysis
- Data inspection and preprocessing using Pandas and NumPy.
- Time-based feature engineering.
- Rental distribution and outlier analysis.
- Correlation analysis and grouped summaries.
- Visualizations using Matplotlib and Seaborn.

### 3. Machine Learning
- Linear Regression as an interpretable baseline.
- Numerical and categorical feature preprocessing.
- Chronological train/test split.
- Model evaluation using MAE, RMSE and R².
- Hourly demand estimation for selected scenarios.

### 4. RAG-Based Knowledge Assistant
- Document loading and text chunking with LangChain.
- Semantic embeddings using FastEmbed.
- FAISS vector similarity search.
- LangGraph-based question routing and evidence evaluation.
- Query rewriting when retrieved evidence is insufficient.
- Answers accompanied by source references and excerpts.

The current assistant uses evidence-grounded deterministic/extractive responses rather than claiming unrestricted generative AI capabilities.

## Technology Stack

| Area | Technologies |
|---|---|
| Programming | Python |
| Data processing | Pandas, NumPy |
| Data visualization | Matplotlib, Seaborn |
| Machine Learning | Scikit-learn |
| Backend | FastAPI |
| Frontend | React, Recharts |
| RAG Framework | LangChain, LangGraph |
| Embeddings | FastEmbed |
| Vector Database | FAISS |
| Version Control | Git, GitHub |
| Deployment target | Render |
| Containerization | Docker |

## Project Architecture

```text
CampusCycle/
│
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   └── additional_routes.py
│   │
│   └── rag/
│       ├── assistant_graph.py
│       ├── document_processor.py
│       ├── embeddings.py
│       ├── retriever.py
│       └── vector_store.py
│── frontend/
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── Landing_Page.jsx
│       ├── Landing_Page.css
│       └── services/
│           └── api.js
│
├── notebooks/
│   ├── exploratory_data_analysis.ipynb
│   └── machine_learning.ipynb
│
├── rag/
│   └── documents/
│       ├── bike_sharing_data_dictionary.md
│       ├── campuscycle_methodology.md
│       └── demand_patterns.md
│
├── data/
│
└── README.md
```

*The structure above describes the main project components; additional files may exist.*

## Dataset

**Bike Sharing Demand — Kaggle**

The project uses historical bicycle-sharing rental observations containing variables related to:
- Date and time
- Season and calendar information
- Weather conditions
- Temperature and humidity
- Wind speed
- Rental counts

The target variable is the total rental count. The `casual` and `registered` columns are excluded from model predictors to avoid target leakage because their sum defines the total count.

Dataset source: https://www.kaggle.com/c/bike-sharing-demand

## Getting Started

### Prerequisites
- Python 3.12
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd CampusCycle
```

### 2. Set up the backend

```bash
cd backend
python -m venv .venv
```

Activate the environment and install dependencies:

```bash
pip install -r requirements.txt
```

Run the FastAPI application from the appropriate application directory:

```bash
cd app
python -m uvicorn main:app --reload
```

Backend API: `http://127.0.0.1:8000`

API documentation: `http://127.0.0.1:8000/docs`

### 3. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Configure the frontend API URL using a `.env` file when necessary:

```env
VITE_API_URL=http://127.0.0.1:8000/api
```

### 4. RAG knowledge base

The RAG assistant uses the documents in `rag/documents/` to construct its searchable knowledge base.

The FAISS index must be available at the configured index location. If it is not included or available, generate it using the project's vector-store creation workflow.

## Evaluation Metrics

The Linear Regression model is evaluated using:

- **MAE:** Mean Absolute Error
- **RMSE:** Root Mean Squared Error
- **R²:** Coefficient of Determination

These metrics help assess prediction error and how well the model explains variation in rental demand.

## Project Limitations

- Historical data does not provide real-time station availability.
- Predictions depend on the patterns represented in the training data.
- Linear Regression may underfit complex nonlinear relationships.
- Observed correlations do not establish causation.
- The dataset represents its original bicycle-sharing system and should not automatically be treated as a direct measure of university-campus demand.

---

## Visuals

!landing Page](<img width="1387" height="768" alt="Screenshot 2027-01-01 at 10 35 13 PM" src="https://github.com/user-attachments/assets/bd8207ad-dfcd-4d2f-85de-019c03dfaba0" />
)

![Overview](<img width="1387" height="821" alt="Screenshot 2027-01-01 at 10 35 37 PM" src="https://github.com/user-attachments/assets/b7c85720-013e-453e-ba94-95f30b704378" />
)

![Explore Data ](<img width="1387" height="821" alt="Screenshot 2027-01-01 at 10 36 06 PM" src="https://github.com/user-attachments/assets/9bb2f27b-18bc-4436-8791-c3cec7ca48a4" />
)

![Demand Insights](<img width="1387" height="821" alt="Screenshot 2027-01-01 at 10 36 25 PM" src="https://github.com/user-attachments/assets/558ff6be-2334-4b5f-a292-dcae09f31716" />
)

![Demand Insights](<img width="1387" height="821" alt="Screenshot 2027-01-01 at 10 36 37 PM" src="https://github.com/user-attachments/assets/edaa62f6-450e-4f7b-8c11-3630a0f9c381" />
)

![Prediction Studio](<img width="1387" height="821" alt="Screenshot 2027-01-01 at 10 36 55 PM" src="https://github.com/user-attachments/assets/dfe28552-a6c1-44ce-ac99-ecae61ed2b7c" />
)

![AI Assistant](<img width="1387" height="821" alt="Screenshot 2027-01-01 at 10 37 37 PM" src="https://github.com/user-attachments/assets/e0f2bfb2-43ca-460b-b5b0-0b031191ef27" />
)


**CampusCycle — Data, in Motion.**
