"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Radix Dialog gives us focus trap, Escape to close, scroll lock and focus return. */
export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export function DialogOverlay() {
  return (
    <DialogPrimitive.Overlay className="fixed inset-0 z-overlay bg-ink-950/40 backdrop-blur-sm data-[state=closed]:animate-overlay-out data-[state=open]:animate-overlay-in" />
  );
}

export function CloseButton() {
  return (
    <DialogPrimitive.Close
      aria-label="Chiudi"
      className="absolute right-3 top-3 inline-flex size-11 items-center justify-center rounded-full text-fg-muted transition-colors hover:bg-surface-muted hover:text-fg"
    >
      <X aria-hidden="true" className="size-5" />
    </DialogPrimitive.Close>
  );
}

export interface DialogContentProps {
  title: string;
  description?: string;
  children?: ReactNode;
  /** Action row, usually a secondary and a primary Button. */
  footer?: ReactNode;
  className?: string;
  /** For a long body with nothing to focus in it (every field is off): lets the keyboard reach it to scroll. */
  scrollable?: boolean;
}

export function DialogContent({ title, description, children, footer, className, scrollable = false }: DialogContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogOverlay />
      <DialogPrimitive.Content
        // Radix warns when there is no description; opt out explicitly in that case
        {...(description ? {} : { "aria-describedby": undefined })}
        className={cn(
          // A sheet that rises from the bottom edge on phones, a centred dialog from `sm` up
          "fixed inset-x-0 bottom-0 z-modal flex max-h-[calc(100dvh-1rem)] w-full flex-col rounded-t-xl bg-surface p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-overlay",
          "data-[state=closed]:animate-sheet-out data-[state=open]:animate-sheet-in",
          "sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:max-h-[calc(100dvh-2rem)] sm:w-[calc(100vw-2rem)] max-w-md max-sm:max-w-none sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-xl sm:pb-6",
          "sm:data-[state=closed]:animate-dialog-out sm:data-[state=open]:animate-dialog-in",
          className,
        )}
      >
        <DialogPrimitive.Title className="pr-10 text-lg font-semibold tracking-title text-fg">{title}</DialogPrimitive.Title>
        {description ? (
          <DialogPrimitive.Description className="mt-1 text-sm text-fg-muted">{description}</DialogPrimitive.Description>
        ) : null}
        {children ? (
          <div
            className={cn("mt-4 overflow-y-auto", scrollable && "rounded-md focus-visible:outline-2 focus-visible:outline-focus")}
            {...(scrollable ? { tabIndex: 0, role: "region", "aria-label": title } : {})}
          >
            {children}
          </div>
        ) : null}
        {footer ? <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{footer}</div> : null}
        <CloseButton />
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
