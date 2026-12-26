import { Check, X } from "lucide-react";
import { Button } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { ConvocationStatus } from "./types";

export interface AnswerButtonsProps {
  /** Whose answer it is: part of the accessible names, since a page can hold the answers of several people. */
  name: string;
  status: ConvocationStatus;
  pending: boolean;
  onConfirm: () => void;
  onDecline: () => void;
  /** Colours for a solid blue panel. */
  onColor?: boolean;
  className?: string;
}

/**
 * The two answers to a convocation, always both on screen: the one given is pressed and the other changes it, so an
 * answer never moves under the finger.
 */
export function AnswerButtons({ name, status, pending, onConfirm, onDecline, onColor = false, className }: AnswerButtonsProps) {
  const confirmed = status === "CONFIRMED";
  const declined = status === "DECLINED";
  const solid = "bg-white text-court hover:bg-white/90 active:bg-white/80";
  const translucent = "bg-white/15 text-white shadow-none hover:bg-white/10 active:bg-white/5";
  return (
    <div className={cn("grid grid-cols-2 gap-2", className)}>
      <Button
        variant={status === "PENDING" ? "primary" : "secondary"}
        aria-label={`Ci sono: ${name}`}
        aria-pressed={confirmed}
        loading={pending}
        leftIcon={confirmed ? <Check strokeWidth={3} /> : undefined}
        onClick={() => {
          if (!confirmed) onConfirm();
        }}
        className={cn(
          onColor ? (declined ? translucent : solid) : confirmed && "bg-success-soft text-success ring-1 ring-inset ring-success-line shadow-none hover:bg-success-soft",
        )}
      >
        Ci sono
      </Button>
      <Button
        variant="secondary"
        aria-label={`Non ci sono: ${name}`}
        aria-pressed={declined}
        leftIcon={declined ? <X strokeWidth={3} /> : undefined}
        onClick={onDecline}
        className={cn(
          onColor ? (declined ? solid : translucent) : declined && "bg-danger-soft text-danger ring-1 ring-inset ring-danger-line shadow-none hover:bg-danger-soft",
        )}
      >
        Non ci sono
      </Button>
    </div>
  );
}
