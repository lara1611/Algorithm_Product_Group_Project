/**
 * Sidebar.test.tsx
 * @author Thomas Noakes
 */

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import { Sidebar } from "./Sidebar";

/**
 * After each test, unmount the rendered sidebar so that tests start cleanly.
 */
afterEach(() => {
    cleanup();
});

/**
 * Render the sidebar inside a simulated router (needed to test `NavLink`s).
 *
 * @param path - The path to render the sidebar at.
 *
 * @returns {RenderResult} The rendered sidebar.
 */
function renderSidebar(path = "/") {
    return render(
        <MemoryRouter initialEntries={[path]}>
            <Sidebar />
        </MemoryRouter>,
    );
}

/**
 * Define the test suite.
 */
describe("Sidebar", () => {
    // Title
    it("renders the application branding", () => {
        renderSidebar();
        expect(screen.getByText("ECM3428 Algorithms")).toBeInTheDocument();
    });

    // Navigation
    it("renders a navigation landmark", () => {
        renderSidebar();
        expect(screen.getByRole("navigation")).toBeInTheDocument();
    });

    // Nav links
    it("renders the configured navigation links", () => {
        renderSidebar();

        expect(screen.getByRole("link", { name: "Home" })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "Map" })).toBeInTheDocument();
    });

    // Nav links' routes
    it("points each navigation link at the correct route", () => {
        renderSidebar();

        expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute(
            "href",
            "/",
        );
        expect(screen.getByRole("link", { name: "Map" })).toHaveAttribute(
            "href",
            "/map",
        );
    });

    // Marks active
    it("marks the current route's link as active", () => {
        renderSidebar("/map");

        const mapLink = screen.getByRole("link", { name: "Map" });

        expect(mapLink).toHaveAttribute("aria-current", "page");
        expect(mapLink).toHaveClass("bg-surface-muted");
    });

    // Mark ONLY active
    it("only marks the home link active on the index route", () => {
        renderSidebar("/");

        expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute(
            "aria-current",
            "page",
        );
        expect(screen.getByRole("link", { name: "Map" })).not.toHaveAttribute(
            "aria-current",
        );
    });

    // Not marked when nested
    it("does not mark the home link active on nested routes", () => {
        renderSidebar("/map");

        const homeLink = screen.getByRole("link", { name: "Home" });

        expect(homeLink).not.toHaveAttribute("aria-current");
        expect(homeLink).not.toHaveClass("bg-surface-muted");
    });

    // Settings
    it("renders a settings action", () => {
        renderSidebar();

        const settings = screen.getByRole("button", { name: "Settings" });

        expect(settings).toBeInTheDocument();
        expect(settings).toHaveAttribute("type", "button");
    });

    // Attribution
    it("renders the project attribution", () => {
        renderSidebar();

        expect(
            screen.getByText("Algorithms Group Project"),
        ).toBeInTheDocument();
    });
});
