/**
 * App.tsx
 * @author Thomas Noakes
 *
 * Root application component and route definitions.
 */

import { useEffect } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";

import { AppLayout } from "./components/layout/AppLayout";
import { ThemeProvider } from "./contexts/ThemeContext";
import { HomePage } from "./pages/HomePage";
import { MapPage } from "./pages/MapPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { checkBackend } from "./services/api";
import { ResourcePage } from "./pages/Resources";
import { AlgorithmsPage } from "./pages/AlgorithmsPage";

/**
 * Composes the application's theme provider, router and pages.
 *
 * @returns {JSX.Element} The fully composed interface.
 */
export function App() {
    useEffect(() => {
        // Log backend availability
        checkBackend()
            .then((health) => console.log("Backend health:", health))
            .catch((error: unknown) =>
                console.error("Backend health check failed:", error),
            );
    }, []);

    return (
        <ThemeProvider>
            <BrowserRouter>
                <Routes>
                    <Route element={<AppLayout />}>
                        <Route index element={<HomePage />} />
                        <Route path="map" element={<MapPage />} />
                        <Route path="resources" element={<ResourcePage />} />
                        <Route path="Algorithms" element={<AlgorithmsPage />} />
                        <Route path="*" element={<NotFoundPage />} />
                    </Route>
                </Routes>
            </BrowserRouter>
        </ThemeProvider>
    );
}
