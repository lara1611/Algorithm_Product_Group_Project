/**
 * App.test.tsx
 * @author Thomas Noakes
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { App } from "./App";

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

// Replace each page with a unique marker so that tests can identify which
// component is being rendered for each route by App.
vi.mock("./pages/HomePage", () => ({
    HomePage: () => <h1>Home page test</h1>,
}));

vi.mock("./pages/MapPage", () => ({
    MapPage: () => <h1>Map page test</h1>,
}));

vi.mock("./pages/NotFoundPage", () => ({
    NotFoundPage: () => <h1>Not found page test</h1>,
}));

/**
 * After each test, clean the history and revert to "/" (index)
 */
afterEach(() => {
    cleanup();
    window.history.replaceState({}, "", "/");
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
                name: "Not found page test",
            }),
        ).toBeInTheDocument();
    });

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
