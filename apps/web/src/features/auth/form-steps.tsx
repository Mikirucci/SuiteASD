"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { cn } from "@/lib/cn";

export interface StepperProps {
  /** Short names of the steps, in order. */
  steps: readonly string[];
  /** Zero-based index of the current step. */
  current: number;
  className?: string;
}

/** Progress of a multi-step form: the names of all the steps, so the person sees where they are and what comes next. */
export function Stepper({ steps, current, className }: StepperProps) {
  return (
    <div className={className}>
      <p className="sr-only">
        Passo {current + 1} di {steps.length}
      </p>
      <ol aria-label="Passi del modulo" className="grid auto-cols-fr grid-flow-col gap-2">
        {steps.map((step, index) => (
          <li
            key={step}
            aria-current={index === current ? "step" : undefined}
            className={cn(
              "border-t-4 pt-2 text-xs transition-colors duration-150 ease-soft",
              index <= current ? "border-primary" : "border-ink-200",
              index === current ? "font-semibold text-fg" : "text-fg-muted",
            )}
          >
            {step}
            {index < current ? <span className="sr-only"> (completato)</span> : null}
          </li>
        ))}
      </ol>
    </div>
  );
}

export interface StepHeadingProps {
  /** Lets a group of controls point at the heading with aria-labelledby. */
  id?: string;
  title: string;
  description?: string;
  headingRef: RefObject<HTMLHeadingElement | null>;
}

/** Title of the current step. It takes the focus when the step changes, so screen readers announce where they are. */
export function StepHeading({ id, title, description, headingRef }: StepHeadingProps) {
  return (
    <div className="flex flex-col gap-1">
      <h2 id={id} ref={headingRef} tabIndex={-1} className="text-lg font-semibold tracking-title text-fg outline-none">
        {title}
      </h2>
      {description ? <p className="text-sm text-fg-muted">{description}</p> : null}
    </div>
  );
}

interface Position<TField extends string> {
  step: number;
  field: TField | null;
}

/**
 * Current step of a form, and the focus that follows its changes: on the first invalid field when there is one
 * (e.g. a server error sending the user back), otherwise on the step heading. Nothing moves on the first render.
 */
export function useFormSteps<TField extends string>(setFocus: (name: TField) => void, initialStep = 0) {
  const [position, setPosition] = useState<Position<TField>>({ step: initialStep, field: null });
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  const goTo = useCallback((step: number, field: TField | null = null) => {
    moved.current = true;
    setPosition({ step, field });
  }, []);

  useEffect(() => {
    if (!moved.current) return;
    if (position.field) setFocus(position.field);
    else headingRef.current?.focus();
  }, [position, setFocus]);

  return { step: position.step, goTo, headingRef };
}
