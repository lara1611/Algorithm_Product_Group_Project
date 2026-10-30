/**
 * Header.test.tsx
 * @author Thomas Noakes
 */

import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { userEvent } from "@testing-library/user-event";
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";

import { Header } from "./Header";
import { useTheme } from "../../contexts/useTheme";
import type { Theme } from "../../contexts/theme-context";

// Replace the theme hook so the header can be tested in isolation, without
// a ThemeProvider - each test chooses the theme it needs.
vi.mock("../../contexts/useTheme", () => ({
    useTheme: vi.fn(),
}));

const mockedUseTheme = vi.mocked(useTheme);

// Watch the toggle so clicks can be verified without changing the theme.
const toggleTheme = vi.fn();

const pageTitles = [
    { path: "/", title: "Home" },
    { path: "/map", title: "Map" },
] as const;

/**
 * Mock-set the theme value returned by the mocked `useTheme` hook.
 *
 * @param theme - The theme to report to the Header.
 */
function mockTheme(theme: Theme) {
    mockedUseTheme.mockReturnValue({ theme, toggleTheme });
}

/**
 * Render the header inside a simulated router (needed by `useLocation`).
 *
 * @param path - The path to render the header at.
 *
 * @returns {RenderResult} The rendered header.
 */
function renderHeader(path = "/") {
    return render(
        <MemoryRouter initialEntries={[path]}>
            <Header />
        </MemoryRouter>,
    );
}

/**
 * Reset the theme between tests.
 */
beforeEach(() => {
    toggleTheme.mockReset();
    mockTheme("light");
});

/**
 * After each test, unmount the rendered header so that tests start cleanly.
 */
afterEach(() => {
    cleanup();
    vi.clearAllMocks();
});

/**
 * Define test suite.
 */
describe("Header", () => {
    describe("layout", () => {
        // Landmark
        it("renders a banner landmark", () => {
            renderHeader();
            expect(screen.getByRole("banner")).toBeInTheDocument();
        });

        // Heading
        it("renders the title as a level-one heading, e.g. `<h1>`", () => {
            renderHeader();
            expect(
                screen.getByRole("heading", { level: 1, name: "Home" }),
            ).toBeInTheDocument();
        });
    });

    describe("page titles", () => {
        // Known routes
        it.each(pageTitles)(
            "renders the $title title at $path",
            ({ path, title }) => {
                renderHeader(path);
                expect(
                    screen.getByRole("heading", { level: 1, name: title }),
                ).toBeInTheDocument();
            },
        );

        // Unknown route
        it("renders a fallback title on an unknown route", () => {
            renderHeader("/not-the-droids-you-are-looking-for");
            expect(
                screen.getByRole("heading", {
                    level: 1,
                    name: "Page not found",
                }),
            ).toBeInTheDocument();
        });
    });

    describe("theme toggle", () => {
        // Light theme
        it("offers to switch to dark mode when light", () => {
            mockTheme("light");
            renderHeader();

            const toggle = screen.getByRole("button", {
                name: "Switch to dark mode",
            });

            expect(toggle).toBeInTheDocument();
            expect(toggle).toHaveAttribute("aria-pressed", "false");
        });

        // Dark theme
        it("offers to switch to light mode when dark", () => {
            mockTheme("dark");
            renderHeader();

            const toggle = screen.getByRole("button", {
                name: "Switch to light mode",
            });

            expect(toggle).toBeInTheDocument();
            expect(toggle).toHaveAttribute("aria-pressed", "true");
        });

        // Interaction
        it("requests a theme change when clicked", async () => {
            const user = userEvent.setup();
            renderHeader();

            await user.click(
                screen.getByRole("button", { name: "Switch to dark mode" }),
            );

            expect(toggleTheme).toHaveBeenCalledTimes(1);
        });

        // Native behaviour
        it("renders the button as a non-submitting button", () => {
            renderHeader();

            expect(
                screen.getByRole("button", { name: "Switch to dark mode" }),
            ).toHaveAttribute("type", "button");
        });
    });
});
