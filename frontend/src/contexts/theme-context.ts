/**
 * theme-context.ts
 * @author Thomas Noakes
 */

import { createContext } from "react";

// The visual theme being used currently
export type Theme = "light" | "dark";

// ContextValues can request states and make changes without needing to edit
// the global state
export type ThemeContextValue = {
    theme: Theme;
    toggleTheme: () => void;
};

// React context used to share theme state
export const ThemeContext = createContext<ThemeContextValue | undefined>(
    undefined,
);
