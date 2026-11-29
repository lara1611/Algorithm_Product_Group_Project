/**
 * GridStyles.ts
 * @author Alexander Thomson
 */

import type { PathOptions } from "leaflet";

import type { CellState, CellValue, Coordinate } from "./GridTypes";

// Maps each visual CellState to its Leaflet colour, border, and transparency.
export const CELL_STYLES: Record<CellState, PathOptions> = {
    empty: {
        color: "#64748b", // Subtle slate grid lines so streets stay visible.
        weight: 1,
        opacity: 0.25,
        fillOpacity: 0,
    },
    wall: {
        color: "#1e293b",
        weight: 1,
        opacity: 0.4,
        fillColor: "#1e293b",
        fillOpacity: 0.65,
    },
    start: {
        color: "#15803d",
        weight: 2,
        opacity: 0.9,
        fillColor: "#22c55e",
        fillOpacity: 0.7,
    },
    destination: {
        color: "#b91c1c",
        weight: 2,
        opacity: 0.9,
        fillColor: "#ef4444",
        fillOpacity: 0.7,
    },
    explored: {
        color: "#2563eb",
        weight: 1,
        opacity: 0.4,
        fillColor: "#60a5fa",
        fillOpacity: 0.45,
    },
    path: {
        color: "#ca8a04",
        weight: 2,
        opacity: 0.9,
        fillColor: "#facc15",
        fillOpacity: 0.75,
    },
};

// Decides which visual state a cell has, checking in priority order.
export function getCellState(
    row: number,
    col: number,
    cellValue: CellValue,
    start: Coordinate,
    destination: Coordinate,
): CellState {
    if (row === start[0] && col === start[1]) {
        return "start";
    }
    if (row === destination[0] && col === destination[1]) {
        return "destination";
    }
    if (cellValue === 0) {
        return "wall";
    }
    return "empty";
}