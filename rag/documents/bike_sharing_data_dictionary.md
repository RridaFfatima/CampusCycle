# Bike Sharing Demand Dataset — Data Dictionary

## Project context
CampusCycle analyses the Kaggle Bike Sharing Demand dataset. The data contains hourly bicycle rental observations. The target variable is `count`, the total number of rentals recorded for an hour.

## Fields
- `datetime`: timestamp of the hourly observation.
- `season`: coded season (1 spring, 2 summer, 3 fall, 4 winter).
- `holiday`: 1 indicates a holiday; 0 otherwise.
- `workingday`: 1 indicates a working day; 0 otherwise.
- `weather`: coded weather condition (1 clear/few clouds, 2 mist/cloudy, 3 light rain or snow, 4 heavy rain).
- `temp`: temperature in Celsius.
- `atemp`: feels-like temperature in Celsius.
- `humidity`: relative humidity percentage.
- `windspeed`: wind speed.
- `casual`: rentals by casual users.
- `registered`: rentals by registered users.
- `count`: total rentals, equal to casual plus registered.

## Modeling warning
`casual` and `registered` must not be used as model predictors when predicting `count`, because they add up to the target and would cause target leakage. CampusCycle derives hour, weekday, month and year from `datetime` and uses weather, calendar and temperature features for its baseline regression model.

## Interpretation
The observations are historical hourly counts. They are not live station availability, real-time bicycle locations or a direct measure of university-campus demand. Associations and correlations do not establish causation. Weather category 4 has very few observations in this dataset, so estimates for that category should be interpreted cautiously.
