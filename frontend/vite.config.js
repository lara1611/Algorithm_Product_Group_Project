import { defineConfig } from "vite";

export default defineConfig({
    // plugins: [react(), tailwindcss()],

    // Default development (hot) server
    server: {
        port: 5173,
        open: true, // Available on the network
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
});
