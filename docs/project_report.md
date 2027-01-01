# CampusCycle — Project Report

## Objective
Explore historical bicycle rental demand, estimate hourly rentals and explain the findings in a web application.

## Data
Kaggle Bike Sharing Demand: 10,886 hourly records, 12 original columns. Hour, weekday, month and year are derived from `datetime`. `casual` and `registered` are excluded from predictors to avoid target leakage.

## Findings
- Average demand peaks at 17:00 (468.77), then 18:00 (430.86) and 08:00 (362.77). The lowest is 04:00 (6.41).
- Fall has the highest average (234.42), followed by Summer (215.25), Winter (198.99) and Spring (116.34).
- Temperature correlates positively with rentals (+0.394) and humidity negatively (-0.317). These are associations, not proven causes.

## Model
A scikit-learn pipeline: scaling for numerical features, one-hot encoding for categorical features, then Linear Regression.

## Evaluation
Chronological split: first 80% for training, last 20% (5 Aug to 19 Dec 2012) for testing.

| MAE | RMSE | R² |
|---|---|---|
| 98.38 | 131.27 | 0.636 |

The model explains about 64% of the variation in the test data. Typical errors of about 98 rentals per hour are large for quiet hours, so it is a baseline rather than an operational forecast.

## Application
React frontend on Vercel, FastAPI backend on Railway, and a LangGraph and FAISS assistant that returns source-referenced text.

## Limitations and next steps
- Compare tree-based models using the same chronological split.
- Improve how the assistant composes answers and recognises questions.
- Add automated tests.
