"use client";

import { cn } from "@/lib/cn";

export type AccountMode = "new" | "existing";

const OPTIONS: ReadonlyArray<{ value: AccountMode; label: string }> = [
  { value: "new", label: "Sono nuovo" },
  { value: "existing", label: "Ho già un account" },
];

/** On the pages a link opens: sign up or sign in, in one tap. */
export function AccountModeSwitch({ value, onChange }: { value: AccountMode; onChange: (mode: AccountMode) => void }) {
  return (
    <fieldset>
      <legend className="sr-only">Hai già un account SuiteASD?</legend>
      <div className="grid grid-cols-2 gap-1 rounded-md bg-ink-200/70 p-1">
        {OPTIONS.map((option) => (
          <label
            key={option.value}
            className={cn(
              "flex min-h-11 cursor-pointer items-center justify-center rounded-[0.5rem] px-2 text-center text-sm font-medium",
              "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus",
              value === option.value ? "bg-surface text-fg shadow-soft" : "text-fg-muted hover:text-fg",
            )}
          >
            <input
              type="radio"
              name="account-mode"
              className="sr-only"
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
