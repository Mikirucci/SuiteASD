"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Shirt } from "lucide-react";
import { useState } from "react";
import { Alert, Button, Checkbox, DataBoundary, Dialog, DialogClose, DialogContent, EmptyState, useToast } from "@/components/ui";
import { useAllTeams } from "@/features/squadre/api";
import { describeError, useApiMutation } from "@/lib/api";
import type { StaffMember } from "./types";

interface StaffTeamsDialogProps {
  member: StaffMember;
  onClose: () => void;
}

/**
 * The teams a coach or a member of the staff follows. They see tesserati, document status, convocations, attendance,
 * report cards and kits of the players of these teams only: who has no team sees nobody.
 */
export function StaffTeamsDialog({ member, onClose }: StaffTeamsDialogProps) {
  const teams = useAllTeams();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [chosen, setChosen] = useState<ReadonlySet<string>>(() => new Set(member.teams.map((team) => team.id)));
  const name = `${member.firstName} ${member.lastName}`;
  const save = useApiMutation(
    (teamIds: string[], client) => client.put<StaffMember>(`/staff/${member.id}/teams`, { teamIds }),
    { onSuccess: () => queryClient.invalidateQueries({ queryKey: ["staff"] }) },
  );

  const toggle = (teamId: string, on: boolean) =>
    setChosen((current) => {
      const next = new Set(current);
      if (on) next.add(teamId);
      else next.delete(teamId);
      return next;
    });

  const submit = () =>
    save.mutate([...chosen], {
      onSuccess: () => {
        toast({ title: "Squadre aggiornate", description: name, tone: "success" });
        onClose();
      },
    });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        title="Squadre seguite"
        description={`${name} vede tesserati, documenti, convocazioni, presenze, pagelle e divise solo di queste squadre.`}
        scrollable
        footer={
          <>
            <DialogClose asChild>
              <Button variant="secondary">Annulla</Button>
            </DialogClose>
            <Button onClick={submit} loading={save.isPending} disabled={teams.isLoading || Boolean(teams.error)}>
              Salva le squadre
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          {save.error ? (
            <Alert tone="danger" title="Squadre non salvate">
              {describeError(save.error)}
            </Alert>
          ) : null}
          <DataBoundary
            isLoading={teams.isLoading}
            error={teams.error}
            onRetry={() => void teams.refetch()}
            isEmpty={(teams.data ?? []).length === 0}
            loadingLabel="Caricamento delle squadre"
            empty={<EmptyState icon={Shirt} title="Nessuna squadra" description="Crea prima le squadre nella pagina Squadre." />}
          >
            <fieldset className="flex flex-col gap-1">
              <legend className="sr-only">Squadre</legend>
              {(teams.data ?? []).map((team) => (
                <Checkbox
                  key={team.id}
                  label={team.name}
                  checked={chosen.has(team.id)}
                  onChange={(event) => toggle(team.id, event.target.checked)}
                />
              ))}
            </fieldset>
          </DataBoundary>
          {chosen.size === 0 ? (
            <p className="text-sm text-fg-muted">Senza squadre non vede nessun tesserato.</p>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
