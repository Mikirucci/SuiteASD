"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Card, Switch, useToast } from "@/components/ui";
import type { DocumentType } from "@/features/tesserati/types";
import { usePermission } from "@/hooks/use-permission";
import { describeError, useApiMutation } from "@/lib/api";

function useSetKeepsFiles(typeId: string) {
  const queryClient = useQueryClient();
  return useApiMutation(
    (keepsFiles: boolean, client) => client.patch<DocumentType>(`/document-types/${typeId}`, { keepsFiles }),
    {
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: ["document-types"] });
        void queryClient.invalidateQueries({ queryKey: ["members"] });
        void queryClient.invalidateQueries({ queryKey: ["expirations"] });
      },
    },
  );
}

/**
 * Whether the society keeps a copy of the files of this type (GDPR decision D4). Off, the type, the issue date and the
 * expiry are enough: nobody uploads a file, and the office records the dates of what it is shown.
 */
export function KeepsFilesSetting({ type }: { type: DocumentType }) {
  const canChange = usePermission("documents:write");
  const setKeepsFiles = useSetKeepsFiles(type.id);
  const { toast } = useToast();
  if (!canChange) return null;
  return (
    <Card as="section" aria-label="Copia del file" className="flex flex-col gap-2">
      <Switch
        label="Conserva una copia del file"
        hint={
          type.keepsFiles
            ? "Segreteria, atleti e genitori caricano il file. Per i certificati medici il file si cancella da solo un anno dopo la scadenza."
            : "Nessuno carica il file: bastano le date, che registra la segreteria dopo aver visto il documento. I file già caricati restano fino alla loro cancellazione."
        }
        checked={type.keepsFiles}
        disabled={setKeepsFiles.isPending}
        onChange={(event) =>
          setKeepsFiles.mutate(event.target.checked, {
            onSuccess: (updated) =>
              toast({
                title: updated.keepsFiles ? "Il file si conserva" : "Bastano le date",
                description: updated.name,
                tone: "success",
              }),
            onError: (error) => toast({ title: "Modifica non riuscita", description: describeError(error), tone: "danger" }),
          })
        }
      />
    </Card>
  );
}
