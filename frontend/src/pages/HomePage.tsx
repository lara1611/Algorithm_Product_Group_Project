/**
 * HomePage.tsx
 * @author Thomas Noakes
 */

/**
 * HomePage
 *
 * Introduces the application and explains the algorithms.
 *
 * @returns {JSX.Element} The home page's welcome section.
 */
export function HomePage() {
    return (
        <div className="space-y-8">
            {/* Welcome section */}
            <section>
                <p className="text-sm font-medium text-accent">
                    A* Algorithm Explorer
                </p>

                <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
                    Understand how the A* algorithm family works.
                </h2>
            </section>
        </div>
    );
}
