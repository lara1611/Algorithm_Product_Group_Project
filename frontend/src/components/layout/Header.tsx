/**
 * Header.tsx
 * @author Thomas Noakes
 */

import { Moon, Sun } from "lucide-react";
import { useLocation } from "react-router-dom";

import { Button } from "../ui/Button";
import { useTheme } from "../../contexts/useTheme";

/**
 * A shared header with route title and theme controls.
 *
 * @returns {JSX.Element} The application header.
 */
export function Header() {
    const { theme, toggleTheme } = useTheme();
    const { pathname } = useLocation();

    // Derive the current (default) theme from the effect default
    const isDark = theme === "dark";

    // Get the title from the route
    const pageTitles: Record<string, string> = {
        "/": "Home",
        "/map": "Map",
        "/resources": "Resources",
        "/algorithms": "Algorithms",
    };
    const title = pageTitles[pathname] ?? "Page not found";

    return (
        <header
            className="sticky top-0 z-10 flex h-16
                       items-center justify-between
                       border-b border-border bg-surface/90 px-5
                       text-foreground backdrop-blur
                       md:px-8"
        >
            <h1 className="text-lg font-semibold">{title}</h1>

            <div className="flex items-center gap-3">
                {/* Global theme toggle */}
                <Button
                    onClick={toggleTheme}
                    aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
                    aria-pressed={isDark}
                    leadingIcon={
                        isDark ? <Sun size={16} /> : <Moon size={16} />
                    }
                />

                {/* TODO: placeholder (group number) */}
                <div
                    className="flex size-9 items-center justify-center
                               rounded-full bg-surface-muted
                               text-sm font-semibold text-foreground"
                >
                    18
                </div>
            </div>
        </header>
    );
}
