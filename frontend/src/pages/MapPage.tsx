/**
 * MapPage.tsx
 * @author Thomas Noakes, Lucas Cunningham, Alexander Thomson
 */

import { useState } from "react";

import "leaflet/dist/leaflet.css";

import { BlockedAreaControls } from "../components/map/BlockedAreaControls";
import { MapSettings } from "../components/map/MapSettings";
import { RouteMap } from "../components/map/RouteMap";
import type { MapPosition } from "../components/map/types";
import type {
    AlgorithmName,
    InclineLevel,
    RouteResponse,
} from "../components/graph/GraphTypes";
import { Button } from "../components/ui/Button";
import { ErrorPopup } from "../components/ui/ErrorPopup";
import { useBlockedAreas } from "../hooks/useBlockedAreas";
import { useSearchAnimation } from "../hooks/useSearchAnimation";
import { findRoute } from "../services/api";

/**
 * Displays the interactive map, route controls, and search animation.
 *
 * @returns {JSX.Element} The interactive map page.
 */
export function MapPage() {
    const [startPosition, setStartPosition] = useState<MapPosition | null>(
        null,
    );
    const [endPosition, setEndPosition] = useState<MapPosition | null>(null);

    const [routeData, setRouteData] = useState<RouteResponse | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    // Route options
    const [algorithm, setAlgorithm] = useState<AlgorithmName>("astar");
    const [incline, setIncline] = useState<InclineLevel>("none");

    const blockedAreas = useBlockedAreas();

    const totalSteps = routeData?.events.length ?? 0;
    const routeFound = routeData?.found ?? false;
    const animation = useSearchAnimation(totalSteps, routeFound);

    /**
     * Clears any calculated route and stops the animation. Used whenever the
     * inputs change so stale results are not left on the map.
     */
    function resetRoute() {
        setRouteData(null);
        setErrorMessage(null);
        animation.reset();
    }

    function handleMapClick(pos: MapPosition) {
        // While drawing, every click adds a vertex to the blocked polygon.
        if (blockedAreas.drawing) {
            blockedAreas.addPoint([pos.lat, pos.lng]);
            return;
        }

        if (!startPosition || (startPosition && endPosition)) {
            setStartPosition(pos);
            setEndPosition(null);
            resetRoute();
        } else {
            setEndPosition(pos);
        }
    }

    function handleFinishDraftArea() {
        if (blockedAreas.finish()) {
            resetRoute();
        }
    }

    function handleClearAvoidAreas() {
        blockedAreas.clear();
        resetRoute();
    }

    async function handleSubmit() {
        if (!startPosition || !endPosition) {
            setErrorMessage(
                "Click two points on the map (Start and Destination) first.",
            );
            return;
        }

        // Don't silently ignore an unfinished polygon.
        if (blockedAreas.draft.length > 0) {
            setErrorMessage(
                "Finish the blocked area (or undo its points) before calculating a route.",
            );
            return;
        }

        setIsLoading(true);
        setErrorMessage(null);
        animation.reset();

        try {
            const data = await findRoute({
                start: [startPosition.lat, startPosition.lng],
                end: [endPosition.lat, endPosition.lng],
                algorithm,
                incline,
                // Omit the field entirely when nothing is blocked out so the
                // request stays identical to the simple case.
                ...(blockedAreas.areas.length > 0
                    ? { avoid_areas: blockedAreas.areas }
                    : {}),
            });

            setRouteData(data);
            if (!data.found) {
                // Surface the miss as a dismissible popup rather than a status.
                setErrorMessage("No route found between those points.");
            } else {
                animation.play();
            }
        } catch (err) {
            setRouteData(null);
            setErrorMessage(
                err instanceof Error ? err.message : "Failed to fetch route",
            );
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="space-y-5">
            {/* Dismissible error surfaced when a route or the backend misbehaves */}
            <ErrorPopup
                message={errorMessage}
                onClose={() => setErrorMessage(null)}
            />

            {/* Header section */}
            <section>
                <p className="text-sm font-medium text-accent">
                    A* Algorithm Explorer
                </p>

                <h2 className="mt-2 text-3xl font-bold tracking-tight">Map</h2>

                <div className="mt-5">
                    <MapSettings
                        algorithm={algorithm}
                        onAlgorithmChange={setAlgorithm}
                        incline={incline}
                        onInclineChange={setIncline}
                        blockArea={blockedAreas.drawing}
                        onBlockAreaChange={blockedAreas.setDrawingMode}
                    />
                </div>

                <p className="mt-3 text-sm text-muted">
                    {blockedAreas.drawing
                        ? "Click the map to add points, then click the first point (or Finish area) to close the polygon."
                        : "Click once for Start, then click again for Destination"}
                </p>
            </section>

            {/* Map section */}
            <section
                className="overflow-hidden rounded-xl
                           border border-border bg-surface"
            >
                <RouteMap
                    startPosition={startPosition}
                    endPosition={endPosition}
                    routeData={routeData}
                    progress={animation.progress}
                    routeProgress={animation.routeProgress}
                    avoidAreas={blockedAreas.areas}
                    draftArea={blockedAreas.draft}
                    drawing={blockedAreas.drawing}
                    onMapClick={handleMapClick}
                    onFinishArea={handleFinishDraftArea}
                />

                <BlockedAreaControls
                    drawing={blockedAreas.drawing}
                    areas={blockedAreas.areas}
                    draft={blockedAreas.draft}
                    onFinish={handleFinishDraftArea}
                    onUndo={blockedAreas.undoPoint}
                    onClear={handleClearAvoidAreas}
                />

                <div
                    className="flex flex-col gap-3 border-t border-border p-4
                               sm:flex-row sm:items-center sm:justify-between"
                >
                    {/* Display the currently-selected location */}
                    <div>
                        <p className="text-sm font-semibold">
                            {isLoading
                                ? "Calculating route..."
                                : routeData &&
                                    routeData.found &&
                                    routeData.distance_m !== null
                                  ? `Distance: ${routeData.distance_m.toFixed(1)} m · Visited ${routeData.stats.visited} nodes (${routeData.stats.runtime_ms.toFixed(2)} ms)`
                                  : "Selected locations"}
                        </p>

                        <p className="mt-1 font-mono text-sm text-muted">
                            Start:{" "}
                            {startPosition
                                ? `${startPosition.lat.toFixed(5)}, ${startPosition.lng.toFixed(5)}`
                                : "Click map"}{" "}
                            | Destination:{" "}
                            {endPosition
                                ? `${endPosition.lat.toFixed(5)}, ${endPosition.lng.toFixed(5)}`
                                : "Click map"}
                        </p>
                    </div>

                    {/* Clear selection button */}
                    {(startPosition || endPosition) && (
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => {
                                setStartPosition(null);
                                setEndPosition(null);
                                resetRoute();
                            }}
                        >
                            Clear Selection
                        </Button>
                    )}

                    <Button
                        variant="primary"
                        disabled={isLoading}
                        onClick={() => void handleSubmit()}
                    >
                        Calculate route
                    </Button>
                </div>
            </section>

            {/* The OSM Foundation requires attribution for use */}
            <p className="text-xs text-muted">
                Map data &copy; OpenStreetMap contributors.
            </p>
        </div>
    );
}
