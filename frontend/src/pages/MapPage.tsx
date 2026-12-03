/**
 * MapPage.tsx
 * @author Thomas Noakes, Lucas Cunningham, Alexander Thomson
 */

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
    CircleMarker,
    MapContainer,
    Polygon,
    Polyline,
    TileLayer,
    useMapEvents,
} from "react-leaflet";
import type { LeafletMouseEvent } from "leaflet";
import { Button } from "../components/ui/Button";
import { Cog } from "lucide-react";

import "leaflet/dist/leaflet.css";

import { GraphOverlay } from "../components/graph/GraphOverlay";
import type {
    AlgorithmName,
    LatLngTuple,
    RouteResponse,
    InclineLevel,
} from "../components/graph/GraphTypes";
import { findRoute } from "../services/api";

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

//choices for dropdown list

//dropdown list fucntion
export default function AlgoChoice() {
    //const [algo, setAlgo] = useState("")
    //const [algo, setAlgo] = useState("") - return from backend
}

/**
 * Displays an interactive (world) map using OpenStreetMap tiles.
 * The map is initially centred on the University of Exeter, UK.
 * The map can be zoomed and panned. Selections can be made on the map.
 * Selected coordinates are displayed and can be cleared.
 *
 * @returns {JSX.Element} The interactive map page.
 */
function ExpandBox({
    title,
    children,
}: {
    title: string;
    children: ReactNode;
}) {
    const [open, setOpen] = useState(false);

    return (
        <div className="max-w-xs rounded-xl border border-white/20 bg-white/5">
            <Button
                variant="ghost"
                onClick={() => setOpen(!open)}
                aria-expanded={open}
                className="h-auto! w-full justify-between px-6 py-5 text-left text-2xl! font-bold!"
            >
                <Cog
                    className={`size-6! transition-transform duration-300 ${open ? "rotate-180" : ""}`}
                />
                {title}
            </Button>

            {open && <div className="px-6 pb-5">{children}</div>}
        </div>
    );
}

const STEPS_PER_SECOND = 150;

export function MapPage() {
    // Use effects to store and edit the current position
    const [startPosition, setStartPosition] = useState<MapPosition | null>(
        null,
    );
    const [endPosition, setEndPosition] = useState<MapPosition | null>(null);

    // Animation state starts at 0 so the overlay stays hidden until played.
    const [routeData, setRouteData] = useState<RouteResponse | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [progress, setProgress] = useState(0);
    const [routeProgress, setRouteProgress] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const lastFrameTimeRef = useRef<number | null>(null);

    // Route options
    const [inc, setInc] = useState<InclineLevel>("none");
    const [algo, setAlgo] = useState<AlgorithmName>("astar");

    // Blocked areas: completed polygons, plus the polygon being drawn.
    const [blockArea, setBlockArea] = useState(false);
    const [avoidAreas, setAvoidAreas] = useState<LatLngTuple[][]>([]);
    const [draftArea, setDraftArea] = useState<LatLngTuple[]>([]);

    const events = routeData?.events ?? [];
    const totalSteps = events.length;
    const routeFound = routeData?.found ?? false;

    /**
     * Clears any calculated route and stops the animation. Used whenever the
     * inputs change so stale results are not left on the map.
     */
    function resetRoute() {
        setRouteData(null);
        setErrorMessage(null);
        setIsPlaying(false);
        setProgress(0);
        setRouteProgress(0);
    }

    function handleMapClick(pos: MapPosition) {
        // While drawing, every click adds a vertex to the blocked polygon.
        if (blockArea) {
            setDraftArea((prev) => [...prev, [pos.lat, pos.lng]]);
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

    // Advances the explored edge animation at 60fps while playing.
    useEffect(() => {
        if (!isPlaying) {
            lastFrameTimeRef.current = null;
            return;
        }

        let frameId = 0;

        const tick = (now: number) => {
            if (lastFrameTimeRef.current === null) {
                lastFrameTimeRef.current = now;
            }
            const dtSeconds = (now - lastFrameTimeRef.current) / 1000;
            lastFrameTimeRef.current = now;

            setProgress((prev) => {
                if (prev < totalSteps) {
                    return Math.min(
                        prev + dtSeconds * STEPS_PER_SECOND,
                        totalSteps,
                    );
                }
                return prev;
            });

            frameId = window.requestAnimationFrame(tick);
        };

        frameId = window.requestAnimationFrame(tick);
        return () => window.cancelAnimationFrame(frameId);
    }, [isPlaying, totalSteps]);

    // Sweeps the final yellow route smoothly once exploration finishes.
    useEffect(() => {
        if (!isPlaying || progress < totalSteps) {
            return;
        }
        if (!routeFound) {
            const stopId = window.requestAnimationFrame(() => {
                setIsPlaying(false);
            });
            return () => window.cancelAnimationFrame(stopId);
        }

        let frameId = 0;
        let prevTime: number | null = null;

        const sweepRoute = (now: number) => {
            if (prevTime === null) {
                prevTime = now;
            }
            const dt = (now - prevTime) / 1000;
            prevTime = now;

            setRouteProgress((prev) => {
                const next = Math.min(prev + dt / 0.6, 1);
                if (next >= 1) {
                    setIsPlaying(false);
                }
                return next;
            });

            frameId = window.requestAnimationFrame(sweepRoute);
        };

        frameId = window.requestAnimationFrame(sweepRoute);
        return () => window.cancelAnimationFrame(frameId);
    }, [isPlaying, progress, totalSteps, routeFound]);

    const algos = [
        { value: "astar", label: "A* Algorithm" },
        { value: "dijkstra", label: "Djikstra's Algorithm" },
        { value: "bidirectional_astar", label: "Bidirectional A*" },
        { value: "weighted_astar", label: "Weighted A*" },
    ];

    const incline: { value: InclineLevel; label: string }[] = [
        { value: "none", label: "No Incline Included" },
        { value: "low", label: "Low Effect of Incline" },
        { value: "medium", label: "Medium Effect of Incline" },
        { value: "high", label: "High Effect of Incline" },
    ];

    // Turning drawing off discards an unfinished polygon but keeps the areas
    // that have already been closed.
    function handleDrawModeChange(enabled: boolean) {
        setBlockArea(enabled);
        if (!enabled) {
            setDraftArea([]);
        }
    }

    // Close the current draft if it has enough points to form a polygon.
    function finishDraftArea() {
        if (draftArea.length < 3) {
            return;
        }
        setAvoidAreas((prev) => [...prev, draftArea]);
        setDraftArea([]);
        resetRoute();
    }

    function undoDraftPoint() {
        setDraftArea((prev) => prev.slice(0, -1));
    }

    function clearAvoidAreas() {
        setAvoidAreas([]);
        setDraftArea([]);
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
        if (draftArea.length > 0) {
            setErrorMessage(
                "Finish the blocked area (or undo its points) before calculating a route.",
            );
            return;
        }

        setIsLoading(true);
        setErrorMessage(null);
        setIsPlaying(false);
        setProgress(0);
        setRouteProgress(0);

        try {
            const data = await findRoute({
                start: [startPosition.lat, startPosition.lng],
                end: [endPosition.lat, endPosition.lng],
                algorithm: algo,
                incline: inc,
                // Omit the field entirely when nothing is blocked out so the
                // request stays identical to the simple case.
                ...(avoidAreas.length > 0 ? { avoid_areas: avoidAreas } : {}),
            });

            setRouteData(data);
            setIsPlaying(true);
        } catch (err) {
            setRouteData(null);
            setErrorMessage(
                err instanceof Error ? err.message : "Failed to fetch route",
            );
        } finally {
            setIsLoading(false);
        }
    }

    // A draft needs a closing segment back to its first point to render as a
    // filled polygon (at least three points are required).
    const draftClosed: LatLngTuple[] | null =
        draftArea.length >= 3 && draftArea[0]
            ? [...draftArea, draftArea[0]]
            : null;

    return (
        <div className="space-y-5">
            {/* Header section */}
            <section>
                <p className="text-sm font-medium text-accent">
                    A* Algorithm Explorer
                </p>

                <h2 className="mt-2 text-3xl font-bold tracking-tight">Map</h2>
                <br></br>

                <label
                    htmlFor="start"
                    className="text-lg font-semibold"
                ></label>

                <ExpandBox title="Settings">
                    <br></br>
                    <select
                        id="start"
                        value={algo}
                        onChange={(e) =>
                            setAlgo(e.target.value as AlgorithmName)
                        }
                        className="w-64 rounded-lg border-2 border-white/20 bg-white/5 px-4 py-2 cursor-pointer
                    hover:border-green-400 focus:outline-none focus:border-green-400"
                    >
                        {/*<option value="" disabled>Choose an algorithm…</option>*/}
                        {algos.map((loc) => (
                            <option
                                key={loc.value}
                                value={loc.value}
                                className="bg-gray-900"
                            >
                                {loc.label}
                            </option>
                        ))}
                    </select>

                    <br></br>

                    <select /**incline button */
                        id="incline-select"
                        aria-label="Incline Effect"
                        value={inc}
                        onChange={(e) => setInc(e.target.value as InclineLevel)}
                        className="w-64 rounded-lg border-2 border-white/20 bg-white/5 px-4 py-2 cursor-pointer
                    hover:border-green-400 focus:outline-none focus:border-green-400"
                    >
                        {/*<option value="" disabled>Choose inclusion of incline</option>*/}
                        {incline.map((loc) => (
                            <option
                                key={loc.value}
                                value={loc.value}
                                className="bg-gray-900"
                            >
                                {loc.label}
                            </option>
                        ))}
                    </select>

                    {/** 
                <Button onClick={handleIncSubmit}/*onclick send choice to backend >
                    Submit
                </Button>
                */}

                    <br></br>

                    <label className="flex items-center gap-2 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={blockArea}
                            onChange={(e) =>
                                handleDrawModeChange(e.target.checked)
                            }
                            className="h-5 w-5 cursor-pointer accent-green-400"
                        />
                        Block out area
                    </label>
                </ExpandBox>

                <p className="mt-2 text-muted">
                    {blockArea
                        ? "Click the map to add points, then click the first point (or Finish area) to close the polygon."
                        : "Click once for Start, then click again for Destination"}
                </p>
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
                        preferCanvas
                        className={`h-full w-full ${blockArea ? "cursor-crosshair!" : ""}`}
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
                                events={events}
                                progress={progress}
                                route={routeData.route}
                                routeProgress={routeProgress}
                            />
                        )}

                        {/* Outline and vertices of the polygon being drawn */}
                        {draftClosed ? (
                            <Polygon
                                positions={draftClosed}
                                pathOptions={{
                                    color: "#f97316",
                                    weight: 3,
                                    dashArray: "6 6",
                                    fillColor: "#fb923c",
                                    fillOpacity: 0.2,
                                }}
                                interactive={false}
                            />
                        ) : draftArea.length === 2 ? (
                            <Polyline
                                positions={draftArea}
                                pathOptions={{
                                    color: "#f97316",
                                    weight: 3,
                                    dashArray: "6 6",
                                }}
                                interactive={false}
                            />
                        ) : null}

                        {draftArea.map((point, index) => (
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
                                    index === 0 && draftArea.length >= 3
                                        ? { click: finishDraftArea }
                                        : undefined
                                }
                            />
                        ))}

                        {/* Handles clicking the map */}
                        <MapClickHandler onSelect={handleMapClick} />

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

                {/* Drawing controls for blocked-out areas */}
                {(blockArea || avoidAreas.length > 0) && (
                    <div
                        className="flex flex-col gap-3 border-t border-border
                                   bg-red-500/5 p-4 sm:flex-row sm:items-center
                                   sm:justify-between"
                    >
                        <div>
                            <p className="text-sm font-semibold">
                                {draftArea.length > 0
                                    ? `Drawing blocked area · ${draftArea.length} point${draftArea.length === 1 ? "" : "s"}${avoidAreas.length > 0 ? ` · ${avoidAreas.length} closed` : ""}`
                                    : blockArea
                                      ? `Drawing blocked area${avoidAreas.length > 0 ? ` · ${avoidAreas.length} closed` : " · click the map to start"}`
                                      : `Blocked areas: ${avoidAreas.length}`}
                            </p>
                            <p className="mt-1 text-xs text-muted">
                                {blockArea
                                    ? "Add at least 3 points, then click the first point or Finish area. Untick Block out area to select a route."
                                    : "These areas are excluded from the next route calculation."}
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <Button
                                size="sm"
                                onClick={finishDraftArea}
                                disabled={draftArea.length < 3}
                            >
                                Finish area
                            </Button>
                            <Button
                                size="sm"
                                onClick={undoDraftPoint}
                                disabled={draftArea.length === 0}
                            >
                                Undo point
                            </Button>
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={clearAvoidAreas}
                                disabled={
                                    avoidAreas.length === 0 &&
                                    draftArea.length === 0
                                }
                            >
                                Clear areas
                            </Button>
                        </div>
                    </div>
                )}

                <div
                    className="flex flex-col gap-3 border-t border-border p-4
                               sm:flex-row sm:items-center sm:justify-between"
                >
                    {/* Display the currently-selected location */}
                    <div>
                        <p className="text-sm font-semibold">
                            {isLoading
                                ? "Calculating route..."
                                : errorMessage
                                  ? errorMessage
                                  : routeData &&
                                      routeData.found &&
                                      routeData.distance_m !== null
                                    ? `Distance: ${routeData.distance_m.toFixed(1)} m · Visited ${routeData.stats.visited} nodes (${routeData.stats.runtime_ms.toFixed(2)} ms)`
                                    : routeData && !routeData.found
                                      ? "No route found between those points"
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
