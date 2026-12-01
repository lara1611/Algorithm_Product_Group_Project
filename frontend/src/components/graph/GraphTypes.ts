/**
 * GraphTypes.ts
 * @author Alexander Thomson
 */

// Coordinate tuple from backend ([lng, lat] per API spec).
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

// Matches RouteStats in backend response.
export type RouteStats = {
    visited: number;
    runtime_ms: number;
};

// Matches RouteResponse in backend response.
export type RouteResponse = {
    algorithm: string;
    found: boolean;
    distance_m: number | null;
    route: LatLngTuple[];
    stats: RouteStats;
    nodes: Record<string, LatLngTuple>;
    events: VisitEvent[];
};

// Supported algorithm identifiers matching backend/app/algorithms/.
export type AlgorithmName =
    | "astar"
    | "weighted_astar"
    | "dijkstra"
    | "bidirectional";