/**
 * MapPage.tsx
 * @author Thomas Noakes, Lucas Cunningham
 */

import { useEffect, useState, type ReactNode } from "react";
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
import { MOCK_ROUTE_RESPONSE } from "../components/graph/MockGraph";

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

export function MapPage() {
    // Use effects to store and edit the current position
    const [selectedPosition, setSelectedPosition] =
        useState<MapPosition | null>(null);

    // Animation state starts at 0 so the overlay stays hidden until played.
    const [visibleStepCount, setVisibleStepCount] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [speedMs, setSpeedMs] = useState(400);

    const events = MOCK_ROUTE_RESPONSE.events;
    const totalSteps = events.length;
    const isFinished = visibleStepCount >= totalSteps;
    const routeProgress = isFinished && MOCK_ROUTE_RESPONSE.found ? 1 : 0;

    // Advances the explored edge animation on an interval while playing.
    useEffect(() => {
        if (!isPlaying) {
            return;
        }

        const timerId = window.setInterval(() => {
            setVisibleStepCount((prev) => {
                const next = prev + 1;
                if (next >= totalSteps) {
                    setIsPlaying(false);
                    return totalSteps;
                }
                return next;
            });
        }, speedMs);

        return () => window.clearInterval(timerId);
    }, [isPlaying, totalSteps, speedMs]);

    // Starts or replays the search animation from the beginning if already finished.
    function handlePlay() {
        if (visibleStepCount >= totalSteps) {
            setVisibleStepCount(0);
        }
        setIsPlaying(true);
    }

    // Pauses automatic step playback.
    function handlePause() {
        setIsPlaying(false);
    }

    // Advances the search by a single explored node/edge.
    function handleStep() {
        setIsPlaying(false);
        setVisibleStepCount((prev) => Math.min(prev + 1, totalSteps));
    }

    // Clears all explored edges and resets the animation to step 0.
    function handleReset() {
        setIsPlaying(false);
        setVisibleStepCount(0);
    }

    const algos = [
        { value: "a-star", label: "A* Algorithm" },
        { value: "djikstra", label: "Djikstra's Algorithm" },
        { value: "bi-directional", label: "Bidirectional A*" },
        { value: "weighted", label: "Weighted A*" },
    ];

    const incline = [
        { value: "none", label: "No Incline Included" },
        { value: "low", label: "Low Effect of Incline" },
        { value: "medium", label: "Medium Effect of Incline" },
        { value: "high", label: "High Effect of Incline" },
    ];

    const [inc, setInc] = useState("");
    const [blockArea, setBlockArea] = useState(false);

    const [algo, setAlgo] = useState("");
    async function handleSubmit() {
        if (algo !== "") {
            //submit choice to backend
            console.log("Submitted Algorithm: " + algo);
            console.log("Submitted Incline: " + inc);
            console.log("Submitted Block Area: " + blockArea);
        } else {
            console.log("No choice");
        }

        /** 
        const res = await fetch("http://localhost:8000/route", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ algo }),          // sends {"start": "kings-cross"}
    });
    const data = await res.json();
    setResult(data.message);
    */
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
                        onChange={(e) => setAlgo(e.target.value)}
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
                        id="start"
                        value={inc}
                        onChange={(e) => setInc(e.target.value)}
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

                        <GraphOverlay
                            nodes={MOCK_ROUTE_RESPONSE.nodes}
                            events={events}
                            progress={visibleStepCount}
                            route={MOCK_ROUTE_RESPONSE.route}
                            routeProgress={routeProgress}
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

                {/* A* Search Animation Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3">
                    <div className="flex items-center gap-2">
                        {isPlaying ? (
                            <button
                                type="button"
                                onClick={handlePause}
                                className="rounded-md bg-amber-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-amber-600"
                            >
                                Pause
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={handlePlay}
                                className="rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
                            >
                                Play
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={handleStep}
                            disabled={isFinished}
                            className="rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Step
                        </button>

                        <button
                            type="button"
                            onClick={handleReset}
                            disabled={visibleStepCount === 0 && !isPlaying}
                            className="rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Reset
                        </button>
                    </div>

                    <div className="flex items-center gap-3">
                        <label className="flex items-center gap-1.5 text-xs font-medium text-muted">
                            Speed
                            <select
                                aria-label="Animation speed"
                                value={speedMs}
                                onChange={(event) =>
                                    setSpeedMs(Number(event.target.value))
                                }
                                className="rounded-md border border-border bg-surface px-2 py-1 text-xs"
                            >
                                <option value={800}>0.5x</option>
                                <option value={400}>1x</option>
                                <option value={150}>2.5x</option>
                            </select>
                        </label>

                        <span className="font-mono text-xs text-muted">
                            Step {visibleStepCount} / {totalSteps}
                        </span>
                    </div>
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

                    <Button
                        variant="primary"
                        onClick={
                            handleSubmit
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
