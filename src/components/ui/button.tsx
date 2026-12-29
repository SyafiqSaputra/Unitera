import { cva } from "class-variance-authority";

export const buttonVariants = cva(
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2 text-center text-sm font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary-hover",
        outline: "border border-control bg-transparent text-foreground hover:bg-muted",
        campaign: "bg-campaign text-primary-foreground shadow-[0_3px_0_var(--color-campaign-shadow)] hover:bg-campaign-hover",
      },
    },
    defaultVariants: { variant: "default" },
  },
);
