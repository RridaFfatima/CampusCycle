
# CampusCycle — Bicycle Demand Patterns and EDA Findings

## Dataset Overview

CampusCycle analyses 10,886 hourly bicycle rental observations.

The target variable is `count`, representing the total number of bicycle rentals recorded during an hour.

The overall distribution is:

- Mean rentals: 191.57
- Median rentals: 145
- Standard deviation: 181.14
- Minimum rentals: 1
- Maximum rentals: 977
- First quartile: 42
- Third quartile: 284

The mean is higher than the median, indicating that the distribution is not symmetrical. Rental counts vary considerably across observations.

## Hourly Demand Patterns

Average bicycle rentals vary substantially throughout the day.

| Hour | Average Rentals |
|---|---:|
| 00:00 | 55.14 |
| 01:00 | 33.86 |
| 02:00 | 22.90 |
| 03:00 | 11.76 |
| 04:00 | 6.41 |
| 05:00 | 19.77 |
| 06:00 | 76.26 |
| 07:00 | 213.12 |
| 08:00 | 362.77 |
| 09:00 | 221.78 |
| 10:00 | 175.09 |
| 11:00 | 210.67 |
| 12:00 | 256.51 |
| 13:00 | 257.79 |
| 14:00 | 243.44 |
| 15:00 | 254.30 |
| 16:00 | 316.37 |
| 17:00 | 468.77 |
| 18:00 | 430.86 |
| 19:00 | 315.28 |
| 20:00 | 228.52 |
| 21:00 | 173.37 |
| 22:00 | 133.58 |
| 23:00 | 89.51 |

The highest average demand occurs at 17:00, with 468.77 rentals per hour. The second-highest occurs at 18:00, with 430.86 rentals, followed by 08:00 with 362.77 rentals.

The lowest average demand occurs at 04:00, with only 6.41 rentals.

The hourly pattern shows two prominent periods of increased demand: the morning around 08:00 and the evening around 17:00–18:00. Demand decreases considerably during the early morning hours.

These observations describe the dataset's hourly rental patterns. They do not independently establish why people rent bicycles at these particular times.

## Weekday Demand Patterns

Average rentals across weekdays are relatively similar.

| Day | Average Rentals |
|---|---:|
| Monday | 190.39 |
| Tuesday | 189.72 |
| Wednesday | 188.41 |
| Thursday | 197.30 |
| Friday | 197.84 |
| Saturday | 196.67 |
| Sunday | 180.84 |

Friday has the highest average demand at 197.84 rentals, while Sunday has the lowest at 180.84 rentals.

The difference between weekday averages is relatively small. Therefore, weekday alone does not appear to explain large differences in rental demand in this dataset.

## Monthly Demand Patterns

Monthly average rentals were compared separately for 2011 and 2012.

### 2011

| Month | Average Rentals |
|---|---:|
| January | 54.65 |
| February | 73.64 |
| March | 86.85 |
| April | 111.03 |
| May | 174.81 |
| June | 196.88 |
| July | 203.61 |
| August | 182.67 |
| September | 174.62 |
| October | 174.77 |
| November | 155.46 |
| December | 134.17 |

### 2012

| Month | Average Rentals |
|---|---:|
| January | 124.35 |
| February | 145.65 |
| March | 208.28 |
| April | 257.46 |
| May | 264.11 |
| June | 287.19 |
| July | 267.04 |
| August | 285.57 |
| September | 292.60 |
| October | 280.51 |
| November | 231.98 |
| December | 217.05 |

In both years, average demand generally increases from the beginning of the year toward the middle and later months, although some monthly variations occur.

The highest monthly average in 2011 is July, at 203.61 rentals. In 2012, September has the highest monthly average, at 292.60 rentals.

The monthly averages in 2012 are higher than their corresponding months in 2011. This is an observed difference and should not automatically be interpreted as a causal year-on-year growth effect.

## Seasonal Demand Patterns

Average rentals by season are:

| Season | Average Rentals |
|---|---:|
| Fall | 234.42 |
| Spring | 116.34 |
| Summer | 215.25 |
| Winter | 198.99 |

Fall has the highest average demand at 234.42 rentals, followed by Summer at 215.25 and Winter at 198.99.

Spring has the lowest average demand at 116.34 rentals.

These results indicate differences in average rental activity across seasons. They do not establish that season alone causes changes in demand.

## Weather and Demand

Average bicycle rentals across weather categories are:

| Weather Condition | Average Rentals |
|---|---:|
| Clear | 205.24 |
| Heavy Rain | 164.00 |
| Light Rain/Snow | 118.85 |
| Mist/Cloudy | 178.96 |

Clear weather has the highest average demand at 205.24 rentals.

Light Rain/Snow has the lowest average demand at 118.85 rentals.

Heavy Rain has an average of 164 rentals, which is higher than Light Rain/Snow. Therefore, the relationship should not be described as a simple decrease in demand with every increase in weather severity.

Weather category 4 (Heavy Rain) has very few observations in the dataset. Its average should be interpreted cautiously.

These are descriptive comparisons and do not prove that weather conditions directly cause changes in rental demand.

## Temperature and Demand

The Pearson correlation between temperature and total rentals is 0.394.

This indicates a moderate positive linear association between temperature and bicycle rental demand in the dataset.

Higher temperatures are generally associated with higher rental counts, although the relationship is not perfect and other variables may also be involved.

Correlation does not establish causation.

## Humidity and Demand

The Pearson correlation between humidity and total rentals is -0.317.

This indicates a moderate negative linear association between humidity and bicycle rental demand.

Higher humidity values tend to be associated with lower rental counts in the observed data.

This relationship is descriptive and does not establish a causal effect.

## Working Day Comparison

Average rentals by working-day status are:

| Day Type | Average Rentals |
|---|---:|
| Non-working day (0) | 188.51 |
| Working day (1) | 193.01 |

Working days have a slightly higher average demand than non-working days.

The difference is relatively small, suggesting that working-day status alone does not explain substantial variation in total rental counts.

## Numerical Correlation Findings

The correlations between numerical variables and total rental count are:

| Variable | Correlation with Count |
|---|---:|
| Registered | 0.971 |
| Casual | 0.690 |
| Hour | 0.401 |
| Temperature | 0.394 |
| Feels-like Temperature | 0.390 |
| Year | 0.260 |
| Month | 0.167 |
| Season | 0.163 |
| Wind Speed | 0.101 |
| Day | 0.020 |
| Working Day | 0.012 |
| Weekday | -0.002 |
| Holiday | -0.005 |
| Weather | -0.129 |
| Humidity | -0.317 |

Registered rentals have a correlation of 0.971 with total rentals, while casual rentals have a correlation of 0.690.

However, casual and registered rentals are components of the target variable:

count = casual + registered

They must not be used as independent predictors when predicting count because doing so would introduce target leakage.

Hour and temperature have positive correlations with total rentals, while humidity and the numerical weather category have negative correlations.

These correlations describe linear associations and should not be interpreted as evidence of causation.

## Overall EDA Conclusions

The exploratory analysis identifies several important patterns:

1. Bicycle rental demand varies substantially throughout the day, with prominent morning and evening peaks.
2. The highest average hourly demand occurs at 17:00.
3. Average weekday demand is relatively similar, with Sunday showing the lowest average.
4. Monthly demand varies across the two observed years, with higher monthly averages in 2012.
5. Fall has the highest average seasonal demand, while Spring has the lowest.
6. Clear weather is associated with the highest average rentals.
7. Temperature has a positive correlation with rental demand, while humidity has a negative correlation.
8. Working-day and non-working-day average demand are relatively close.

The analysis is based on historical hourly rental observations. It does not represent live bicycle availability, real-time station capacity or direct university-campus demand.

The findings are descriptive. Correlation and group-average differences do not independently establish causal relationships.
## Weather Category Interpretation

The dataset uses four weather categories:

- Category 1: Clear, Few clouds, Partly cloudy.
- Category 2: Mist and Cloudy, Mist and Broken clouds, Mist and Few clouds, Mist.
- Category 3: Light Snow, Light Rain and Thunderstorm, Light Rain and Scattered clouds.
- Category 4: Heavy Rain, Ice Pallets, Thunderstorm and Mist, Snow and Fog.

Weather category 4 represents severe weather conditions, including heavy rain, ice pallets, thunderstorms with mist, and snow with fog.

Category 4 has very few observations in the dataset. Its average rental demand should therefore be interpreted cautiously.

## CampusCycle Project Scope and Limitations

CampusCycle analyses historical hourly bicycle rental demand using the Bike Sharing Demand dataset.

The project provides:
- Historical bicycle rental demand analysis.
- Exploratory data analysis and visualizations.
- Demand comparisons across hours, weekdays, months, seasons and weather conditions.
- Machine-learning-based demand prediction.
- A knowledge-based assistant for questions about the project and its findings.

The project does not provide:
- Live bicycle availability.
- Real-time bicycle location tracking.
- Live station capacity.
- Direct university-campus bicycle demand monitoring.

The results describe the historical dataset and should not automatically be generalized to other locations or current bicycle-sharing systems.

## Interpretation of EDA Findings

The reported averages and correlations describe patterns observed in the historical dataset.

They do not independently establish causal relationships.

For example:
- Higher temperature is associated with higher rental counts.
- Higher humidity is associated with lower rental counts.
- Clear weather has the highest average rental demand.
- Fall has the highest average seasonal demand.

These findings should be interpreted as descriptive statistical relationships rather than proof that individual factors directly cause changes in bicycle rental demand.
