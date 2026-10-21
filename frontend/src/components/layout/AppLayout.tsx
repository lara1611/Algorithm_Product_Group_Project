import { Sidebar } from "./Sidebar";
import { Header } from "./Header";

export function AppLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
            <Sidebar />

            <div className="md:pl-64">
                <Header />

                <main className="mx-auto max-w-7xl p-5 md:p-8">{children}</main>
            </div>
        </div>
    );
}
