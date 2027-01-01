import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api",
  timeout: 30000,
});

export const getHealth = () => api.get("/health");
export const getSummary = () => api.get("/summary");
export const getHourlyDemand = () => api.get("/analytics/hourly");
export const getWeekdayDemand = () => api.get("/analytics/weekday");
export const getMonthlyDemand = () => api.get("/analytics/monthly");
export const getSeasonDemand = () => api.get("/analytics/season");
export const getWeatherDemand = () => api.get("/analytics/weather");
export const getHeatmap = () => api.get("/analytics/heatmap");
export const getWorkingdayDemand = () => api.get("/analytics/workingday");
export const getTemperatureDemand = () => api.get("/analytics/temperature");
export const getHumidityDemand = () => api.get("/analytics/humidity");
export const getMonthlySeasonDemand = () => api.get("/analytics/monthly-season");
export const getCorrelation = () => api.get("/analytics/correlation");
export const getModelEvaluation = () => api.get("/model/evaluation");
export const getFeatureInfluence = () => api.get("/model/feature-influence");
export const getInsights = (params = {}) => api.get("/insights", { params });
export const getRecords = (params = {}) => api.get("/records", { params });
export const predictDemand = (payload) => api.post("/predict", payload);
export const askAssistant = (question) => api.post("/assistant/ask", { question });

export default api;
