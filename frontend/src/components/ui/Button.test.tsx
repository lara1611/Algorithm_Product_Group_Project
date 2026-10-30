/**
 * Button.test.tsx
 * @author Thomas Noakes
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";

import { Button } from "./Button";

/**
 * After each test, unmount the rendered button so that tests start cleanly.
 */
afterEach(() => {
    cleanup();
});

/**
 * Define the test suite.
 */
describe("Button", () => {
    describe("rendering", () => {
        // Element
        it("renders a button containing its label", () => {
            render(<Button>Save changes</Button>);

            expect(
                screen.getByRole("button", { name: "Save changes" }),
            ).toBeInTheDocument();
        });

        // Native behaviour
        it("is a non-submitting button by default", () => {
            render(<Button>Save changes</Button>);

            expect(
                screen.getByRole("button", { name: "Save changes" }),
            ).toHaveAttribute("type", "button");
        });

        // Native behaviour
        it("allows the native type to be overridden", () => {
            render(<Button type="submit">Submit</Button>);

            expect(
                screen.getByRole("button", { name: "Submit" }),
            ).toHaveAttribute("type", "submit");
        });

        // Native attributes
        it("forwards native attributes to the button element", () => {
            render(
                <Button aria-label="Close dialog" disabled>
                    Close
                </Button>,
            );

            const button = screen.getByRole("button", {
                name: "Close dialog",
            });

            expect(button).toBeDisabled();
        });
    });

    describe("variants", () => {
        // Default
        it("uses the secondary variant by default", () => {
            render(<Button>Default</Button>);

            expect(screen.getByRole("button", { name: "Default" })).toHaveClass(
                "border",
                "border-border",
                "bg-surface",
            );
        });

        // Primary
        it("applies the primary variant styles", () => {
            render(<Button variant="primary">Primary</Button>);

            expect(screen.getByRole("button", { name: "Primary" })).toHaveClass(
                "bg-accent",
                "text-accent-foreground",
            );
        });

        // Secondary
        it("applies the secondary variant styles", () => {
            render(<Button variant="secondary">Secondary</Button>);

            expect(
                screen.getByRole("button", { name: "Secondary" }),
            ).toHaveClass("border", "border-border", "bg-surface");
        });

        // Ghost
        it("applies the ghost variant styles", () => {
            render(<Button variant="ghost">Ghost</Button>);

            expect(screen.getByRole("button", { name: "Ghost" })).toHaveClass(
                "text-muted",
            );
        });
    });

    describe("sizes", () => {
        // Default
        it("uses the medium size by default", () => {
            render(<Button>Default</Button>);

            expect(screen.getByRole("button", { name: "Default" })).toHaveClass(
                "min-h-10",
                "px-3",
                "py-2",
                "text-sm",
            );
        });

        // Small
        it("applies the small size styles", () => {
            render(<Button size="sm">Small</Button>);

            expect(screen.getByRole("button", { name: "Small" })).toHaveClass(
                "min-h-8",
                "px-2.5",
                "py-1.5",
                "text-xs",
            );
        });

        // Medium
        it("applies the medium size styles", () => {
            render(<Button size="md">Medium</Button>);

            expect(screen.getByRole("button", { name: "Medium" })).toHaveClass(
                "min-h-10",
                "px-3",
                "py-2",
                "text-sm",
            );
        });
    });

    describe("icons", () => {
        // Leading icon
        it("renders a leading icon before the label", () => {
            render(
                <Button leadingIcon={<span data-testid="leading" />}>
                    Label
                </Button>,
            );

            expect(
                screen.getByRole("button", { name: "Label" }),
            ).toHaveTextContent(/^Label$/);
            expect(screen.getByTestId("leading")).toBeInTheDocument();

            const button = screen.getByRole("button", { name: "Label" });

            expect(button.firstElementChild).toBe(
                screen.getByTestId("leading"),
            );
        });

        // Trailing icon
        it("renders a trailing icon after the label", () => {
            render(
                <Button trailingIcon={<span data-testid="trailing" />}>
                    Label
                </Button>,
            );

            const button = screen.getByRole("button", { name: "Label" });

            expect(button.lastElementChild).toBe(
                screen.getByTestId("trailing"),
            );
        });

        // Both icons
        it("renders both icons around the label", () => {
            render(
                <Button
                    leadingIcon={<span data-testid="leading" />}
                    trailingIcon={<span data-testid="trailing" />}
                >
                    Label
                </Button>,
            );

            const button = screen.getByRole("button", { name: "Label" });

            expect(button.firstElementChild).toBe(
                screen.getByTestId("leading"),
            );
            expect(button.lastElementChild).toBe(
                screen.getByTestId("trailing"),
            );
        });
    });

    describe("customisation", () => {
        // Extra classes
        it("merges additional class names", () => {
            render(<Button className="custom-class">Custom</Button>);

            expect(screen.getByRole("button", { name: "Custom" })).toHaveClass(
                "custom-class",
            );
        });

        // Handlers
        it("invokes the click handler when clicked", async () => {
            const user = userEvent.setup();
            const onClick = vi.fn();

            render(<Button onClick={onClick}>Click me</Button>);

            await user.click(screen.getByRole("button", { name: "Click me" }));

            expect(onClick).toHaveBeenCalledTimes(1);
        });

        // Disabled buttons do not fire handlers
        it("does not invoke the click handler when disabled", async () => {
            const user = userEvent.setup();
            const onClick = vi.fn();

            render(
                <Button onClick={onClick} disabled>
                    Click me
                </Button>,
            );

            await user.click(screen.getByRole("button", { name: "Click me" }));

            expect(onClick).not.toHaveBeenCalled();
        });
    });
});
