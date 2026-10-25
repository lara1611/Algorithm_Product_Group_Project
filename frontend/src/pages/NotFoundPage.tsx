/**
 * NotFoundPage.tsx
 * @author Thomas Noakes
 */

import { Link } from "react-router-dom";
import { ArrowLeft, SearchX } from "lucide-react";

/**
 * Displays a 404 page with navigation back to the homepage.
 *
 * @returns {JSX.Element} The not-found page.
 */
export function NotFoundPage() {
    return (
        <section className="flex min-h-[60vh] flex-col items-center justify-center text-center">
            <SearchX size={48} aria-hidden="true" className="mb-5 text-muted" />

            <p className="text-sm font-semibold uppercase tracking-wider text-accent">
                Error 404
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground">
                Page not found
            </h2>

            <p className="mt-3 max-w-md text-muted">
                The page you are looking for does not exist, or its address may
                have been entered incorrectly.
            </p>

            <Link
                to="/"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground transition hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
                <ArrowLeft size={16} aria-hidden="true" />
                Back to Home
            </Link>
        </section>
    );
}
