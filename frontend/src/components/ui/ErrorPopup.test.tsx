/**
 * ErrorPopup.test.tsx
 * @author Thomas Noakes
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import { ErrorPopup } from "./ErrorPopup";

describe("ErrorPopup", () => {
    beforeEach(() => {
        // Control the fade-out timer so the dismissal flow can be asserted.
        vi.useFakeTimers();
    });

    afterEach(() => {
        cleanup();
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it("renders nothing when there is no error message", () => {
        render(<ErrorPopup message={null} onClose={() => {}} />);

        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("renders the message with an alert role when one is provided", () => {
        render(<ErrorPopup message="Backend unavailable" onClose={() => {}} />);

        expect(screen.getByRole("alert")).toBeInTheDocument();
        expect(screen.getByText("Backend unavailable")).toBeInTheDocument();
    });

    it("fades out and dismisses when the close button is clicked", () => {
        const onClose = vi.fn();
        render(<ErrorPopup message="Backend unavailable" onClose={onClose} />);

        fireEvent.click(screen.getByRole("button", { name: /dismiss error/i }));

        // Let the fade-out finish before the popup unmounts.
        vi.advanceTimersByTime(230);

        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("can show a new error after a dismissal", () => {
        const { rerender } = render(
            <ErrorPopup message={null} onClose={() => {}} />,
        );

        // A first error appears with the slide-in animation.
        rerender(
            <ErrorPopup message="Backend unavailable" onClose={() => {}} />,
        );
        expect(screen.getByRole("alert")).toHaveClass("animate-error-in");

        // Dismissing switches to the fade-out animation.
        fireEvent.click(screen.getByRole("button", { name: /dismiss error/i }));
        expect(screen.getByRole("alert")).toHaveClass("animate-error-out");

        // Once the fade-out completes and the message clears, the same error
        // can be raised again and slides back in.
        vi.advanceTimersByTime(230);
        rerender(
            <ErrorPopup message="Backend unavailable" onClose={() => {}} />,
        );
        expect(screen.getByRole("alert")).toHaveClass("animate-error-in");
    });
});
