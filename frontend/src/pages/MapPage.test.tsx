/**
 * MapPage.test.tsx
 * @author Thomas Noakes, Alexander Thomson
 */

import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
    act,
    cleanup,
    render,
    screen,
    fireEvent,
    waitFor,
} from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";

import { MapPage } from "./MapPage";

// Leaflet needs real layout measurements that jsdom cannot provide, so replace
// react-leaflet with lightweight stand-ins. The mocks expose the props they
// receive through data attributes and capture the map's click handler so that
// selections can be simulated.
type MapClickEvent = { latlng: { lat: number; lng: number } };

const mapEvents = vi.hoisted(() => ({
    click: undefined as ((event: MapClickEvent) => void) | undefined,
}));

vi.mock("react-leaflet", () => ({
    MapContainer: ({
        children,
        center,
        zoom,
        minZoom,
        scrollWheelZoom,
    }: {
        children?: ReactNode;
        center?: [number, number];
        zoom?: number;
        minZoom?: number;
        scrollWheelZoom?: boolean;
    }) => (
        <div
            data-testid="map-container"
            data-center={JSON.stringify(center)}
            data-zoom={zoom}
            data-min-zoom={minZoom}
            data-scroll-wheel-zoom={String(scrollWheelZoom)}
        >
            {children}
        </div>
    ),

    TileLayer: ({
        url,
        attribution,
    }: {
        url?: string;
        attribution?: string;
    }) => (
        <div
            data-testid="tile-layer"
            data-url={url}
            data-attribution={attribution}
        />
    ),

    Polyline: () => <div data-testid="graph-polyline" />,

    Polygon: ({ positions }: { positions?: unknown }) => (
        <div
            data-testid="blocked-polygon"
            data-positions={JSON.stringify(positions)}
        />
    ),

    CircleMarker: ({
        center,
        radius,
    }: {
        center?: [number, number];
        radius?: number;
    }) => (
        <div
            data-testid="circle-marker"
            data-center={JSON.stringify(center)}
            data-radius={radius}
        />
    ),

    useMapEvents: (handlers: { click?: (event: MapClickEvent) => void }) => {
        mapEvents.click = handlers.click;
        return {};
    },
}));

/**
 * Reset the captured map handlers before each test.
 */
beforeEach(() => {
    mapEvents.click = undefined;
});

/**
 * After each test, unmount the rendered page so that tests start cleanly.
 */
afterEach(() => {
    cleanup();
});

/**
 * Render the map page.
 *
 * @returns {RenderResult} The rendered page.
 */
function renderMapPage() {
    return render(<MapPage />);
}

/**
 * Simulate clicking the map at the given coordinates.
 *
 * @param lat - The latitude of the click.
 * @param lng - The longitude of the click.
 */
function clickMap(lat: number, lng: number) {
    act(() => {
        mapEvents.click?.({ latlng: { lat, lng } });
    });
}

/**
 * Define the test suite.
 */
describe("MapPage", () => {
    describe("content", () => {
        // Section label
        it("renders the application name", () => {
            renderMapPage();

            expect(
                screen.getByText("A* Algorithm Explorer"),
            ).toBeInTheDocument();
        });

        // Heading
        it("renders the page title as a level-two heading", () => {
            renderMapPage();

            expect(
                screen.getByRole("heading", { level: 2, name: "Map" }),
            ).toBeInTheDocument();
        });

        // Instructions
        it("tells the user how to select a location", () => {
            renderMapPage();

            expect(
                screen.getByText(
                    "Click once for Start, then click again for Destination",
                ),
            ).toBeInTheDocument();
        });

        // Attribution
        it("credits OpenStreetMap for the map data", () => {
            renderMapPage();

            expect(
                screen.getByText("Map data © OpenStreetMap contributors."),
            ).toBeInTheDocument();
        });
    });

    describe("map configuration", () => {
        // Initial view
        it("starts centred on Exeter", () => {
            renderMapPage();

            expect(screen.getByTestId("map-container")).toHaveAttribute(
                "data-center",
                JSON.stringify([50.735, -3.534]),
            );
        });

        // Zoom settings
        it("configures the starting and minimum zoom levels", () => {
            renderMapPage();

            const map = screen.getByTestId("map-container");

            expect(map).toHaveAttribute("data-zoom", "13");
            expect(map).toHaveAttribute("data-min-zoom", "2");
        });

        // Interaction
        it("enables scroll-wheel zooming", () => {
            renderMapPage();

            expect(screen.getByTestId("map-container")).toHaveAttribute(
                "data-scroll-wheel-zoom",
                "true",
            );
        });

        // Tile source
        it("loads OpenStreetMap tiles with attribution", () => {
            renderMapPage();

            const tiles = screen.getByTestId("tile-layer");

            expect(tiles).toHaveAttribute(
                "data-url",
                "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
            );
            expect(tiles).toHaveAttribute(
                "data-attribution",
                '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            );
        });
    });

    describe("location selection", () => {
        // Initial state
        it("prompts the user when nothing is selected", () => {
            renderMapPage();

            expect(screen.getByText("Selected locations")).toBeInTheDocument();
            expect(
                screen.getByText("Start: Click map | Destination: Click map"),
            ).toBeInTheDocument();
            expect(
                screen.queryByTestId("circle-marker"),
            ).not.toBeInTheDocument();
            expect(
                screen.queryByRole("button", { name: "Clear Selection" }),
            ).not.toBeInTheDocument();
        });

        // Clicking the map stores coordinates
        it("shows the clicked coordinates to five decimal places", () => {
            renderMapPage();

            clickMap(50.735678, -3.534321);

            expect(
                screen.getByText(
                    "Start: 50.73568, -3.53432 | Destination: Click map",
                ),
            ).toBeInTheDocument();

            clickMap(50.736123, -3.531987);

            expect(
                screen.getByText(
                    "Start: 50.73568, -3.53432 | Destination: 50.73612, -3.53199",
                ),
            ).toBeInTheDocument();
        });

        // Clicking the map draws a marker
        it("marks the selected location on the map", () => {
            renderMapPage();

            clickMap(50.735678, -3.534321);

            const marker = screen.getByTestId("circle-marker");

            expect(marker).toHaveAttribute(
                "data-center",
                JSON.stringify([50.735678, -3.534321]),
            );
            expect(marker).toHaveAttribute("data-radius", "8");
        });

        // Clearing a selection
        it("clears the selection and marker when asked", async () => {
            const user = userEvent.setup();
            renderMapPage();

            clickMap(50.735678, -3.534321);

            await user.click(
                screen.getByRole("button", { name: "Clear Selection" }),
            );

            expect(
                screen.getByText("Start: Click map | Destination: Click map"),
            ).toBeInTheDocument();
            expect(
                screen.queryByTestId("circle-marker"),
            ).not.toBeInTheDocument();
            expect(
                screen.queryByText("50.73568, -3.53432"),
            ).not.toBeInTheDocument();
            expect(
                screen.queryByRole("button", { name: "Clear Selection" }),
            ).not.toBeInTheDocument();
        });

        // The clear button is a non-submitting button
        it("renders the clear action as a non-submitting button", () => {
            renderMapPage();

            clickMap(50.735678, -3.534321);

            expect(
                screen.getByRole("button", { name: "Clear Selection" }),
            ).toHaveAttribute("type", "button");
        });
    });

    describe("structure", () => {
        // The page groups its content in two sections
        it("renders a header and a map section", () => {
            const { container } = renderMapPage();

            expect(container.querySelectorAll("section")).toHaveLength(2);
        });
    });

    describe("route calculation", () => {
        afterEach(() => {
            vi.restoreAllMocks();
        });

        it("sends the selected incline weight in the /api/route fetch payload", async () => {
            const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
                ok: true,
                json: async () => ({
                    algorithm: "astar",
                    found: true,
                    nodes: {},
                    events: [],
                    route: [],
                    distance_m: 120.5,
                    stats: { visited: 10, runtime_ms: 1.2 },
                }),
            } as Response);

            renderMapPage();

            // Open Settings and choose an incline weight
            fireEvent.click(screen.getByRole("button", { name: /settings/i }));
            fireEvent.change(screen.getByLabelText(/incline effect/i), {
                target: { value: "high" },
            });

            // Select Start and Destination pins, then submit
            clickMap(50.73568, -3.53432);
            clickMap(50.73612, -3.53199);
            fireEvent.click(
                screen.getByRole("button", { name: /calculate route/i }),
            );

            await waitFor(() => {
                expect(fetchSpy).toHaveBeenCalledTimes(1);
            });

            const [url, options] = fetchSpy.mock.calls[0] ?? [];
            expect(url).toBe("/api/route");
            expect(options?.method).toBe("POST");
            expect(JSON.parse(options?.body as string)).toEqual({
                start: [50.73568, -3.53432],
                end: [50.73612, -3.53199],
                algorithm: "astar",
                incline: "high",
            });

            // Wait for the post-fetch state update to settle cleanly
            expect(
                await screen.findByText(/Distance: 120\.5 m/),
            ).toBeInTheDocument();
        });

        // No route found is surfaced through the error popup
        it("shows a popup when no route is found", async () => {
            vi.spyOn(globalThis, "fetch").mockResolvedValue({
                ok: true,
                json: async () => ({
                    algorithm: "astar",
                    found: false,
                    nodes: {},
                    events: [],
                    route: [],
                    distance_m: null,
                    stats: { visited: 0, runtime_ms: 0 },
                }),
            } as Response);

            renderMapPage();

            clickMap(50.73568, -3.53432);
            clickMap(50.73612, -3.53199);
            fireEvent.click(
                screen.getByRole("button", { name: /calculate route/i }),
            );

            expect(
                await screen.findByText(/No route found between those points/),
            ).toBeInTheDocument();
            expect(screen.getByRole("alert")).toBeInTheDocument();
        });

        // Backend or network failures surface through the error popup
        it("shows a popup when the route request fails", async () => {
            vi.spyOn(globalThis, "fetch").mockRejectedValue(
                new Error("Route service unavailable"),
            );

            renderMapPage();

            clickMap(50.73568, -3.53432);
            clickMap(50.73612, -3.53199);
            fireEvent.click(
                screen.getByRole("button", { name: /calculate route/i }),
            );

            expect(
                await screen.findByText("Route service unavailable"),
            ).toBeInTheDocument();
            expect(screen.getByRole("alert")).toBeInTheDocument();
        });
    });

    describe("blocked areas", () => {
        afterEach(() => {
            vi.restoreAllMocks();
        });

        /**
         * Open the settings panel and switch drawing mode on/off.
         *
         * @param enabled - Whether blocked-area drawing should be active.
         */
        function setDrawingMode(enabled: boolean) {
            const checkbox = screen.getByLabelText(/block out area/i);
            if ((checkbox as HTMLInputElement).checked !== enabled) {
                fireEvent.click(checkbox);
            }
        }

        // Drawing mode swaps the click instructions
        it("explains how to draw a polygon when drawing is enabled", () => {
            renderMapPage();

            fireEvent.click(screen.getByRole("button", { name: /settings/i }));
            setDrawingMode(true);

            expect(
                screen.getByText(/Click the map to add points/),
            ).toBeInTheDocument();
            expect(
                screen.getByText(/Drawing blocked area/),
            ).toBeInTheDocument();
        });

        // Three or more points form a closed polygon
        it("closes three drawn points into a blocked polygon", () => {
            renderMapPage();

            fireEvent.click(screen.getByRole("button", { name: /settings/i }));
            setDrawingMode(true);

            clickMap(50.735, -3.535);
            clickMap(50.736, -3.534);
            clickMap(50.735, -3.533);

            // The in-progress polygon is drawn back to its first point
            expect(screen.getByTestId("blocked-polygon")).toHaveAttribute(
                "data-positions",
                JSON.stringify([
                    [50.735, -3.535],
                    [50.736, -3.534],
                    [50.735, -3.533],
                    [50.735, -3.535],
                ]),
            );

            fireEvent.click(
                screen.getByRole("button", { name: "Finish area" }),
            );

            // The completed polygon stays after the draft is closed
            expect(screen.getByText(/1 closed/)).toBeInTheDocument();
            expect(screen.getByTestId("blocked-polygon")).toHaveAttribute(
                "data-positions",
                JSON.stringify([
                    [50.735, -3.535],
                    [50.736, -3.534],
                    [50.735, -3.533],
                ]),
            );
        });

        // The stored polygons can be removed again
        it("clears blocked areas when asked", () => {
            renderMapPage();

            fireEvent.click(screen.getByRole("button", { name: /settings/i }));
            setDrawingMode(true);

            clickMap(50.735, -3.535);
            clickMap(50.736, -3.534);
            clickMap(50.735, -3.533);
            fireEvent.click(
                screen.getByRole("button", { name: "Finish area" }),
            );
            setDrawingMode(false);

            expect(screen.getByText("Blocked areas: 1")).toBeInTheDocument();

            fireEvent.click(
                screen.getByRole("button", { name: "Clear areas" }),
            );

            expect(
                screen.queryByTestId("blocked-polygon"),
            ).not.toBeInTheDocument();
            expect(
                screen.queryByRole("button", { name: "Clear areas" }),
            ).not.toBeInTheDocument();
        });

        // An unfinished draft must not be silently ignored
        it("asks the user to finish the draft before calculating a route", () => {
            const fetchSpy = vi.spyOn(globalThis, "fetch");
            renderMapPage();

            fireEvent.click(screen.getByRole("button", { name: /settings/i }));

            // Pick the route endpoints before starting to draw
            clickMap(50.733, -3.536);
            clickMap(50.737, -3.53);

            setDrawingMode(true);
            clickMap(50.735, -3.535);
            clickMap(50.736, -3.534);
            clickMap(50.735, -3.533);

            fireEvent.click(
                screen.getByRole("button", { name: /calculate route/i }),
            );

            expect(
                screen.getByText(/Finish the blocked area/),
            ).toBeInTheDocument();
            expect(fetchSpy).not.toHaveBeenCalled();
        });

        // Completed polygons are sent to the backend with the route request
        it("sends blocked areas in the /api/route fetch payload", async () => {
            const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
                ok: true,
                json: async () => ({
                    algorithm: "astar",
                    found: true,
                    nodes: {},
                    events: [],
                    route: [],
                    distance_m: 80,
                    stats: { visited: 4, runtime_ms: 0.5 },
                }),
            } as Response);

            renderMapPage();

            fireEvent.click(screen.getByRole("button", { name: /settings/i }));
            setDrawingMode(true);

            clickMap(50.735, -3.535);
            clickMap(50.736, -3.534);
            clickMap(50.735, -3.533);
            fireEvent.click(
                screen.getByRole("button", { name: "Finish area" }),
            );
            setDrawingMode(false);

            clickMap(50.733, -3.536);
            clickMap(50.737, -3.53);
            fireEvent.click(
                screen.getByRole("button", { name: /calculate route/i }),
            );

            await waitFor(() => {
                expect(fetchSpy).toHaveBeenCalledTimes(1);
            });

            const [url, options] = fetchSpy.mock.calls[0] ?? [];
            expect(url).toBe("/api/route");
            expect(JSON.parse(options?.body as string)).toEqual({
                start: [50.733, -3.536],
                end: [50.737, -3.53],
                algorithm: "astar",
                incline: "none",
                avoid_areas: [
                    [
                        [50.735, -3.535],
                        [50.736, -3.534],
                        [50.735, -3.533],
                    ],
                ],
            });
        });
    });
});
