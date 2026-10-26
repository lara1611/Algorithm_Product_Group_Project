/**
 * useTheme.ts
 * @author Thomas Noakes
 */

import { useContext } from "react";
import { ThemeContext } from "./theme-context";

/**
 * Retrieves a theme context for the calling component.
 *
 * @returns {ThemeContextType} The current theme context value.
 * @throws {Error} If ThemeContext has no available provider value.
 */
export function useTheme() {
    const context = useContext(ThemeContext);

    if (!context) {
        throw new Error("useTheme must be used within a ThemeProvider.");
    }

    return context;
}
