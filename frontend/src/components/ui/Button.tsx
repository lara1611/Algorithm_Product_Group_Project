/**
 * Button.tsx
 * @author Thomas Noakes
 */

import type { ButtonHTMLAttributes, ReactNode } from "react";

// Accepted button types
type ButtonVariant = "primary" | "secondary" | "ghost";
type ButtonSize = "sm" | "md";

// Properties of the custom Button (extends HTML defaults)
type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
    size?: ButtonSize;
    leadingIcon?: ReactNode;
    trailingIcon?: ReactNode;
};

// Maps variant types to Tailwind classNames
const variantClasses: Record<ButtonVariant, string> = {
    primary:
        "bg-accent text-accent-foreground hover:bg-accent-hover disabled:hover:bg-accent",
    secondary:
        "border border-border bg-surface text-foreground hover:bg-surface-muted",
    ghost: "text-muted hover:bg-surface-muted hover:text-foreground",
};

// Maps size types to Tailwind classNames
const sizeClasses: Record<ButtonSize, string> = {
    sm: "min-h-8 gap-2 rounded-md px-2.5 py-1.5 text-xs",
    md: "min-h-10 gap-2 rounded-lg px-3 py-2 text-sm",
};

/**
 * Reusable button element with multiple sizes and variants.
 *
 * @param {ButtonProps} props
 *  - Native button attributes and custom styling options.
 * @param {ButtonVariant} [props.variant="secondary"]
 *  - Visual style to apply.
 * @param {ButtonSize} [props.size="md"]
 *  - Button size to apply.
 * @param {ReactNode} [props.leadingIcon] - Optional content at the left.
 * @param {ReactNode} [props.trailingIcon] - Optional content at the left.
 * @param {string} [props.className] - Additional CSS/Tailwind classes.
 * @param {"button" | "submit" | "reset" } [props.type="button"]
 *  - Native button behaviour.
 * @param {ReactNode} [props.children] - Button label or other content.
 *
 * @returns {JSX.Element} The customised button.
 */
export function Button({
    variant = "secondary",
    size = "md",
    leadingIcon,
    trailingIcon,
    className,
    type = "button",
    children,
    ...props
}: ButtonProps) {
    return (
        <button
            type={type}
            className={`inline-flex items-center justify-center
                        font-medium transition-colors
                        focus-visible:outline-2 focus-visible:outline-offset-2
                        focus-visible:outline-focus-ring
                        disabled:pointer-events-none disabled:opacity-50
                        ${variantClasses[variant]}
                        ${sizeClasses[size]}
                        ${className ?? ""}`.trim()}
            {...props}
        >
            {leadingIcon}
            {children}
            {trailingIcon}
        </button>
    );
}

export type { ButtonProps, ButtonSize, ButtonVariant };
