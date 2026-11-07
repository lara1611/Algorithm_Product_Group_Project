/**
 * api.ts
 * @author Thomas Noakes
 */

// All backend endpoints are served beneath this prefix
const API_BASE = "/api";

/**
 * Performs a JSON request against the backend API.
 *
 * @param {string} endpoint - API path, relative to the `/api` prefix.
 * @param {RequestInit} [options] - Additional options passed to `fetch`.
 *
 * @returns {Promise<T>} The parsed JSON response.
 *
 * @throws {Error} If the backend responds with a non-success status.
 */
export async function apiFetch<T>(
    endpoint: string,
    options?: RequestInit,
): Promise<T> {
    const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options?.headers,
        },
    });

    if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.text}`);
    }

    return response.json() as Promise<T>;
}

/**
 * Shape of the backend's health-check response.
 *
 * @property {string} status - Current service status (e.g. `"ok"`).
 * @property {string} message - Human-readable status message.
 */
export interface HealthResponse {
    status: string;
    message: string;
}

/**
 * Checks whether the backend API is reachable.
 *
 * @returns {Promise<HealthResponse>} The backend's health status.
 *
 * @throws {Error} If the request fails or returns an error status.
 */
export async function checkBackend(): Promise<HealthResponse> {
    return apiFetch<HealthResponse>("/health");
}
