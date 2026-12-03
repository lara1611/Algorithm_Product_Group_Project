/**
 * RouteMap.tsx
 * @author Thomas Noakes, Alexander Thomson
 */

import {
    CircleMarker,
    MapContainer,
    Polygon,
    Polyline,
    TileLayer,
} from "react-leaflet";

import { GraphOverlay } from "../graph/GraphOverlay";
import type { LatLngTuple, RouteResponse } from "../graph/GraphTypes";
import { MapClickHandler } from "./MapClickHandler";
import type { MapPosition } from "./types";

type DraftAreaProps = {
    points: LatLngTuple[];
    onFinish: () => void;
};

/**
 * Renders the outline and vertices of the polygon currently being drawn.
 *
 * @param {DraftAreaProps} props - Draft points and the finish callback.
 *
 * @returns {JSX.Element | null} The draft overlay, if it has points.
 */
function DraftArea({ points, onFinish }: DraftAreaProps) {
    if (points.length === 0) {
        return null;
    }

    const closed: LatLngTuple[] | null =
        points.length >= 3 && points[0] ? [...points, points[0]] : null;

    return (
        <>
            {closed ? (
                <Polygon
                    positions={closed}
                    pathOptions={{
                        color: "#f97316",
                        weight: 3,
                        dashArray: "6 6",
                        fillColor: "#fb923c",
                        fillOpacity: 0.2,
                    }}
                    interactive={false}
                />
            ) : points.length === 2 ? (
                <Polyline
                    positions={points}
                    pathOptions={{
                        color: "#f97316",
                        weight: 3,
                        dashArray: "6 6",
                    }}
                    interactive={false}
                />
            ) : null}

            {points.map((point, index) => (
                <CircleMarker
                    key={`draft-point-${index}`}
                    center={point}
                    radius={index === 0 ? 7 : 5}
                    pathOptions={{
                        color: "#ffffff",
                        weight: 2,
                        fillColor: "#f97316",
                        fillOpacity: 1,
                    }}
                    bubblingMouseEvents={false}
                    eventHandlers={
                        index === 0 && points.length >= 3
                            ? { click: onFinish }
                            : undefined
                    }
                />
            ))}
        </>
    );
}

type RouteMapProps = {
    startPosition: MapPosition | null;
    endPosition: MapPosition | null;
    routeData: RouteResponse | null;
    progress: number;
    routeProgress: number;
    avoidAreas: LatLngTuple[][];
    draftArea: LatLngTuple[];
    drawing: boolean;
    onMapClick: (position: MapPosition) => void;
    onFinishArea: () => void;
};

/**
 * Leaflet map with the route overlay, endpoint markers, and blocked areas.
 *
 * @param {RouteMapProps} props - Map state and interaction callbacks.
 *
 * @returns {JSX.Element} The configured map container.
 */
export function RouteMap({
    startPosition,
    endPosition,
    routeData,
    progress,
    routeProgress,
    avoidAreas,
    draftArea,
    drawing,
    onMapClick,
    onFinishArea,
}: RouteMapProps) {
    return (
        <div className="h-[60vh] min-h-90 w-full">
            <MapContainer
                // Start at Exeter, UK
                center={[50.735, -3.534]}
                zoom={13}
                minZoom={2}
                scrollWheelZoom
                preferCanvas
                className={`h-full w-full ${drawing ? "cursor-crosshair!" : ""}`}
            >
                {/* Fetches and displays map tiles */}
                <TileLayer
                    attribution={
                        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    }
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {/* Areas excluded from the graph by the backend */}
                {avoidAreas.map((area, index) => (
                    <Polygon
                        key={`blocked-area-${index}`}
                        positions={area}
                        pathOptions={{
                            color: "#dc2626",
                            weight: 2,
                            fillColor: "#ef4444",
                            fillOpacity: 0.25,
                        }}
                        interactive={false}
                    />
                ))}

                {routeData && (
                    <GraphOverlay
                        nodes={routeData.nodes}
                        events={routeData.events}
                        progress={progress}
                        route={routeData.route}
                        routeProgress={routeProgress}
                    />
                )}

                <DraftArea points={draftArea} onFinish={onFinishArea} />

                {/* Handles clicking the map */}
                <MapClickHandler onSelect={onMapClick} />

                {/* Active selection marker (if exists) */}
                {startPosition && (
                    <CircleMarker
                        center={[startPosition.lat, startPosition.lng]}
                        radius={8}
                        pathOptions={{
                            color: "#ffffff",
                            weight: 2,
                            fillColor: "#16a34a",
                            fillOpacity: 1,
                        }}
                    />
                )}
                {endPosition && (
                    <CircleMarker
                        center={[endPosition.lat, endPosition.lng]}
                        radius={8}
                        pathOptions={{
                            color: "#ffffff",
                            weight: 2,
                            fillColor: "#dc2626",
                            fillOpacity: 1,
                        }}
                    />
                )}
            </MapContainer>
        </div>
    );
}
