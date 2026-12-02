/**
 * HomePage.test.tsx
 * @author Thomas Noakes
 */

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import { HomePage } from "./HomePage";

/**
 * After each test, unmount the rendered page so that tests start cleanly.
 */
afterEach(() => {
    cleanup();
});

/**
 * Render the home page inside a router, which `useNavigate` requires.
 *
 * @returns {RenderResult} The rendered page.
 */
function renderHomePage() {
    return render(
        <MemoryRouter>
            <HomePage />
        </MemoryRouter>,
    );
}

/**
 * Define the test suite.
 */
describe("HomePage", () => {
    describe("content", () => {
        // Section label
        it("renders the application name", () => {
            renderHomePage();

            expect(
                screen.getByText("A* Algorithm Explorer"),
            ).toBeInTheDocument();
        });

        // Heading
        it("renders the welcome message as a level-two heading", () => {
            renderHomePage();

            expect(
                screen.getByRole("heading", {
                    level: 2,
                    name: "Welcome to the A* Algorithm Route Planner",
                }),
            ).toBeInTheDocument();
        });
    });

    describe("structure", () => {
        // The page groups its content in welcome and description sections
        it("wraps its content in sections", () => {
            const { container } = renderHomePage();

            expect(container.querySelectorAll("section")).toHaveLength(2);
        });

        // The heading is visually tied to the label above it
        it("places the label before the heading", () => {
            const { container } = renderHomePage();

            expect(container.querySelector("section > p")).toHaveTextContent(
                "A* Algorithm Explorer",
            );
            expect(container.querySelector("section > h2")).toHaveTextContent(
                "Welcome to the A* Algorithm Route Planner",
            );
        });
    });
});
