/**
 * AppLayout.tsx
 * @author Thomas Noakes
 */

import { Sidebar } from "./Sidebar";
import { Header } from "./Header";

/**
 * Shared layout for all application pages.
 *
 * Arranges the sidebar, header and main content area into a consistent layout.
 *
 * @param {{ children: React.ReactNode }} props
 *  - The content to render inside the main page area.
 * @param {React.ReactNode} props.children
 *  - The page content displayed beneath the header.
 * @returns  {JSX.Element} The application layout.
 */
export function AppLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen bg-background text-foreground">
            <Sidebar />

            <div className="md:pl-64">
                <Header />

                <main className="mx-auto max-w-7xl p-5 md:p-8">{children}</main>
            </div>
        </div>
    );
}
