/**
 * setup.ts
 * @author Thomas Noakes
 */

import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

/**
 * jsdom does not implement `window.matchMedia`. Implement a minimal, simulated
 * version that reports `matches: false` by default.
 */
Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
    })),
});
