/**
 * ExpandBox.tsx
 * @author Thomas Noakes, Lucas Cunningham
 */

import { ChevronDown, type LucideIcon } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Button } from "./Button";

type ExpandBoxProps = {
    title: string;
    children: ReactNode;
    /** Icon shown before the title. Defaults to a chevron. */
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
    icon: Icon = ChevronDown,
    className = "",
}: ExpandBoxProps) {
    const [open, setOpen] = useState(false);

    return (
        <div
            className={`rounded-xl border border-white/20 bg-white/5 ${className}`.trim()}
        >
            <Button
                variant="ghost"
                onClick={() => setOpen(!open)}
                aria-expanded={open}
                className="h-auto! w-full justify-between px-6 py-5 text-left text-2xl! font-bold!"
            >
                <Icon
                    className={`size-6! transition-transform duration-300 ${open ? "rotate-180" : ""}`}
                />
                {title}
            </Button>

            {open && <div className="px-6 pb-5">{children}</div>}
        </div>
    );
}
