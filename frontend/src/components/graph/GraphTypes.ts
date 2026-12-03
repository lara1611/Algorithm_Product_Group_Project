/**
 * GraphTypes.ts
 * @author Alexander Thomson
 */

// Backend coordinates are [lat, lng], matching Leaflet directly.
export type LatLngTuple = [number, number];

// Matches FORWARD, BACKWARD = 0, 1 in graph.py.
export const SEARCH_DIRECTION = {
    FORWARD: 0,
    BACKWARD: 1,
} as const;

export type SearchDirection =
    (typeof SEARCH_DIRECTION)[keyof typeof SEARCH_DIRECTION];

// Tuple [nodeId, parentId, direction] matching RouteResponse.events.
export type VisitEvent = [string, string | null, SearchDirection];

// Matches RouteStats in backend/app/schemas/route.py.
export type RouteStats = {
    visited: number;
    runtime_ms: number;
    blocked_edges: number;
};

// Matches RouteResponse in backend/app/schemas/route.py.
export type RouteResponse = {
    algorithm: string;
    found: boolean;
    distance_m: number | null;
    cost: number | null;
    incline: InclineLevel;
    incline_applied: boolean;
    elevation_gain_m: number | null;
    elevation_loss_m: number | null;
    route: LatLngTuple[];
    stats: RouteStats;
    nodes: Record<string, LatLngTuple>;
    events: VisitEvent[];
};

// Matches ALGORITHMS keys in backend/app/algorithms/registry.py.
export type AlgorithmName =
    "astar" | "dijkstra" | "bidirectional_astar" | "weighted_astar";

export type InclineLevel = "none" | "low" | "medium" | "high";
