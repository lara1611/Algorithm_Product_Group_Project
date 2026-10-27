/**
 * Sidebar.test.tsx
 * @author Thomas Noakes
 */

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import { Sidebar } from "./Sidebar";

const navigationLinks = [
    { name: "Home", path: "/" },
    { name: "Map", path: "/map" },
] as const;

const activeRoutes = [
    { path: "/", activeLink: "Home" },
    { path: "/map", activeLink: "Map" },
] as const;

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
    describe("layout", () => {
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

    describe("navigation links", () => {
        // Nav links
        it.each(navigationLinks)(
            "renders the $name link at $path",
            ({ name, path }) => {
                renderSidebar();

                expect(screen.getByRole("link", { name })).toHaveAttribute(
                    "href",
                    path,
                );
            },
        );
    });

    describe("active navigation link", () => {
        it.each(activeRoutes)(
            "marks $activeLink as active on $path",
            ({ path, activeLink }) => {
                renderSidebar(path);

                const link = screen.getByRole("link", {
                    name: activeLink,
                });

                expect(link).toHaveAttribute("aria-current", "page");
                expect(link).toHaveClass("bg-surface-muted");
            },
        );

        it.each(navigationLinks)(
            "does not mark $name as active on unrelated routes",
            ({ name, path }) => {
                // Use the other configured route as the current route.
                const otherRoute = navigationLinks.find(
                    (link) => link.path !== path,
                )!;

                renderSidebar(otherRoute.path);

                expect(screen.getByRole("link", { name })).not.toHaveAttribute(
                    "aria-current",
                );
            },
        );
    });
});
