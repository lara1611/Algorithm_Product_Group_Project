/**
 * GridGeometry.ts
 * @author Alexander Thomson
 */

import type { GridBounds } from "./GridTypes";

// A single [latitude, longitude] point for Leaflet.
export type LatLngPoint = [lat: number, lng: number];

// South-west and north-east corners of a cell for Leaflet's <Rectangle>.
export type CellLatLngBounds = [LatLngPoint, LatLngPoint];

// Converts a grid cell's (row, col) into its [southWest, northEast] map corners.
export function getCellBounds(
    row: number,
    col: number,
    rowCount: number,
    colCount: number,
    bounds: GridBounds,
): CellLatLngBounds {
    const latStep = (bounds.north - bounds.south) / rowCount;
    const lngStep = (bounds.east - bounds.west) / colCount;

    // Row 0 is the top (north) edge, so latitude decreases as row increases.
    const northLat = bounds.north - row * latStep;
    const southLat = northLat - latStep;

    // Col 0 is the left (west) edge, so longitude increases as col increases.
    const westLng = bounds.west + col * lngStep;
    const eastLng = westLng + lngStep;

    return [
        [southLat, westLng],
        [northLat, eastLng],
    ];
}

// Returns the [lat, lng] centre point of a cell (useful for drawing a route Polyline).
export function getCellCenter(
    row: number,
    col: number,
    rowCount: number,
    colCount: number,
    bounds: GridBounds,
): LatLngPoint {
    const [[southLat, westLng], [northLat, eastLng]] = getCellBounds(
        row,
        col,
        rowCount,
        colCount,
        bounds,
    );

    return [(southLat + northLat) / 2, (westLng + eastLng) / 2];
}