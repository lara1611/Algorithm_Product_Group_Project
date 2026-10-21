import { Moon, Sun } from "lucide-react";

import { useTheme } from "../../contexts/useTheme";

export function Header() {
    const { theme, toggleTheme } = useTheme();
    const isDark = theme === "dark";

    return (
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-border bg-surface/90 px-5 text-foreground backdrop-blur md:px-8">
            <h1 className="text-lg font-semibold">Overview</h1>

            <div className="flex items-center gap-3">
                <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
                    aria-pressed={isDark}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium text-muted transition hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                    {isDark ? <Sun size={16} /> : <Moon size={16} />}
                </button>

                <div className="flex size-9 items-center justify-center rounded-full bg-surface-muted text-sm font-semibold text-foreground">
                    18
                </div>
            </div>
        </header>
    );
}
