export function Header() {
    return (
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur md:px-8">
            <div>
                <h1 className="text-lg font-semibold">Overview</h1>
            </div>

            <div className="ml-2 flex size-9 items-center justify-center rounded-full bg-slate-200 text-sm font-semibold">
                18
            </div>
        </header>
    );
}
