// Single source of truth for the API origin.
//
// In dev the base URL is empty so requests stay same-origin and go through the
// Vite proxy (see vite.config.js), which sidesteps the backend's CORS origin
// whitelist. In production we call the backend host directly.
export const API_BASE_URL = import.meta.env.DEV
  ? ""
  : import.meta.env.VITE_API_URL || "https://backend.webschema.online";

/** Absolute URL for an API path such as "/api/orders". */
export const apiUrl = (path) => `${API_BASE_URL}${path}`;
