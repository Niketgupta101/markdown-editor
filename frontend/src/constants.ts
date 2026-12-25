export const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:4000";
// the browser only talks to next.js, which passes these calls to the backend
export const API_URL = "/api";

// how many entries of a list are loaded at once
export const PAGE_SIZE = 24;
