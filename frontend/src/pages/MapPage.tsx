/**
 * MapPage.tsx
 * @author Thomas Noakes, Lucas Cunningham, Alexander Thomson
 */

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
    CircleMarker,
    MapContainer,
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
    RouteResponse,
    InclineLevel
} from "../components/graph/GraphTypes";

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

    const events = routeData?.events ?? [];
    const totalSteps = events.length;
    const routeFound = routeData?.found ?? false;

    function handleMapClick(pos: MapPosition) {
        if (!startPosition || (startPosition && endPosition)) {
            setStartPosition(pos);
            setEndPosition(null);
            setRouteData(null);
            setErrorMessage(null);
            setIsPlaying(false);
            setProgress(0);
            setRouteProgress(0);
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

const [inc, setInc] = useState<InclineLevel>("none");
    const [blockArea, setBlockArea] = useState(false);

    const [algo, setAlgo] = useState<AlgorithmName>("astar");
    async function handleSubmit() {
        if (!startPosition || !endPosition) {
            setErrorMessage(
                "Click two points on the map (Start and Destination) first.",
            );
            return;
        }

        //submit choice to backend
        console.log("Submitted Algorithm: " + algo);
        console.log("Submitted Incline: " + inc);
        console.log("Submitted Block Area: " + blockArea);

        setIsLoading(true);
        setErrorMessage(null);
        setIsPlaying(false);
        setProgress(0);
        setRouteProgress(0);

        try {
            const res = await fetch("http://localhost:8000/api/route", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    start: [startPosition.lat, startPosition.lng],
                    end: [endPosition.lat, endPosition.lng],
                    algorithm: algo,
                    incline: inc,
                }),
            });

            if (!res.ok) {
                const errData = (await res.json().catch(() => null)) as {
                    detail?: string;
                } | null;
                throw new Error(
                    errData?.detail ?? `Request failed (${res.status})`,
                );
            }

            const data = (await res.json()) as RouteResponse;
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
                        onChange={(e) => setAlgo(e.target.value as AlgorithmName)}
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
                            onChange={(e) => setBlockArea(e.target.checked)}
                            className="h-5 w-5 cursor-pointer accent-green-400"
                        />
                        Block out area
                    </label>
                </ExpandBox>

                <p className="mt-2 text-muted">
                    Click once for Start, then click again for Destination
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
                        className="h-full w-full"
                    >
                        {/* Fetches and displays map tiles */}
                        <TileLayer
                            attribution={
                                '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                            }
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />

                        {routeData && (
                            <GraphOverlay
                                nodes={routeData.nodes}
                                events={events}
                                progress={progress}
                                route={routeData.route}
                                routeProgress={routeProgress}
                            />
                        )}

                        {/* Handles clicking the map */}
                        <MapClickHandler onSelect={handleMapClick} />

                        {/* Active selection marker (if exists) */}
                        {startPosition && (
                            <CircleMarker
                                center={[
                                    startPosition.lat,
                                    startPosition.lng,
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
                                setRouteData(null);
                                setErrorMessage(null);
                                setIsPlaying(false);
                                setProgress(0);
                                setRouteProgress(0);
                            }}
                        >
                            Clear Selection
                        </Button>
                    )}

                    <Button
                        variant="primary"
                        disabled={isLoading}
                        onClick={() =>
                            void handleSubmit()
                        } /*onclick send choice to backend */
                    >
                        Calculate route
                    </Button>
                </div>

                <div>
                    {blockArea ? (
                        <p className="mt-1 font-mono text-sm text-muted">
                            Block area
                        </p>
                    ) : (
                        <p className="mt-1 text-sm text-muted"></p>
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
