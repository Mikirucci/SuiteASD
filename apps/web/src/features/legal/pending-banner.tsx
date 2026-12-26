"use client";

import { FileText } from "lucide-react";
import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { usePermission } from "@/hooks/use-permission";
import { describeError } from "@/lib/api";
import { isOutdated, OUTDATED_MESSAGE, useAcceptDocuments, usePendingDocuments, useReloadPending, type PendingDocument } from "./api";
import { LegalLink } from "./legal-link";

function DocumentLinks({ documents }: { documents: readonly PendingDocument[] }) {
  return (
    <>
      {documents.map((document, index) => (
        <span key={document.slug}>
          {index > 0 ? ", " : ""}
          <LegalLink slug={document.slug}>{document.title}</LegalLink> (versione {document.version})
        </span>
      ))}
    </>
  );
}

function AcceptDialog({ documents, onClose }: { documents: readonly PendingDocument[]; onClose: () => void }) {
  const { toast } = useToast();
  const accept = useAcceptDocuments();
  const reload = useReloadPending();
  const [accepted, setAccepted] = useState(false);
  const [clauses, setClauses] = useState(false);
  const [read, setRead] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const contracts = documents.filter((document) => document.requirement === "ACCEPT");
  const notices = documents.filter((document) => document.requirement !== "ACCEPT");
  const withTerms = contracts.some((document) => document.slug === "termini");
  const complete = (contracts.length === 0 || accepted) && (!withTerms || clauses) && (notices.length === 0 || read);

  async function confirm() {
    setError(null);
    if (!complete) {
      setError("Spunta tutte le caselle per confermare.");
      return;
    }
    try {
      await accept.mutateAsync({
        documents: documents.map(({ slug, version }) => ({ slug, version })),
        specificClausesApproved: withTerms,
      });
      toast({ title: "Conferma registrata", tone: "success" });
      onClose();
    } catch (failure) {
      if (isOutdated(failure)) {
        setAccepted(false);
        setClauses(false);
        setRead(false);
        setError(OUTDATED_MESSAGE);
        void reload();
        return;
      }
      setError(describeError(failure));
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        title="Testi da confermare"
        description="Leggi i testi e conferma: salviamo versione, data e chi ha confermato."
        footer={
          <>
            <DialogClose asChild>
              <Button variant="secondary">Più tardi</Button>
            </DialogClose>
            <Button loading={accept.isPending} onClick={() => void confirm()}>
              Conferma
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          {error ? <Alert tone="danger">{error}</Alert> : null}
          {contracts.length > 0 ? (
            <Checkbox
              checked={accepted}
              onChange={(event) => setAccepted(event.target.checked)}
              label={
                <>
                  Accetto per la società: <DocumentLinks documents={contracts} />.
                </>
              }
            />
          ) : null}
          {withTerms ? (
            <Checkbox
              checked={clauses}
              onChange={(event) => setClauses(event.target.checked)}
              label="Approvo in modo specifico le clausole indicate al punto 13 dei Termini."
            />
          ) : null}
          {notices.length > 0 ? (
            <Checkbox
              checked={read}
              onChange={(event) => setRead(event.target.checked)}
              label={
                <>
                  Ho letto: <DocumentLinks documents={notices} />.
                </>
              }
            />
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Tells the person that a legal text is new for them, until they confirm it. It never blocks the work. */
export function PendingLegalBanner() {
  const allowed = usePermission("legal:acceptOwn");
  const pending = usePendingDocuments(allowed);
  const [open, setOpen] = useState(false);
  const documents = pending.data ?? [];
  if (documents.length === 0) return null;
  return (
    <section
      aria-label="Testi legali da confermare"
      className="mb-6 flex flex-col gap-3 rounded-md bg-warning-soft p-4 text-sm text-fg ring-1 ring-inset ring-warning-line sm:flex-row sm:items-center"
    >
      <FileText aria-hidden="true" className="size-5 shrink-0 text-warning" />
      <p className="min-w-0 flex-1">
        <strong className="font-semibold">Ci sono testi da leggere e confermare.</strong> {documents.map((document) => document.title).join(", ")}.
      </p>
      <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
        Leggi e conferma
      </Button>
      {open ? <AcceptDialog documents={documents} onClose={() => setOpen(false)} /> : null}
    </section>
  );
}
