# CampusCycle — Methodology and Project Guide

## Objective
CampusCycle is a bicycle-demand intelligence prototype. It explores historical rental patterns, estimates hourly rental demand with a supervised regression model, and retrieves explanations from a small project knowledge base.

## Data preparation
The project loads the Kaggle training CSV, parses `datetime` as a timestamp, checks missing values and duplicate records, and derives `hour`, `day`, `weekday`, `month` and `year`. The supplied dataset was found to have 10,886 rows and 12 columns, with no missing values or duplicate rows in the reviewed copy. The identity `casual + registered = count` held for all reviewed records. The two component columns are excluded from prediction features to avoid target leakage.

## Exploratory analysis
The analysis studies the distribution of hourly rentals, demand by hour and weekday, monthly and seasonal patterns, weather comparisons, working-day differences, temperature and humidity relationships, and numerical correlations. Correlation is descriptive and should not be interpreted as proof of cause and effect.

## Baseline machine-learning model
The baseline is a scikit-learn Linear Regression pipeline. Numerical features are standardized and categorical-coded features are one-hot encoded. The split is chronological: the first 80 percent of observations are used for training and the final 20 percent for testing. This is more appropriate for timestamped observations than a random split. Evaluation metrics include mean absolute error (MAE), root mean squared error (RMSE) and R-squared. MAE and RMSE are measured in bicycle rentals per hour. R-squared is the fraction of test-set variance explained by the model, not classification accuracy.

## Known model limitations
The baseline model tends to pull predictions toward the middle: it can overestimate low-demand hours and underestimate high-demand peaks. It is a baseline rather than a production forecasting service. It does not account for live station capacity, special events, campus timetables or external real-time conditions.

## Retrieval-augmented assistant
The assistant splits project Markdown references into overlapping text chunks, embeds them with a sentence-transformer model, stores vectors in FAISS, retrieves the closest passages for a question, and returns the supporting source names and excerpts. If `GROQ_API_KEY` is configured, a language model can compose a concise answer using only the retrieved context. Without that key, the endpoint still returns retrieved evidence passages rather than inventing a generated answer.
