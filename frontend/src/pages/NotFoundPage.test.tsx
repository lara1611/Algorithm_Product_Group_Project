/**
 * NotFoundPage.test.tsx
 * @author Thomas Noakes
 */

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import { NotFoundPage } from "./NotFoundPage";

/**
 * After each test, unmount the rendered page so that tests start cleanly.
 */
afterEach(() => {
    cleanup();
});

/**
 * Render the not-found page inside a simulated router (needed by `Link`).
 *
 * @returns {RenderResult} The rendered page.
 */
function renderNotFoundPage() {
    return render(
        <MemoryRouter>
            <NotFoundPage />
        </MemoryRouter>,
    );
}

/**
 * Define the test suite.
 */
describe("NotFoundPage", () => {
    describe("content", () => {
        // Heading
        it("renders the page title as a level-two heading", () => {
            renderNotFoundPage();

            expect(
                screen.getByRole("heading", {
                    level: 2,
                    name: "Page not found",
                }),
            ).toBeInTheDocument();
        });

        // Error code
        it("renders the 404 error label", () => {
            renderNotFoundPage();

            expect(screen.getByText("Error 404")).toBeInTheDocument();
        });

        // Explanation
        it("explains why the page cannot be found", () => {
            renderNotFoundPage();

            expect(
                screen.getByText(
                    "The page you are looking for does not exist, or its address may have been entered incorrectly.",
                ),
            ).toBeInTheDocument();
        });
    });

    describe("navigation", () => {
        // Recovery route
        it("renders a link back to the home page", () => {
            renderNotFoundPage();

            expect(
                screen.getByRole("link", { name: "Back to Home" }),
            ).toHaveAttribute("href", "/");
        });
    });

    describe("decorative icons", () => {
        // Icons should not be announced by screen readers
        it("hides its icons from assistive technology", () => {
            const { container } = renderNotFoundPage();
            const icons = container.querySelectorAll("svg");

            expect(icons).toHaveLength(2);

            icons.forEach((icon) => {
                expect(icon).toHaveAttribute("aria-hidden", "true");
            });
        });
    });
});
