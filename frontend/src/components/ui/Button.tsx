import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost";
type ButtonSize = "sm" | "md";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
    size?: ButtonSize;
    leadingIcon?: ReactNode;
    trailingIcon?: ReactNode;
};

const variantClasses: Record<ButtonVariant, string> = {
    primary:
        "bg-accent text-accent-foreground hover:bg-accent-hover disabled:hover:bg-accent",
    secondary:
        "border border-border bg-surface text-foreground hover:bg-surface-muted",
    ghost: "text-muted hover:bg-surface-muted hover:text-foreground",
};

const sizeClasses: Record<ButtonSize, string> = {
    sm: "min-h-8 gap-2 rounded-md px-2.5 py-1.5 text-xs",
    md: "min-h-10 gap-2 rounded-lg px-3 py-2 text-sm",
};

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
            className={`inline-flex items-center justify-center font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:pointer-events-none disabled:opacity-50 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`.trim()}
            {...props}
        >
            {leadingIcon}
            {children}
            {trailingIcon}
        </button>
    );
}

export type { ButtonProps, ButtonSize, ButtonVariant };
