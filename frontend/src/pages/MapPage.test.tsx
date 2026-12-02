/**
 * MapPage.test.tsx
 * @author Thomas Noakes
 */

import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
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
});
