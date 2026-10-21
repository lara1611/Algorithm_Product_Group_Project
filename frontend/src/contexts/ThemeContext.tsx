/**
 * ThemeContext.tsx
 * @author Thomas Noakes
 */

import React, { useEffect, useState, type ReactNode } from "react";
import { ThemeContext, type Theme } from "./theme-context";

/**
 * Checks for a valid theme in local storage, then checks for the browser
 * preference. Otherwise defaults to light mode.
 *
 * @returns {Theme} The initial theme, either `"light"` or `"dark"`
 */
function getInitialTheme(): Theme {
    // Ignore headless windows
    if (typeof window === "undefined") return "light";

    const savedTheme = window.localStorage.getItem("theme");

    // Ignore missing/incorrect themes (i.e. other than `"light"` or `"dark"`)
    if (savedTheme === "light" || savedTheme === "dark") {
        return savedTheme;
    }

    // Respect operating system preference, if present
    return window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
}

/**
 * Supplies the theme state to the component tree.
 *
 * @param {{ children: ReactNode }} props - The provider's properties.
 * @param {ReactNode} [props.children] - The components to receive the theme.
 *
 * @returns {JSX.Element} A context provider wrapping the supplied children.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
    // Initialise by finding the correct theme
    const [theme, setTheme] = useState<Theme>(getInitialTheme);

    useEffect(() => {
        // Update root class
        document.documentElement.classList.toggle("dark", theme === "dark");

        // Store theme choice locally
        document.documentElement.style.colorScheme = theme;
        window.localStorage.setItem("theme", theme);
    }, [theme]);

    /**
     * Switches the active theme
     */
    const toggleTheme = () => {
        setTheme((currentTheme) =>
            currentTheme === "light" ? "dark" : "light",
        );
    };

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}
