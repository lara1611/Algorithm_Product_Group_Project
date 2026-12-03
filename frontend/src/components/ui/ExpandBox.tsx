/**
 * ExpandBox.tsx
 * @author Thomas Noakes, Lucas Cunningham
 */

import { ChevronDown, type LucideIcon } from "lucide-react";
import { useId, useState, type ReactNode } from "react";

import { Button } from "./Button";

type ExpandBoxProps = {
    title: string;
    children: ReactNode;
    /** Optional line of secondary text, e.g. the current settings summary. */
    subtitle?: ReactNode;
    /** Optional leading icon shown before the title. */
    icon?: LucideIcon;
    /** Extra classes applied to the outer container. */
    className?: string;
};

/**
 * Collapsible panel used for settings and algorithm explanations.
 *
 * @param {ExpandBoxProps} props - Title, content, icon, and container classes.
 *
 * @returns {JSX.Element} A button that shows or hides its children.
 */
export function ExpandBox({
    title,
    children,
    subtitle,
    icon: Icon,
    className = "",
}: ExpandBoxProps) {
    const [open, setOpen] = useState(false);
    const contentId = useId();

    return (
        <div
            className={`overflow-hidden rounded-xl border border-border bg-surface shadow-sm ${className}`.trim()}
        >
            <Button
                variant="ghost"
                onClick={() => setOpen((prev) => !prev)}
                aria-expanded={open}
                aria-controls={contentId}
                className="h-auto! w-full justify-between gap-4 rounded-none! px-5 py-4 text-left text-lg! font-bold! sm:text-xl!"
            >
                <span className="flex min-w-0 items-center gap-3">
                    {Icon && <Icon className="size-5! shrink-0 text-accent" />}

                    <span className="flex min-w-0 flex-col">
                        <span className="truncate">{title}</span>
                        {subtitle && (
                            <span className="truncate text-xs font-medium text-muted">
                                {subtitle}
                            </span>
                        )}
                    </span>
                </span>

                <ChevronDown
                    className={`size-5! shrink-0 text-muted transition-transform duration-300 ${
                        open ? "rotate-180" : ""
                    }`}
                />
            </Button>

            {open && (
                <div
                    id={contentId}
                    className="animate-expand-in border-t border-border px-5 pt-4 pb-5"
                >
                    {children}
                </div>
            )}
        </div>
    );
}
