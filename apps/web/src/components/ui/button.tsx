import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const buttonStyles = cva(
  "press inline-flex min-h-11 items-center justify-center gap-2 rounded-[12px] border-thick px-5 text-sm font-bold shadow-hard disabled:opacity-50",
  {
    variants: {
      tone: {
        solid: "bg-moss text-text",
        quiet: "bg-moss text-text",
        ghost: "bg-card text-text shadow-none",
        line: "bg-card text-text",
      },
    },
    defaultVariants: { tone: "solid" },
  },
);

export function buttonClass(options?: VariantProps<typeof buttonStyles>) {
  return buttonStyles(options);
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonStyles>;

export function Button({ tone, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={cn(buttonStyles({ tone }), className)} {...props} />;
}
