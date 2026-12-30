"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

const CALLED = 12;
const ALREADY_IN = 11;

type Answer = "yes" | "no" | null;

/** A call-up the visitor can answer: the twelfth tile stands up or stays down. Example data, nothing is sent. */
export function Convocation() {
  const [answer, setAnswer] = useState<Answer>(null);
  const confirmed = ALREADY_IN + (answer === "yes" ? 1 : 0);
  return (
    <div className="flex flex-col gap-4 rounded-xl bg-surface p-5 text-left shadow-overlay">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-fg-muted">Sabato, 17:30 · partita in casa</p>
          <p className="font-display text-xl font-extrabold text-fg">Sei convocata. Ci sei?</p>
        </div>
        <span className="rounded-full bg-ink-100 px-3 py-1 text-xs font-bold text-fg-muted">Prova</span>
      </div>

      <div aria-hidden="true" className="grid grid-cols-12 gap-1">
        {Array.from({ length: CALLED }, (_, index) => {
          const up = index < confirmed;
          return (
            <span key={index} className={cn("tile flex h-12 items-center justify-center rounded-sm", up ? "bg-mint-400" : "tile-down bg-ink-200")}>
              <span className={cn("size-1.5 rounded-full", up ? "bg-ink-900" : "bg-ink-400")} />
            </span>
          );
        })}
      </div>
      <p role="status" className="text-base font-bold text-fg">
        {confirmed}/{CALLED} confermate
        <span className="font-normal text-fg-muted">
          {answer === "yes" ? ". Squadra al completo." : answer === "no" ? ". L'allenatore lo sa subito." : ". Manca solo la tua risposta."}
        </span>
      </p>

      <div className="grid grid-cols-2 gap-2">
        {(["yes", "no"] as const).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={answer === value}
            onClick={() => setAnswer(value)}
            className={cn(
              "h-12 rounded-full border text-base font-bold transition-colors duration-200",
              answer === value ? "border-primary bg-primary text-white" : "border-line-strong bg-surface text-fg hover:bg-ink-100",
            )}
          >
            {value === "yes" ? "Ci sono" : "Non ci sono"}
          </button>
        ))}
      </div>
    </div>
  );
}
