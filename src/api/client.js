
/* ==========================================
   WEEK 9 - DAY 1
   AXIOS CLIENT CONFIGURATION
========================================== */

import axios from "axios";

export const api = axios.create({
  baseURL: "https://dummyjson.com",
  timeout: 8000,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log(
      `[API REQUEST] ${config.method?.toUpperCase()} ${config.url}`
    );
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log(`[API RESPONSE] ${response.status}`);
    return response;
  },
  (error) => {
    console.error("[API ERROR]", error.message);
    return Promise.reject(error);
  }
);
