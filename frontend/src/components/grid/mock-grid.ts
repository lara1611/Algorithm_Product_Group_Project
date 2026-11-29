/**
 * MockGrid.ts
 * @author Alexander Thomson
 */

import type { Coordinate, Grid, GridBounds, SearchResult } from "./GridTypes";

// 9x10 sample grid copied from backend/app/algorithms/astar.py (0 = wall, 1 = walkable).
export const MOCK_GRID: Grid = [
    [1, 0, 1, 1, 1, 1, 0, 1, 1, 1],
    [1, 1, 1, 0, 1, 1, 1, 0, 1, 1],
    [1, 1, 1, 0, 1, 1, 0, 1, 0, 1],
    [0, 0, 1, 0, 1, 0, 0, 0, 0, 1],
    [1, 1, 1, 0, 1, 1, 1, 0, 1, 0],
    [1, 0, 1, 1, 1, 1, 0, 1, 0, 0],
    [1, 0, 0, 0, 0, 1, 0, 0, 0, 1],
    [1, 0, 1, 1, 1, 1, 0, 1, 1, 1],
    [1, 1, 1, 0, 0, 0, 1, 0, 0, 1],
];

// Start and destination coordinates matching the backend demo.
export const MOCK_START: Coordinate = [8, 0];
export const MOCK_DESTINATION: Coordinate = [0, 0];

// Lat/lng bounding box centred on Exeter ([50.735, -3.534]) for the Leaflet overlay.
export const MOCK_EXETER_BOUNDS: GridBounds = {
    north: 50.745,
    south: 50.725,
    east: -3.514,
    west: -3.554,
};

// Mock A* output used to build and test the animation before the API exists.
export const MOCK_SEARCH_RESULT: SearchResult = {
    found: true,
    path: [
        [8, 0],
        [7, 0],
        [6, 0],
        [5, 0],
        [4, 1],
        [3, 2],
        [2, 1],
        [1, 0],
        [0, 0],
    ],
    path_cost: 9.657,
    explored_nodes: [
        [8, 0],
        [7, 0],
        [8, 1],
        [6, 0],
        [5, 0],
        [4, 0],
        [4, 1],
        [4, 2],
        [3, 2],
        [2, 2],
        [2, 1],
        [1, 1],
        [1, 0],
        [0, 0],
    ],
    nodes_explored_count: 14,
    runtime_ms: 0.42,
};