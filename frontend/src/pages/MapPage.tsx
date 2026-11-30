/**
 * MapPage.tsx
 * @author Thomas Noakes
 */

import { useState } from "react";
import {
    CircleMarker,
    MapContainer,
    TileLayer,
    useMapEvents,
} from "react-leaflet";
import type { LeafletMouseEvent } from "leaflet";
import { Button } from "../components/ui/Button";

import "leaflet/dist/leaflet.css";

import { GridOverlay } from "../components/grid/GridOverlay";
import {
    MOCK_DESTINATION,
    MOCK_EXETER_BOUNDS,
    MOCK_GRID,
    MOCK_START,
} from "../components/grid/mock-grid";

type MapPosition = {
    lat: number;
    lng: number;
};

/**
 * Handles click events on the map and passes the selected coordinates to the
 * provided callback.
 *
 * @param {Object} props - The component's properties.
 * @param {(position: MapPosition) => void} props.onSelect
 *  - Callback invoked with the selected map coordinates
 *
 * @returns {null} Registers map click events without rendering an element.
 */
function MapClickHandler({
    onSelect,
}: {
    onSelect: (position: MapPosition) => void;
}) {
    useMapEvents({
        click(event: LeafletMouseEvent) {
            onSelect({
                lat: event.latlng.lat,
                lng: event.latlng.lng,
            });
        },
    });

    return null;
}

/**
 * Displays an interactive (world) map using OpenStreetMap tiles.
 * The map is initially centred on the University of Exeter, UK.
 * The map can be zoomed and panned. Selections can be made on the map.
 * Selected coordinates are displayed and can be cleared.
 *
 * @returns {JSX.Element} The interactive map page.
 */
export function MapPage() {
    // Use effects to store and edit the current position
    const [selectedPosition, setSelectedPosition] =
        useState<MapPosition | null>(null);

    return (
        <div className="space-y-5">
            {/* Header section */}
            <section>
                <p className="text-sm font-medium text-accent">
                    A* Algorithm Explorer
                </p>

                <h2 className="mt-2 text-3xl font-bold tracking-tight">Map</h2>

                <p className="mt-2 text-muted">Click to select a location</p>
            </section>

            {/* Map section */}
            <section
                className="overflow-hidden rounded-xl
                           border border-border bg-surface"
            >
                <div className="h-[60vh] min-h-90 w-full">
                    {/* Displays the map with leaflet.js */}
                    <MapContainer
                        // Start at Exeter, UK
                        center={[50.735, -3.534]}
                        zoom={13}
                        minZoom={2}
                        scrollWheelZoom
                        className="h-full w-full"
                    >
                        {/* Fetches and displays map tiles */}
                        <TileLayer
                            attribution={
                                '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                            }
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />

                        <GridOverlay
                            grid={MOCK_GRID}
                            bounds={MOCK_EXETER_BOUNDS}
                            start={MOCK_START}
                            destination={MOCK_DESTINATION}
                        />

                        {/* Handles clicking the map */}
                        <MapClickHandler onSelect={setSelectedPosition} />

                        {/* Active selection marker (if exists) */}
                        {selectedPosition && (
                            <CircleMarker
                                center={[
                                    selectedPosition.lat,
                                    selectedPosition.lng,
                                ]}
                                radius={8}
                                pathOptions={{
                                    color: "#ffffff",
                                    weight: 2,
                                    fillColor: "#16a34a",
                                    fillOpacity: 1,
                                }}
                            />
                        )}
                    </MapContainer>
                </div>

                <div
                    className="flex flex-col gap-3 border-t border-border p-4
                               sm:flex-row sm:items-center sm:justify-between"
                >
                    {/* Display the currently-selected location */}
                    <div>
                        <p className="text-sm font-semibold">
                            Selected location
                        </p>

                        {selectedPosition ? (
                            <p className="mt-1 font-mono text-sm text-muted">
                                {selectedPosition.lat.toFixed(5)},{" "}
                                {selectedPosition.lng.toFixed(5)}
                            </p>
                        ) : (
                            <p className="mt-1 text-sm text-muted">
                                Click the map to choose a location.
                            </p>
                        )}
                    </div>

                    {/* Clear selection button */}
                    {selectedPosition && (
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setSelectedPosition(null)}
                        >
                            Clear Selection
                        </Button>
                    )}
                </div>
            </section>

            {/* The OSM Foundation requires attribution for use */}
            <p className="text-xs text-muted">
                Map data &copy; OpenStreetMap contributors.
            </p>
        </div>
    );
}
