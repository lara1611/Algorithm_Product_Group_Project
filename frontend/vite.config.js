import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
    plugins: [react(), tailwindcss()],

    // Default development (hot) server
    server: {
        port: 5173,
        open: true, // Available on the network

        // Forward API routes to the API server
        proxy: {
            "/api": {
                target: "http://localhost:4567",
                changeOrigin: true,
            },
        },
    },

    // Preview built package
    preview: {
        port: 4173,
    },

    // Build info
    build: {
        outDir: "dist",
        sourcemap: true, // For easier debugging
    },

    // Testing
    test: {
        environment: "jsdom",
        setupFiles: "./src/test/setup.ts",
        globals: true,
        pool: "vmThreads",
        maxWorkers: 3,
    },
});
