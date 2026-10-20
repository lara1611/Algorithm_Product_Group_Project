export function Sidebar() {
    return (
        <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-slate-200 bg-white md:flex">
            <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-6">
                <div className="flex size-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
                    %
                </div>

                <span className="text-lg font-semibold tracking-tight">
                    ECM3428 Algorithms
                </span>
            </div>

            <nav className="flex-1 space-y-1 p-4">
                <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Application
                </p>

                <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium bg-indigo-50 text-indigo-700 transition">
                    Overview
                </div>
            </nav>

            <div className="border-t border-slate-200 p-4">
                <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-100">
                    Settings
                </button>

                <p className="mt-4 px-3 text-xs text-slate-400">
                    Algorithms Group Project
                </p>
            </div>
        </aside>
    );
}
