export const API_BASE_URL = 'https://nadasobhy234-noura-ai.hf.space/api';
export const API_TIMEOUT_MS = 30000;
export const API_UNAVAILABLE_MESSAGE = 'Backend server is offline.';

/**
 * The published build on GitHub Pages is the interface only: the API it would
 * talk to is not running there, so a real sign-in can never succeed. In that
 * build the sign-in form says so instead of failing with a network error.
 * A local development build keeps the real form.
 */
export const REAL_LOGIN_ENABLED = process.env.NODE_ENV !== 'production';
