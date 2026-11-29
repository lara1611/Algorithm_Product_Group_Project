/**
 * GridOverlay.tsx
 * @author Alexander Thomson
 */

import { Rectangle } from "react-leaflet";

import { getCellBounds } from "./GridGeometry";
import { CELL_STYLES, getCellState } from "./GridStyles";
import type { Coordinate, Grid, GridBounds } from "./GridTypes";

// Props required to draw the 2D grid on top of the Leaflet map
type GridOverlayProps = {
    grid: Grid;
    bounds: GridBounds;
    start: Coordinate;
    destination: Coordinate;
};

// Renders each grid cell as a Leaflet Rectangle inside MapContainer>
export function GridOverlay({
    grid,
    bounds,
    start,
    destination,
}: GridOverlayProps) {
    const rowCount = grid.length;
    const colCount = grid[0]?.length ?? 0;

    // Skip rendering if the grid is empty.
    if (rowCount === 0 || colCount === 0) {
        return null;
    }

    return (
        <>
            {grid.map((rowData, row) =>
                rowData.map((cellValue, col) => {
                    const state = getCellState(
                        row,
                        col,
                        cellValue,
                        start,
                        destination,
                    );
                    const cellBounds = getCellBounds(
                        row,
                        col,
                        rowCount,
                        colCount,
                        bounds,
                    );

                    return (
                        <Rectangle
                            key={`${row}-${col}`}
                            bounds={cellBounds}
                            pathOptions={CELL_STYLES[state]}
                            interactive={false}
                        />
                    );
                }),
            )}
        </>
    );
}