import { Activity, House, Settings } from "lucide-react";
import { Button } from "../ui/Button";

const links = [{ to: "/", label: "Home", icon: House }];

export function Sidebar() {
    return (
        <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-border bg-surface text-foreground md:flex">
            <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-6">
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

                {links.map(({ to, label, icon: Icon }) => (
                    <div
                        // TODO: replace with router links
                        key={to}
                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition hover:bg-surface-muted"
                    >
                        <Icon size={18} />
                        {label}
                    </div>
                ))}
            </nav>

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
