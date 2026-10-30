/**
 * ThemeContext.test.tsx
 * @author Thomas Noakes
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";

import { ThemeProvider } from "./ThemeContext";
import { useTheme } from "./useTheme";

// Keep a reference to the shared jsdom/matchMedia mock from the test setup so
// that preference-specific mocks can be reverted between tests.
const originalMatchMedia = window.matchMedia;

/**
 * Stand-in for `window.matchMedia` that reports a fixed dark-mode preference.
 *
 * @param matches - Whether the operating system prefers a dark theme.
 */
function mockPrefersDark(matches: boolean) {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
        matches,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
    }));
}

/**
 * Minimal consumer that exposes the current theme and a toggle action.
 *
 * @returns {JSX.Element} The theme controls.
 */
function ThemeConsumer() {
    const { theme, toggleTheme } = useTheme();

    return (
        <div>
            <span data-testid="theme">{theme}</span>
            <button type="button" onClick={toggleTheme}>
                Toggle theme
            </button>
        </div>
    );
}

/**
 * Render the theme provider around a consumer.
 *
 * @returns {RenderResult} The rendered provider.
 */
function renderThemeProvider() {
    return render(
        <ThemeProvider>
            <ThemeConsumer />
        </ThemeProvider>,
    );
}

/**
 * Reset persisted theme state and the document's theme classes.
 */
beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove("dark");
    document.documentElement.style.colorScheme = "";
    mockPrefersDark(false);
});

/**
 * After each test, clean up the rendered tree and any global theme state.
 */
afterEach(() => {
    cleanup();
    window.localStorage.clear();
    document.documentElement.classList.remove("dark");
    document.documentElement.style.colorScheme = "";
    window.matchMedia = originalMatchMedia;
    vi.restoreAllMocks();
});

/**
 * Define the test suite.
 */
describe("ThemeProvider", () => {
    describe("initial theme", () => {
        // No saved choice, no preference
        it("defaults to the light theme", () => {
            renderThemeProvider();

            expect(screen.getByTestId("theme")).toHaveTextContent("light");
        });

        // No saved choice, OS prefers dark
        it("uses the dark theme when the operating system prefers it", () => {
            mockPrefersDark(true);

            renderThemeProvider();

            expect(screen.getByTestId("theme")).toHaveTextContent("dark");
        });

        // Saved choice takes priority
        it("uses a saved dark theme over the operating system preference", () => {
            window.localStorage.setItem("theme", "dark");

            renderThemeProvider();

            expect(screen.getByTestId("theme")).toHaveTextContent("dark");
        });

        // Saved choice takes priority
        it("uses a saved light theme over the operating system preference", () => {
            mockPrefersDark(true);
            window.localStorage.setItem("theme", "light");

            renderThemeProvider();

            expect(screen.getByTestId("theme")).toHaveTextContent("light");
        });

        // Invalid saved values are ignored
        it("ignores an invalid saved theme and falls back to the preference", () => {
            window.localStorage.setItem("theme", "purple");
            mockPrefersDark(true);

            renderThemeProvider();

            expect(screen.getByTestId("theme")).toHaveTextContent("dark");
        });

        // Invalid saved values with no preference
        it("ignores an invalid saved theme and defaults to light", () => {
            window.localStorage.setItem("theme", "purple");

            renderThemeProvider();

            expect(screen.getByTestId("theme")).toHaveTextContent("light");
        });
    });

    describe("applying the theme", () => {
        // Dark class
        it("adds the dark class to the document when dark", () => {
            window.localStorage.setItem("theme", "dark");

            renderThemeProvider();

            expect(document.documentElement).toHaveClass("dark");
        });

        // Light class
        it("does not add the dark class to the document when light", () => {
            renderThemeProvider();

            expect(document.documentElement).not.toHaveClass("dark");
        });

        // Stale classes
        it("removes a stale dark class when starting light", () => {
            document.documentElement.classList.add("dark");

            renderThemeProvider();

            expect(document.documentElement).not.toHaveClass("dark");
        });

        // Native colour scheme
        it("sets the document colour scheme to match the theme", () => {
            window.localStorage.setItem("theme", "dark");

            renderThemeProvider();

            expect(document.documentElement.style.colorScheme).toBe("dark");
        });

        // Persistence
        it("persists the resolved theme to local storage", () => {
            mockPrefersDark(true);

            renderThemeProvider();

            expect(window.localStorage.getItem("theme")).toBe("dark");
        });

        // Persistence overwrites stale values
        it("replaces an invalid saved theme with a valid one", () => {
            window.localStorage.setItem("theme", "purple");

            renderThemeProvider();

            expect(window.localStorage.getItem("theme")).toBe("light");
        });
    });

    describe("toggling", () => {
        // Light to dark
        it("switches from light to dark when toggled", async () => {
            const user = userEvent.setup();
            renderThemeProvider();

            await user.click(
                screen.getByRole("button", { name: "Toggle theme" }),
            );

            expect(screen.getByTestId("theme")).toHaveTextContent("dark");
        });

        // Dark to light
        it("switches from dark to light when toggled", async () => {
            const user = userEvent.setup();
            window.localStorage.setItem("theme", "dark");
            renderThemeProvider();

            await user.click(
                screen.getByRole("button", { name: "Toggle theme" }),
            );

            expect(screen.getByTestId("theme")).toHaveTextContent("light");
        });

        // Round trip
        it("returns to the original theme when toggled twice", async () => {
            const user = userEvent.setup();
            renderThemeProvider();

            const toggle = screen.getByRole("button", { name: "Toggle theme" });

            await user.click(toggle);
            await user.click(toggle);

            expect(screen.getByTestId("theme")).toHaveTextContent("light");
        });

        // Document updates after toggling
        it("updates the document class and colour scheme when toggled", async () => {
            const user = userEvent.setup();
            renderThemeProvider();

            await user.click(
                screen.getByRole("button", { name: "Toggle theme" }),
            );

            expect(document.documentElement).toHaveClass("dark");
            expect(document.documentElement.style.colorScheme).toBe("dark");
        });

        // Persistence after toggling
        it("persists the new theme to local storage when toggled", async () => {
            const user = userEvent.setup();
            renderThemeProvider();

            await user.click(
                screen.getByRole("button", { name: "Toggle theme" }),
            );

            expect(window.localStorage.getItem("theme")).toBe("dark");
        });

        // Removing the dark class when switching back
        it("removes the dark class when toggled back to light", async () => {
            const user = userEvent.setup();
            window.localStorage.setItem("theme", "dark");
            renderThemeProvider();

            await user.click(
                screen.getByRole("button", { name: "Toggle theme" }),
            );

            expect(document.documentElement).not.toHaveClass("dark");
            expect(document.documentElement.style.colorScheme).toBe("light");
        });
    });

    describe("consumers", () => {
        // Shared state
        it("shares the same theme with every consumer", async () => {
            const user = userEvent.setup();

            render(
                <ThemeProvider>
                    <ThemeConsumer />
                    <ThemeConsumer />
                </ThemeProvider>,
            );

            await user.click(
                screen.getAllByRole("button", { name: "Toggle theme" })[0]!,
            );

            screen.getAllByTestId("theme").forEach((value) => {
                expect(value).toHaveTextContent("dark");
            });
        });
    });
});
