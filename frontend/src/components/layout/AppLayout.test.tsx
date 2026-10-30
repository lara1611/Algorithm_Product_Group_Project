/**
 * AppLayout.test.tsx
 * @author Thomas Noakes
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import { AppLayout } from "./AppLayout";

// Replace the sidebar and header with unique markers so that tests focus on
// how the layout arranges them, rather than their internal contents.
vi.mock("./Sidebar", () => ({
    Sidebar: () => <aside data-testid="sidebar">Sidebar test</aside>,
}));

vi.mock("./Header", () => ({
    Header: () => <header data-testid="header">Header test</header>,
}));

/**
 * After each test, unmount the rendered layout so that tests start cleanly.
 */
afterEach(() => {
    cleanup();
});

/**
 * Render the layout around a placeholder page via the router's `Outlet`.
 *
 * @returns {RenderResult} The rendered layout.
 */
function renderLayout() {
    return render(
        <MemoryRouter>
            <Routes>
                <Route element={<AppLayout />}>
                    <Route index element={<p>Page content test</p>} />
                </Route>
            </Routes>
        </MemoryRouter>,
    );
}

/**
 * Define the test suite.
 */
describe("AppLayout", () => {
    describe("layout", () => {
        // Sidebar
        it("renders the sidebar", () => {
            renderLayout();

            expect(screen.getByTestId("sidebar")).toBeInTheDocument();
        });

        // Header
        it("renders the header", () => {
            renderLayout();

            expect(screen.getByTestId("header")).toBeInTheDocument();
        });

        // Main content
        it("renders a main landmark for page content", () => {
            renderLayout();

            expect(screen.getByRole("main")).toBeInTheDocument();
        });
    });

    describe("routed content", () => {
        // Outlet
        it("renders the matched page inside the main landmark", () => {
            renderLayout();

            expect(
                within(screen.getByRole("main")).getByText("Page content test"),
            ).toBeInTheDocument();
        });

        // The layout does not own the page content
        it("keeps the sidebar and header outside the main landmark", () => {
            renderLayout();

            const main = screen.getByRole("main");

            expect(
                within(main).queryByTestId("sidebar"),
            ).not.toBeInTheDocument();
            expect(
                within(main).queryByTestId("header"),
            ).not.toBeInTheDocument();
        });
    });

    describe("structure", () => {
        // Reading order: sidebar, then header, then page content
        it("places the sidebar before the header and main content", () => {
            renderLayout();

            const sidebar = screen.getByTestId("sidebar");
            const header = screen.getByTestId("header");
            const main = screen.getByRole("main");

            expect(
                sidebar.compareDocumentPosition(header) &
                    Node.DOCUMENT_POSITION_FOLLOWING,
            ).toBeTruthy();
            expect(
                header.compareDocumentPosition(main) &
                    Node.DOCUMENT_POSITION_FOLLOWING,
            ).toBeTruthy();
        });

        // Wrapper
        it("wraps the layout in a single root element", () => {
            const { container } = renderLayout();

            expect(container.children).toHaveLength(1);
        });
    });
});
