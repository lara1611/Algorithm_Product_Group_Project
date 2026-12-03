/**
 * api.ts
 * @author Thomas Noakes
 */

import type {
    AlgorithmName,
    InclineLevel,
    LatLngTuple,
    RouteResponse,
} from "../components/graph/GraphTypes";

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
        let detail = `API Error: ${response.status}`;

        try {
            const body = (await response.json()) as { detail?: unknown };
            if (typeof body.detail === "string") {
                detail = body.detail;
            }
        } catch {
            // The response was not JSON, so keep the status-based message.
        }

        throw new Error(detail);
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

/**
 * Body sent to the backend when requesting a route.
 *
 * @property {LatLngTuple} start - Start point as `[lat, lng]`.
 * @property {LatLngTuple} end - Destination as `[lat, lng]`.
 * @property {AlgorithmName} algorithm - Algorithm to run.
 * @property {InclineLevel} incline - How strongly hills should be avoided.
 * @property {LatLngTuple[][]} [avoid_areas] - Polygons the route must avoid.
 */
export interface RouteRequest {
    start: LatLngTuple;
    end: LatLngTuple;
    algorithm: AlgorithmName;
    incline: InclineLevel;
    avoid_areas?: LatLngTuple[][];
}

/**
 * Finds a route between two map points using the selected algorithm.
 *
 * @param {RouteRequest} request - The points and routing options.
 *
 * @returns {Promise<RouteResponse>} The route, search statistics and animation
 *  data.
 *
 * @throws {Error} If the backend responds with an error.
 */
export async function findRoute(request: RouteRequest): Promise<RouteResponse> {
    return apiFetch<RouteResponse>("/route", {
        method: "POST",
        body: JSON.stringify(request),
    });
}
