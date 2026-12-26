"use client";

import { useState, type FormEvent } from "react";
import { Alert, Button, Card, Checkbox, DataBoundary, Dialog, DialogClose, DialogContent, Input, useToast } from "@/components/ui";
import { usePermission } from "@/hooks/use-permission";
import { ApiError, describeError } from "@/lib/api";
import { formatInstantDay } from "@/lib/format";
import { useCancelOffboarding, useOffboarding, useRequestOffboarding } from "./api";

const FORM_ID = "close-society-form";

const MESSAGES: Record<string, string> = {
  offboarding_name_mismatch: "Il nome non coincide con quello della società.",
  offboarding_already_requested: "La chiusura è già stata chiesta.",
  offboarding_not_requested: "Non c'è nessuna chiusura da annullare.",
};

function messageOf(error: unknown): string {
  return (error instanceof ApiError && error.code && MESSAGES[error.code]) || describeError(error);
}

function CloseDialog({ societyName, onClose }: { societyName: string; onClose: () => void }) {
  const { toast } = useToast();
  const request = useRequestOffboarding();
  const [name, setName] = useState("");
  const [exported, setExported] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const nameMatches = name.trim() === societyName;
    setNameError(nameMatches ? null : `Scrivi «${societyName}», come compare qui`);
    setExportError(exported ? null : "Scarica prima i dati da conservare");
    setFormError(null);
    if (!nameMatches || !exported) return;
    try {
      await request.mutateAsync({ confirmName: name.trim(), exportDownloaded: true });
      toast({ title: "Chiusura richiesta", description: "Puoi annullarla entro 30 giorni.", tone: "success" });
      onClose();
    } catch (error) {
      setFormError(messageOf(error));
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        title="Chiudere la società?"
        description="Fra 30 giorni i dati vengono cancellati per sempre. Fino ad allora tutto funziona e puoi ripensarci."
        footer={
          <>
            <DialogClose asChild>
              <Button variant="secondary">Annulla</Button>
            </DialogClose>
            <Button type="submit" form={FORM_ID} variant="danger" loading={request.isPending}>
              Chiudi la società
            </Button>
          </>
        }
      >
        <form id={FORM_ID} onSubmit={(event) => void submit(event)} noValidate className="flex flex-col gap-4">
          {formError ? <Alert tone="danger">{formError}</Alert> : null}
          <Checkbox
            label="Ho scaricato gli elenchi, il bilancio e le ricevute che voglio conservare."
            checked={exported}
            onChange={(event) => setExported(event.target.checked)}
            error={exportError}
          />
          <Input
            label="Nome della società"
            hint={`Per confermare scrivi «${societyName}».`}
            required
            autoComplete="off"
            value={name}
            onChange={(event) => setName(event.target.value)}
            error={nameError}
          />
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Closing the society: what is deleted, what the law keeps, and thirty days to change one's mind. Administrator only. */
export function CloseSocietySection({ societyName }: { societyName: string }) {
  const allowed = usePermission("society:offboard");
  const { toast } = useToast();
  const offboarding = useOffboarding(allowed);
  const cancel = useCancelOffboarding();
  const [asking, setAsking] = useState(false);
  if (!allowed) return null;
  const state = offboarding.data;

  return (
    <Card as="section" aria-labelledby="close-society-title" className="flex flex-col gap-4">
      <h2 id="close-society-title" className="text-lg font-semibold tracking-title text-fg">
        Chiudi la società
      </h2>
      <DataBoundary
        isLoading={offboarding.isLoading}
        error={offboarding.error}
        onRetry={() => void offboarding.refetch()}
        isEmpty={!state}
        loadingLabel="Caricamento dello stato della società"
        skeletonRows={1}
        empty={null}
      >
        {state?.requested ? (
          <>
            <Alert tone="danger" title="Chiusura richiesta">
              {state.dueAt ? `Il ${formatInstantDay(state.dueAt)} i dati della società vengono cancellati per sempre.` : "I dati della società verranno cancellati."}{" "}
              Fino ad allora tutto funziona normalmente.
            </Alert>
            <div>
              <Button
                variant="secondary"
                loading={cancel.isPending}
                onClick={() =>
                  cancel.mutate(undefined, {
                    onSuccess: () => toast({ title: "Chiusura annullata", tone: "success" }),
                    onError: (error) => toast({ title: "Non è stato possibile annullare", description: messageOf(error), tone: "danger" }),
                  })
                }
              >
                Annulla la chiusura
              </Button>
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-col gap-2 text-sm text-fg-muted">
              <p>
                <strong className="font-semibold text-fg">Cosa si cancella:</strong> tesserati, documenti, calendario, comunicazioni e tutto il resto. Gli
                account diventano anonimi.
              </p>
              <p>
                <strong className="font-semibold text-fg">Cosa resta per legge:</strong> ricevute, quote pagate e registro contabile per dieci anni, con il
                pagatore ridotto a nome, importo e data.
              </p>
              <p>Prima di chiudere scarica gli elenchi dei tesserati e il bilancio: dopo non si recuperano.</p>
            </div>
            <div>
              <Button variant="danger" onClick={() => setAsking(true)}>
                Chiudi la società
              </Button>
            </div>
          </>
        )}
      </DataBoundary>
      {asking ? <CloseDialog societyName={societyName} onClose={() => setAsking(false)} /> : null}
    </Card>
  );
}
