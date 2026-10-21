import { Sidebar } from "./Sidebar";
import { Header } from "./Header";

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
