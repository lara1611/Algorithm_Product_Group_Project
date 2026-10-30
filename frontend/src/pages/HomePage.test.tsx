/**
 * HomePage.test.tsx
 * @author Thomas Noakes
 */

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

import { HomePage } from "./HomePage";

/**
 * After each test, unmount the rendered page so that tests start cleanly.
 */
afterEach(() => {
    cleanup();
});

/**
 * Render the home page.
 *
 * @returns {RenderResult} The rendered page.
 */
function renderHomePage() {
    return render(<HomePage />);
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
                    name: "Understand how the A* algorithm family works.",
                }),
            ).toBeInTheDocument();
        });
    });

    describe("structure", () => {
        // The page groups its content in a welcome section
        it("wraps its content in a single section", () => {
            const { container } = renderHomePage();

            expect(container.querySelectorAll("section")).toHaveLength(1);
        });

        // The heading is visually tied to the label above it
        it("places the label before the heading", () => {
            const { container } = renderHomePage();

            expect(container.querySelector("section > p")).toHaveTextContent(
                "A* Algorithm Explorer",
            );
            expect(container.querySelector("section > h2")).toHaveTextContent(
                "Understand how the A* algorithm family works.",
            );
        });
    });
});
