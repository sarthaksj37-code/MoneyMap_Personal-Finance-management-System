/**
 * Centralized API Client Configuration
 * 
 * Provides base URL and configuration for backend communication.
 * When real API endpoints are finalized by the backend developer,
 * HTTP requests can be routed through this base configuration.
 * 
 * TO BE CONFIRMED BY BACKEND DEVELOPER:
 * - Backend host URL and port (e.g., http://localhost:5000/api)
 * - Header conventions (e.g. Authorization Bearer token)
 */

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

export const API_CONFIG = {
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
};

export default API_CONFIG;
