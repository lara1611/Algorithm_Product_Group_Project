/**
 * main.tsx
 * @author Thomas Noakes
 *
 * Application entry point. Mounts the React application to the DOM.
 * Loads the global stylesheet.
 *
 * @module main
 */

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <App />
    </StrictMode>,
);
