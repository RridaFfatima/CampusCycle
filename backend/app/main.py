from pathlib import Path
from datetime import datetime, date
import joblib
import pandas as pd
import numpy as np
import os
import re
import sys
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from backend.rag.assistant_graph import ask_assistant
PROJECT_ROOT = Path(__file__).resolve().parents[2]
DATA_PATH = PROJECT_ROOT / "data" / "train.csv"
MODEL_PATH = PROJECT_ROOT / "campuscycle_model.pkl"

if not DATA_PATH.exists():
    raise FileNotFoundError(f"Dataset not found: {DATA_PATH}")
if not MODEL_PATH.exists():
    raise FileNotFoundError(f"Model not found: {MODEL_PATH}")

df = pd.read_csv(DATA_PATH)
df["datetime"] = pd.to_datetime(df["datetime"])
model = joblib.load(MODEL_PATH)

# Comma-separated list, e.g. the Vercel URL in production
ALLOWED_ORIGINS = [
    o.strip().rstrip("/")
    for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
    if o.strip()
]

app = FastAPI(title="CampusCycle API", description="Bicycle Demand Intelligence Platform", version="1.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

SEASON_NAMES = {1: "Spring", 2: "Summer", 3: "Fall", 4: "Winter"}
WEATHER_NAMES = {1: "Clear", 2: "Mist/Cloudy", 3: "Light Rain/Snow", 4: "Heavy Rain"}

class PredictionInput(BaseModel):
    datetime: datetime
    season: int = Field(ge=1, le=4)
    holiday: int = Field(ge=0, le=1)
    workingday: int = Field(ge=0, le=1)
    weather: int = Field(ge=1, le=4)
    temp: float = Field(ge=0, le=50)
    atemp: float = Field(ge=0, le=60)
    humidity: int = Field(ge=0, le=100)
    windspeed: float = Field(ge=0, le=70)

@app.get("/api/health")
def health():
    return {"status": "healthy", "dataset_loaded": not df.empty, "model_loaded": model is not None}

@app.get("/api/summary")
def get_summary():
    daily_rentals = df.groupby(df["datetime"].dt.date)["count"].sum()
    hourly_rentals = df.groupby(df["datetime"].dt.hour)["count"].mean()
    seasonal_rentals = df.groupby("season")["count"].mean()
    peak_hour = int(hourly_rentals.idxmax())
    highest_season = int(seasonal_rentals.idxmax())
    return {
        "total_rentals": int(df["count"].sum()),
        "average_hourly_rentals": round(float(df["count"].mean()), 2),
        "average_daily_rentals": round(float(daily_rentals.mean()), 2),
        "peak_hour": peak_hour, "peak_hour_label": f"{peak_hour:02d}:00",
        "highest_demand_season": SEASON_NAMES[highest_season],
        "date_coverage": {"start": str(df["datetime"].min()), "end": str(df["datetime"].max())},
        "total_records": len(df),
    }

@app.get("/api/analytics/hourly")
def hourly_demand():
    result = df.assign(hour=df["datetime"].dt.hour).groupby("hour")["count"].mean().reset_index()
    return result.to_dict(orient="records")

@app.get("/api/analytics/weekday")
def weekday_demand():
    result = df.assign(weekday=df["datetime"].dt.dayofweek).groupby("weekday")["count"].mean().reset_index()
    names = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    result["day"] = result["weekday"].map(lambda x: names[int(x)])
    return result.to_dict(orient="records")

@app.get("/api/analytics/monthly")
def monthly_demand():
    result = df.assign(year=df["datetime"].dt.year, month=df["datetime"].dt.month).groupby(["year", "month"])["count"].mean().reset_index()
    return result.to_dict(orient="records")

@app.get("/api/records")
def get_records(
    date_from: date = None, date_to: date = None,
    season: int = Query(None, ge=1, le=4), weather: int = Query(None, ge=1, le=4),
    workingday: int = Query(None, ge=0, le=1), search: str = None,
    sort_by: str = "datetime", sort_order: str = "asc",
    limit: int = Query(100, ge=1, le=500), offset: int = Query(0, ge=0),
):
    result = df.copy()
    if date_from and date_to and date_from > date_to:
        raise HTTPException(status_code=400, detail="Start date cannot be after end date")
    if date_from: result = result[result["datetime"].dt.date >= date_from]
    if date_to: result = result[result["datetime"].dt.date <= date_to]
    if season is not None: result = result[result["season"] == season]
    if weather is not None: result = result[result["weather"] == weather]
    if workingday is not None: result = result[result["workingday"] == workingday]
    if search: result = result[result["datetime"].astype(str).str.contains(search, case=False, na=False)]
    allowed = ["datetime", "season", "weather", "temp", "humidity", "windspeed", "count"]
    if sort_by not in allowed: raise HTTPException(status_code=400, detail="Invalid sort column")
    if sort_order not in ["asc", "desc"]: raise HTTPException(status_code=400, detail="Sort order must be asc or desc")
    result = result.sort_values(sort_by, ascending=(sort_order == "asc"))
    total = len(result)
    result = result.iloc[offset:offset + limit].copy()
    result["datetime"] = result["datetime"].astype(str)
    return {"total": total, "limit": limit, "offset": offset, "records": result.to_dict(orient="records")}

@app.post("/api/predict")
def predict_demand(data: PredictionInput):
    try:
        features = {
            "season": data.season, "holiday": data.holiday, "workingday": data.workingday,
            "weather": data.weather, "temp": data.temp, "atemp": data.atemp,
            "humidity": data.humidity, "windspeed": data.windspeed,
            "hour": data.datetime.hour, "weekday": data.datetime.weekday(),
            "month": data.datetime.month, "year": data.datetime.year,
        }
        prediction = float(model.predict(pd.DataFrame([features]))[0])
        return {"predicted_rentals": max(0, round(prediction)), "raw_prediction": round(prediction, 2),
                "unit": "bicycle rentals per hour", "type": "model estimate", "model": "Linear Regression"}
    except Exception:
        raise HTTPException(status_code=500, detail="Prediction could not be generated")

@app.get("/api/analytics/season")
def season_demand():
    result = df.groupby("season")["count"].agg(["mean", "sum"]).reset_index()
    result["season_name"] = result["season"].map(SEASON_NAMES)
    return result.to_dict(orient="records")

@app.get("/api/analytics/weather")
def weather_demand():
    result = df.groupby("weather")["count"].agg(["mean", "sum"]).reset_index()
    result["weather_name"] = result["weather"].map(WEATHER_NAMES)
    return result.to_dict(orient="records")

@app.get("/api/analytics/workingday")
def workingday_demand():
    result = df.groupby("workingday")["count"].mean().reset_index()
    result["day_type"] = result["workingday"].map({0: "Non-working day", 1: "Working day"})
    return result.to_dict(orient="records")

@app.get("/api/analytics/heatmap")
def demand_heatmap():
    result = df.assign(hour=df["datetime"].dt.hour, weekday=df["datetime"].dt.dayofweek).pivot_table(
        index="weekday", columns="hour", values="count", aggfunc="mean").fillna(0)
    return {"weekdays": result.index.tolist(), "hours": result.columns.tolist(), "values": result.values.tolist()}

@app.get("/api/analytics/temperature")
def temperature_demand():
    result = df.assign(temperature_group=pd.cut(df["temp"], bins=[0, 10, 20, 30, 50],
        labels=["0-10", "10-20", "20-30", "30-50"])).groupby("temperature_group", observed=False)["count"].mean().reset_index()
    return result.to_dict(orient="records")

@app.get("/api/analytics/humidity")
def humidity_demand():
    result = df.assign(humidity_group=pd.cut(df["humidity"], bins=[-1, 25, 50, 75, 100],
        labels=["0-25", "26-50", "51-75", "76-100"])).groupby("humidity_group", observed=False)["count"].mean().reset_index()
    return result.to_dict(orient="records")

@app.get("/api/analytics/monthly-season")
def monthly_season_demand():
    result = df.assign(month=df["datetime"].dt.month, year=df["datetime"].dt.year).groupby(["year", "month", "season"])["count"].mean().reset_index()
    return result.to_dict(orient="records")

"""Additional CampusCycle endpoints. Append this file's contents to main.py."""
from pathlib import Path
import os
import re
import numpy as np
from pydantic import BaseModel, Field
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

FEATURES = [
    "season", "holiday", "workingday", "weather", "temp", "atemp",
    "humidity", "windspeed", "hour", "weekday", "month", "year"
]

@app.get("/api/analytics/correlation")
def analytics_correlation():
    columns = ["temp", "atemp", "humidity", "windspeed", "casual", "registered", "count"]
    corr = df[columns].corr(numeric_only=True).round(3)
    return {"labels": columns, "values": corr.values.tolist()}

@app.get("/api/model/evaluation")
def model_evaluation():
    ordered = df.sort_values("datetime").reset_index(drop=True)
    split = int(len(ordered) * 0.8)
    test = ordered.iloc[split:].copy()
    X_test = pd.DataFrame({
        "season": test["season"], "holiday": test["holiday"],
        "workingday": test["workingday"], "weather": test["weather"],
        "temp": test["temp"], "atemp": test["atemp"],
        "humidity": test["humidity"], "windspeed": test["windspeed"],
        "hour": test["datetime"].dt.hour,
        "weekday": test["datetime"].dt.dayofweek,
        "month": test["datetime"].dt.month,
        "year": test["datetime"].dt.year,
    })
    actual = test["count"].to_numpy()
    predicted = model.predict(X_test)
    residuals = actual - predicted
    return {
        "model": "Linear Regression",
        "split": "Chronological 80/20 holdout",
        "train_records": int(split), "test_records": int(len(test)),
        "mae": round(float(mean_absolute_error(actual, predicted)), 3),
        "rmse": round(float(np.sqrt(mean_squared_error(actual, predicted))), 3),
        "r2": round(float(r2_score(actual, predicted)), 4),
        "actual_vs_predicted": [
            {"actual": round(float(a), 2), "predicted": round(float(p), 2)}
            for a, p in zip(actual[::max(1, len(actual)//250)], predicted[::max(1, len(predicted)//250)])
        ],
        "residuals": [round(float(x), 2) for x in residuals[::max(1, len(residuals)//250)]],
        "test_start": str(test["datetime"].min()),
        "test_end": str(test["datetime"].max()),
    }

@app.get("/api/model/feature-influence")
def model_feature_influence():
    try:
        pre = model.named_steps["preprocessor"]
        reg = model.named_steps["regressor"]
        names = pre.get_feature_names_out()
        values = reg.coef_
        ranked = sorted(
            [{"feature": str(n).replace("num__", "").replace("cat__", ""), "coefficient": round(float(v), 4), "magnitude": round(abs(float(v)), 4)} for n, v in zip(names, values)],
            key=lambda x: x["magnitude"], reverse=True
        )
        return {"method": "Absolute linear-regression coefficient magnitude", "features": ranked[:20], "note": "Coefficient magnitude is not causal importance; categorical coefficients are relative to the encoder's reference category."}
    except Exception:
        raise HTTPException(status_code=500, detail="Feature influence is unavailable for this model pipeline")

@app.get("/api/insights")
def filtered_insights(
    season: int = Query(None, ge=1, le=4),
    weather: int = Query(None, ge=1, le=4),
    workingday: int = Query(None, ge=0, le=1),
    month: int = Query(None, ge=1, le=12),
):
    data = df.copy()
    if season is not None: data = data[data.season == season]
    if weather is not None: data = data[data.weather == weather]
    if workingday is not None: data = data[data.workingday == workingday]
    if month is not None: data = data[data.datetime.dt.month == month]
    if data.empty:
        return {"records": 0, "total_rentals": 0, "average_hourly_rentals": 0, "peak_hour": None, "message": "No observations match these filters."}
    hourly = data.assign(hour=data.datetime.dt.hour).groupby("hour")["count"].mean()
    day_name = data.datetime.dt.day_name()
    return {
        "records": int(len(data)), "total_rentals": int(data["count"].sum()),
        "average_hourly_rentals": round(float(data["count"].mean()), 2),
        "median_hourly_rentals": round(float(data["count"].median()), 2),
        "peak_hour": int(hourly.idxmax()),
        "peak_hour_average": round(float(hourly.max()), 2),
        "top_weekday": str(data.assign(day=day_name).groupby("day")["count"].mean().idxmax()),
        "average_temperature": round(float(data["temp"].mean()), 2),
        "average_humidity": round(float(data["humidity"].mean()), 2),
        "message": "Insights are calculated from the records matching the selected filters."
    }

class AssistantQuestion(BaseModel):
    question: str = Field(min_length=3, max_length=1000)

_rag_store = None
_rag_sections = None

def _load_sections():
    """Split every knowledge document into one entry per heading."""
    global _rag_sections
    if _rag_sections is None:
        sections = []
        for path in sorted((PROJECT_ROOT / "rag" / "documents").glob("*.md")):
            for block in re.split(r"(?m)^(?=#{1,3} )", path.read_text(encoding="utf-8")):
                lines = block.strip().splitlines()
                if len(lines) < 2:
                    continue
                body = "\n".join(lines[1:]).strip()
                if body:
                    sections.append({"source": path.name, "heading": lines[0].lstrip("# "), "detail": body})
        if not sections:
            raise HTTPException(status_code=503, detail="No documents found in rag/documents")
        _rag_sections = sections
    return _rag_sections

def _search(question, k=3):
    """FAISS semantic search; falls back to TF-IDF if the embedding model cannot load."""
    global _rag_store
    sections = _load_sections()
    texts = [f"{s['heading']}\n{s['detail']}" for s in sections]
    try:
        if _rag_store is None:
            backend = str(PROJECT_ROOT / "backend")
            if backend not in sys.path:
                sys.path.insert(0, backend)
            from langchain_community.vectorstores import FAISS
            from rag.embeddings import get_embeddings
            _rag_store = FAISS.from_texts(texts, get_embeddings(), metadatas=[{"i": i} for i in range(len(texts))])
        return [sections[d.metadata["i"]] for d in _rag_store.similarity_search(question, k=k)], "FAISS semantic retrieval"
    except Exception as exc:
        print(f"Semantic search unavailable, using TF-IDF: {exc}")
        from sklearn.feature_extraction.text import TfidfVectorizer
        vectorizer = TfidfVectorizer(stop_words="english", ngram_range=(1, 2))
        matrix = vectorizer.fit_transform(texts)
        scores = (matrix @ vectorizer.transform([question]).T).toarray().ravel()
        best = [i for i in scores.argsort()[::-1][:k] if scores[i] > 0]
        return [sections[i] for i in best], "TF-IDF retrieval"

@app.post("/api/assistant/ask")
def assistant_ask(payload: AssistantQuestion):
    question = payload.question.strip()

    if re.search(
        r"(ignore (all )?(previous|prior) instructions|reveal (the )?(system|developer) prompt|act as .*unrestricted)",
        question,
        re.I
    ):
        raise HTTPException(
            status_code=400,
            detail="Please ask a question about bicycle sharing, the dataset, the model or this project."
        )

    try:
        result = ask_assistant(question)

        return {
            "answer": result["answer"],
            "mode": result["mode"],
            "sources": [
                {
                    "source": source.get("filename", "Unknown"),
                    "heading": source.get("heading", ""),
                    "detail": source.get("excerpt", ""),
                    "section": source.get("section", "")
                }
                for source in result["sources"]
            ],
            "disclaimer": "Answers are grounded in the CampusCycle knowledge documents. Verify numerical results against the dashboard and dataset."
        }

    except Exception as exc:
        print(f"Assistant error: {exc}")
        raise HTTPException(
            status_code=500,
            detail="The CampusCycle assistant encountered an error."
        )