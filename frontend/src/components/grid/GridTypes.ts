/**
* GridTypes.ts
 * @author Alexander Thomson
 */

// Position of a single cell on the grid
export type Coordinate = readonly [row: number, column: number];

// What the backend stores in each grid 0 = wall, 1 = walkable
export type CellValue = 0 | 1;

// Full 2D grid map of rows and columns
export type Grid = readonly (readonly CellValue[])[];

// Data returned by the Python A* algorithm in astar.py
export type SearchResult = {
    found: boolean; 
    path: Coordinate[];
    path_cost: number | null;
    explored_nodes: Coordinate[];
    nodes_explored_count: number;
    runtime_ms: number;
};

// Real-world lat/lng edges of the Exeter map area where the grid is overlaid
export type GridBounds = {
    north: number;
    south: number;
    east: number;
    west: number;
};

// Visual state used to pick the colour of each cell on the map.
export type CellState =
    | "empty"
    | "wall"
    | "start"
    | "destination"
    | "explored"
    | "path";