import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default:
          "bg-primary btn-gradient text-primary-foreground shadow-xs hover:shadow-sm",
        destructive:
          "bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
        outline:
          "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80",
        ghost:
          "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
        link: "text-primary underline-offset-4 hover:underline",
        // тёмные кнопки для светлых/бежевых подложек (карточки товаров)
        // цвета — из переменных темы (globals.css): в тёмной теме тёмные, в светлой — золото и молочное стекло
        dark: "btn-gradient btn-gradient--dark text-(--btn-dark-ink) shadow-sm hover:shadow-md",
        darkOutline:
          "border border-(--btn-ghost-border) bg-(--btn-ghost-bg) text-(--btn-ghost-ink) shadow-xs hover:bg-(--btn-ghost-bg-hover)",
      },
      size: {
        default: "min-h-9 pointer-coarse:min-h-11 px-4 py-2 has-[>svg]:px-3",
        sm: "min-h-8 pointer-coarse:min-h-11 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "min-h-10 pointer-coarse:min-h-11 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9 pointer-coarse:size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

function moveButtonGlow(event: React.PointerEvent<HTMLButtonElement>) {
  if (event.pointerType === "touch") return

  const button = event.currentTarget
  const { left, top } = button.getBoundingClientRect()
  button.style.setProperty("--button-glow-x", `${event.clientX - left}px`)
  button.style.setProperty("--button-glow-y", `${event.clientY - top}px`)
}

function SpotlightButton({
  className,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "onPointerEnter" | "onPointerMove">) {
  return (
    <Button
      {...props}
      className={cn("btn-spotlight", className)}
      onPointerEnter={moveButtonGlow}
      onPointerMove={moveButtonGlow}
    />
  )
}

export { Button, SpotlightButton, buttonVariants }
