/**
 * AppLayout.tsx
 * @author Thomas Noakes
 */

import { Outlet } from "react-router-dom";

import { Sidebar } from "./Sidebar";
import { Header } from "./Header";

/**
 * Shared layout for all application pages.
 *
 * Arranges the sidebar, header and main content area into a consistent layout.
 *
 * @returns  {JSX.Element} The application layout.
 */
export function AppLayout() {
    return (
        <div className="min-h-screen bg-background text-foreground">
            <Sidebar />

            <div className="md:pl-64">
                <Header />

                <main className="mx-auto max-w-7xl p-5 md:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
