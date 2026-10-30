/**
 * useTheme.test.tsx
 * @author Thomas Noakes
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";

import { useTheme } from "./useTheme";
import { ThemeProvider } from "./ThemeContext";
import { ThemeContext } from "./theme-context";

/**
 * Minimal consumer that displays the current theme and toggles it.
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
 * After each test, clean up the rendered tree and any persisted theme state.
 */
afterEach(() => {
    cleanup();
    window.localStorage.clear();
    document.documentElement.classList.remove("dark");
    document.documentElement.style.colorScheme = "";
    vi.restoreAllMocks();
});

/**
 * Define the test suite.
 */
describe("useTheme", () => {
    describe("within a provider", () => {
        // Default value
        it("returns the current theme from the provider", () => {
            render(
                <ThemeProvider>
                    <ThemeConsumer />
                </ThemeProvider>,
            );

            expect(screen.getByTestId("theme")).toHaveTextContent("light");
        });

        // Toggle function
        it("returns a toggle action that updates the theme", async () => {
            const user = userEvent.setup();

            render(
                <ThemeProvider>
                    <ThemeConsumer />
                </ThemeProvider>,
            );

            await user.click(
                screen.getByRole("button", { name: "Toggle theme" }),
            );

            expect(screen.getByTestId("theme")).toHaveTextContent("dark");
        });

        // Context values are honoured directly
        it("reads values supplied directly to the context", () => {
            const toggleTheme = vi.fn();

            render(
                <ThemeContext.Provider value={{ theme: "dark", toggleTheme }}>
                    <ThemeConsumer />
                </ThemeContext.Provider>,
            );

            expect(screen.getByTestId("theme")).toHaveTextContent("dark");
        });
    });

    describe("without a provider", () => {
        // Guard clause
        it("throws a helpful error when there is no provider", () => {
            // React logs the thrown error; silence it for a clean test run.
            const consoleError = vi
                .spyOn(console, "error")
                .mockImplementation(() => {});

            expect(() => render(<ThemeConsumer />)).toThrow(
                "useTheme must be used within a ThemeProvider.",
            );

            consoleError.mockRestore();
        });
    });
});
