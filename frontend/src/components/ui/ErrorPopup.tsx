/**
 * ErrorPopup.tsx
 * @author Thomas Noakes
 */

import { X } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Button } from "./Button";

type ErrorPopupProps = {
    /** Error message to display; renders nothing when null or empty. */
    message: string | null;
    /** Invoked when the user dismisses the popup. */
    onClose: () => void;
};

/** Duration of the fade-out before the popup unmounts. */
const EXIT_MS = 220;

/**
 * Dismissible popup shown when something goes wrong.
 *
 * Slides in from the top right and fades out before dismissing.
 *
 * @param {ErrorPopupProps} props - Message to show and dismissal handler.
 *
 * @returns {JSX.Element | null} The error popup, when a message exists.
 */
export function ErrorPopup({ message, onClose }: ErrorPopupProps) {
    const [dismissedFor, setDismissedFor] = useState<string | null>(null);
    const [exiting, setExiting] = useState(false);

    const visible = Boolean(message) && (dismissedFor !== message || exiting);
    const isExiting = dismissedFor === message && exiting;

    const handleClose = () => {
        if (!message) {
            return;
        }

        setDismissedFor(message);
        setExiting(true);
        window.setTimeout(() => {
            setExiting(false);
            setDismissedFor(null);
            onClose();
        }, EXIT_MS);
    };

    const action: ReactNode = (
        <Button
            variant="ghost"
            size="sm"
            className="min-h-0 shrink-0 self-center px-2 py-1"
            onClick={handleClose}
            aria-label="Dismiss error"
        >
            <X className="size-4" />
        </Button>
    );

    if (!visible) {
        return null;
    }

    return (
        <div
            role="alert"
            className={`fixed top-4 right-4 z-50 w-[calc(100%-2rem)] max-w-sm
                        rounded-xl border border-red-300 bg-red-50 p-4 shadow-lg
                        dark:border-red-900 dark:bg-red-950/80
                        ${isExiting ? "animate-error-out" : "animate-error-in"}`}
        >
            <div className="flex items-center gap-3">
                <p className="flex-1 text-center text-sm font-medium text-red-900 dark:text-red-100">
                    {message}
                </p>

                {action}
            </div>
        </div>
    );
}
