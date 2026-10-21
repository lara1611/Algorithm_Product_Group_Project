import { AppLayout } from "./components/layout/AppLayout";
import { HomePage } from "./pages/HomePage";

import { ThemeProvider } from "./contexts/ThemeContext";

export function App() {
    return (
        <ThemeProvider>
            <AppLayout>
                <HomePage />
            </AppLayout>
        </ThemeProvider>
    );
}
