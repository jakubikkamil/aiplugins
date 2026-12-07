import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 min-h-10 px-4 py-2",
  {
    variants: {
      variant: {
        default: "bg-brand text-brand-foreground hover:bg-accent",
        outline: "border border-brand bg-white text-brand hover:bg-surface",
        danger: "bg-danger text-white hover:opacity-90",
        ghost: "text-brand hover:bg-surface",
        // for use on the dark-blue header/footer
        inverse: "text-white hover:bg-white/10",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export function Button({
  className,
  variant,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants>) {
  return <button className={cn(buttonVariants({ variant }), className)} {...props} />;
}
