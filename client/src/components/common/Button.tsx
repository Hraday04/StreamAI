import React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { Loader2 } from "lucide-react";

// Utility to merge tailwind classes safely
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading,
      children,
      disabled,
      ...props
    },
    ref,
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center rounded-xl font-semibold transition-all focus-visible:outline-none disabled:pointer-events-none disabled:opacity-60 active:scale-97 shadow-md focus:ring-2 focus:ring-primary/40";

    const variants = {
      primary:
        "bg-gradient-to-br from-primary to-pink-600 text-white hover:from-primary-hover hover:to-pink-700",
      secondary:
        "bg-surface text-textMain hover:bg-zinc-800 border border-zinc-800",
      outline: "border border-zinc-700 text-textMain hover:bg-zinc-800",
      ghost: "hover:bg-zinc-800 text-textMuted hover:text-textMain",
    };

    const sizes = {
      sm: "h-9 px-5 text-sm",
      md: "h-11 px-7 text-base",
      lg: "h-14 px-10 text-lg",
    };

    return (
      <button
        ref={ref}
        disabled={isLoading || disabled}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {children}
      </button>
    );
  },
);
Button.displayName = "Button";
