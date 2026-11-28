import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-heading font-semibold transition-all duration-[var(--duration-fast)] ease-[var(--ease-snappy)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ready)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] disabled:pointer-events-none disabled:opacity-50 min-h-[44px] rounded-[var(--radius-pill)]",
  {
    variants: {
      variant: {
        default: "btn-primary",
        destructive: "btn bg-[var(--blocked)] text-white hover:bg-[var(--blocked-hover)] active:bg-[var(--blocked-hover)] px-6 py-3 text-base",
        outline: "btn-secondary",
        secondary: "btn-secondary",
        secondaryInverse: "btn-secondary-inverse",
        ghost: "btn-ghost",
        link: "btn bg-transparent text-[var(--ready)] hover:text-[var(--ready-hover)] hover:bg-transparent px-0 py-0 min-h-0",
      },
      size: {
        default: "px-6 py-3 text-base",
        sm: "px-3 py-1.5 text-sm min-h-[36px]",
        lg: "px-8 py-4 text-lg",
        xl: "px-10 py-5 text-xl",
        icon: "p-2 min-h-[44px] min-w-[44px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }