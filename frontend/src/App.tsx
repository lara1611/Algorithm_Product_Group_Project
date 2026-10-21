/**
 * App.tsx
 * @author Thomas Noakes
 *
 * Root application component.
 */

import { AppLayout } from "./components/layout/AppLayout";
import { HomePage } from "./pages/HomePage";

import { ThemeProvider } from "./contexts/ThemeContext";

/**
 * Composes the application's top-level provider with layout, theming and page
 * content.
 *
 * @returns {JSX.Element} The fully composed interface.
 */
export function App() {
    return (
        <ThemeProvider>
            <AppLayout>
                <HomePage />
            </AppLayout>
        </ThemeProvider>
    );
}
