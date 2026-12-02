/**
 * Sidebar.tsx
 * @author Thomas Noakes
 */

import {
    Activity,
    ComputerIcon,
    House,
    Map,
    Settings,
    SheetIcon,
} from "lucide-react";
import { NavLink } from "react-router-dom";

import { Button } from "../ui/Button";

// Navigation links for the sidebar
const links = [
    { to: "/", label: "Home", icon: House, end: true },
    { to: "/map", label: "Map", icon: Map, end: false },
    { to: "/algorithms", label: "Algorithms", icon: ComputerIcon, end: false },
    { to: "/resources", label: "Resources", icon: SheetIcon, end: false },
];
// TODO: add further links

/**
 * Renders the application's sidebar.
 *
 * Navigation entries are dynamically created from `links`.
 *
 * @returns {JSX.Element} The sidebar with branding, navigation and settings.
 */
export function Sidebar() {
    return (
        <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-border bg-surface text-foreground md:flex">
            {/* Top of the sidebar */}
            <div className="flex h-16 items-center gap-3 border-b border-border px-6">
                <div className="flex size-9 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                    <Activity size={20} />
                </div>

                <span className="text-lg font-semibold tracking-tight">
                    ECM3428 Algorithms
                </span>
            </div>

            <nav className="flex-1 space-y-1 p-4">
                <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-muted">
                    Application
                </p>

                {links.map(({ to, label, icon: Icon, end }) => (
                    <NavLink
                        key={to}
                        to={to}
                        end={end}
                        className={({ isActive }) =>
                            `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                                isActive
                                    ? "bg-surface-muted text-foreground"
                                    : "text-foreground hover:bg-surface-muted"
                            }`
                        }
                    >
                        <Icon size={18} />
                        {label}
                    </NavLink>
                ))}
            </nav>

            {/* Secondary actions */}
            <div className="border-t border-border p-4">
                <Button
                    variant="ghost"
                    className="w-full justify-start gap-3 rounded-lg px-3 py-2.5 text-sm"
                    leadingIcon={<Settings size={20} />}
                >
                    Settings
                </Button>

                <p className="mt-4 px-3 text-xs text-muted">
                    Algorithms Group Project
                </p>
            </div>
        </aside>
    );
}
