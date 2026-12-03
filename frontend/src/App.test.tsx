/**
 * App.test.tsx
 * @author Thomas Noakes
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { App } from "./App";
import { checkBackend } from "./services/api";

// Stub the API service so that rendering App does not perform a real network
// request. jsdom's fetch cannot resolve the relative "/api/health" URL.
vi.mock("./services/api", () => ({
    checkBackend: vi.fn().mockResolvedValue({
        status: "ok",
        message: "Service is healthy",
    }),
}));

// Replace the layout with a mock-up of the router's Outlet.
// Used to verify App nests its routes inside the shared layout.
vi.mock("./components/layout/AppLayout", async () => {
    const { Outlet } = await import("react-router-dom");

    return {
        AppLayout: () => (
            <div data-testid="app-layout">
                <Outlet />
            </div>
        ),
    };
});

// Replace the landmark pages with unique markers so that tests can identify
// which component is being rendered for each route by App.
// The not-found page is deliberately left unmocked so that the fallback route
// is verified against the real page.
vi.mock("./pages/HomePage", () => ({
    HomePage: () => <h1>Home page test</h1>,
}));

vi.mock("./pages/MapPage", () => ({
    MapPage: () => <h1>Map page test</h1>,
}));

/**
 * Before each test, reset call counts on the mocked API service and silence
 * the application's health-check logging.
 */
beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "log").mockImplementation(() => {});
});

/**
 * After each test, clean the history and revert to "/" (index)
 */
afterEach(() => {
    cleanup();
    window.history.replaceState({}, "", "/");
    vi.restoreAllMocks();
});

/**
 * Test a given URL path and render its elements inside of App.
 *
 * @param path - the path to test.
 *
 * @returns {RenderResult} The App with the page rendered.
 */
function renderAtPath(path: string) {
    window.history.replaceState({}, "", path);
    return render(<App />);
}

/**
 * Define the test suite.
 */
describe("App routing", () => {
    // Health check
    it("checks the backend health on mount", () => {
        renderAtPath("/");

        expect(vi.mocked(checkBackend)).toHaveBeenCalledTimes(1);
    });

    it("shows a popup when the backend health check fails", async () => {
        vi.mocked(checkBackend).mockRejectedValueOnce(
            new Error("Backend unavailable: could not reach the API"),
        );

        renderAtPath("/");

        expect(
            await screen.findByText(/Backend unavailable/),
        ).toBeInTheDocument();
        expect(screen.getByRole("alert")).toBeInTheDocument();
    });

    // HomePage
    it("renders the home page at /", () => {
        renderAtPath("/");

        expect(
            screen.getByRole("heading", {
                name: "Home page test",
            }),
        ).toBeInTheDocument();
    });

    // MapPage
    it("renders the map page at /map", () => {
        renderAtPath("/map");

        expect(
            screen.getByRole("heading", {
                name: "Map page test",
            }),
        ).toBeInTheDocument();
    });

    // NotFoundPage
    it("renders the not-found page for an unknown route", () => {
        renderAtPath("/not-the-droids-you-are-looking-for");

        expect(
            screen.getByRole("heading", {
                level: 2,
                name: "Page not found",
            }),
        ).toBeInTheDocument();
    });

    // Nested pages
    it("renders the not-found page for an unknown nested route", () => {
        renderAtPath("/map/a/deeper/path");

        expect(screen.getByText("Error 404")).toBeInTheDocument();
    });

    // Return to home
    it("offers a route back to the home page from an unknown route", () => {
        renderAtPath("/not-the-droids-you-are-looking-for");

        expect(
            screen.getByRole("link", { name: "Back to Home" }),
        ).toHaveAttribute("href", "/");
    });

    // Nested pages e.g. MapPage
    it("renders routed pages inside the shared layout", () => {
        renderAtPath("/map");

        expect(screen.getByTestId("app-layout")).toBeInTheDocument();
        expect(
            screen.getByRole("heading", {
                name: "Map page test",
            }),
        ).toBeInTheDocument();
    });
});
