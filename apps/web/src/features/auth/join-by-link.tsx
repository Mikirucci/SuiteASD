"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent, type RefObject } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StepHeading } from "./form-steps";
import { inviteLinkPath } from "./invite-link";

const NOT_A_LINK = "Non è un link di SuiteASD. Copialo per intero dal messaggio della tua società.";

/**
 * The step of athletes and parents (and collaborators) who registered from here: their access is made by the link of
 * their society, so nobody sees the data of a society that did not invite them.
 */
export function JoinByLink({ headingRef, onBack }: { headingRef: RefObject<HTMLHeadingElement | null>; onBack: () => void }) {
  const router = useRouter();
  const [link, setLink] = useState("");
  const [error, setError] = useState<string | null>(null);

  function open(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const path = inviteLinkPath(link);
    if (path) router.push(path);
    else setError(NOT_A_LINK);
  }

  return (
    <form onSubmit={open} noValidate className="flex flex-col gap-6">
      <StepHeading
        headingRef={headingRef}
        title="Il link della società"
        description="Il tuo account si crea dal link che ti manda la società: così entri nella squadra giusta. Incollalo qui. Se non l'hai ricevuto, chiedilo in segreteria o al tuo allenatore."
      />
      <Input
        label="Link ricevuto"
        inputMode="url"
        autoComplete="off"
        required
        value={link}
        error={error ?? undefined}
        onChange={(event) => {
          setLink(event.target.value);
          setError(null);
        }}
      />
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <Button variant="ghost" size="lg" onClick={onBack}>
          Indietro
        </Button>
        <Button type="submit" size="lg">
          Apri il link
        </Button>
      </div>
    </form>
  );
}
