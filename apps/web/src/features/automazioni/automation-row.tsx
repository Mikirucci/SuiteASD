"use client";

import { useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Check, Clock, PauseCircle, Play, RefreshCw, ScrollText, SlidersHorizontal } from "lucide-react";
import { useState, type ReactNode } from "react";
import { AutoChip, Chip, DropdownMenuItem, RowLayout, RowMenu, Switch, useToast, type ChipTone } from "@/components/ui";
import { useApiMutation } from "@/lib/api";
import { configFieldsOf, summarizeConfig } from "./config";
import { describeAutomationError, describeResult, describeTrigger, formatDateTime, STATE_LABELS } from "./format";
import type { Automation, AutomationPatch, AutomationRun, AutomationState } from "./types";

const STATE_CHIPS: Record<AutomationState, { tone: ChipTone; icon: ReactNode }> = {
  COMPLETED: { tone: "neutral", icon: <Check strokeWidth={3} /> },
  WAITING: { tone: "neutral", icon: <Clock /> },
  RUNNING: { tone: "brand", icon: <RefreshCw /> },
  FAILED: { tone: "danger", icon: <AlertTriangle /> },
  DISABLED: { tone: "neutral", icon: <PauseCircle /> },
};

export interface AutomationRowProps {
  automation: Automation;
  canWrite: boolean;
  onConfigure: (automation: Automation) => void;
  onShowRuns: (automation: Automation) => void;
}

/** One activity of the checklist: state, what it does, its settings, and the controls the user is allowed to use. */
export function AutomationRow({ automation, canWrite, onConfigure, onShowRuns }: AutomationRowProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const stateChip = STATE_CHIPS[automation.state];
  const trigger = describeTrigger(automation);
  const settings = summarizeConfig(automation.key, automation.config);
  const configurable = configFieldsOf(automation.key).length > 0;

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["automations"] });
  // Set in the same event as the click so the switch never snaps back while the request is in flight.
  const [requestedEnabled, setRequestedEnabled] = useState<boolean | null>(null);

  const toggle = useApiMutation(
    (patch: AutomationPatch, client) => client.patch<Automation>(`/automations/${automation.key}`, patch),
    {
      onSuccess: (saved) => {
        void refresh().then(() => setRequestedEnabled(null));
        toast({ title: saved.enabled ? "Attività attivata" : "Attività disattivata", description: saved.name, tone: "success" });
      },
      onError: (error) => {
        setRequestedEnabled(null);
        toast({ title: "Non è stato possibile cambiare lo stato", description: describeAutomationError(error), tone: "danger" });
      },
    },
  );

  const runNow = useApiMutation((_: void, client) => client.post<AutomationRun>(`/automations/${automation.key}/run`), {
    onSuccess: (run) => {
      void refresh();
      void queryClient.invalidateQueries({ queryKey: ["automation-runs", automation.key] });
      if (run.status === "FAILED") {
        toast({ title: "Esecuzione non riuscita", description: "Controlla il registro per i dettagli.", tone: "danger" });
        return;
      }
      const counters = describeResult(run.result);
      toast({
        title: "Esecuzione completata",
        description: counters.length > 0 ? counters.join(" · ") : "Non c'era nulla da fare.",
        tone: "success",
      });
    },
    onError: (error) => toast({ title: "Esecuzione non avviata", description: describeAutomationError(error), tone: "danger" }),
  });

  const enabled = requestedEnabled ?? automation.enabled;
  const showSwitch = canWrite && automation.toggleable;

  const canRun = canWrite && automation.runnable && automation.enabled;
  const facts = [trigger, ...settings].filter((fact): fact is string => fact !== null);

  return (
    <RowLayout
      className="sm:items-start"
      trailing={
        showSwitch ? (
          <Switch
            label="Attiva"
            aria-label={`Attiva ${automation.name}`}
            checked={enabled}
            disabled={toggle.isPending}
            onChange={(event) => {
              setRequestedEnabled(event.target.checked);
              toggle.mutate({ enabled: event.target.checked });
            }}
          />
        ) : !automation.toggleable ? (
          <p className="inline-flex min-h-11 items-center text-sm text-fg-muted">Sempre attiva</p>
        ) : null
      }
      end={
        <RowMenu name={automation.name} loading={runNow.isPending}>
          {canRun ? (
            <DropdownMenuItem icon={<Play />} onSelect={() => runNow.mutate()}>
              Esegui ora
            </DropdownMenuItem>
          ) : null}
          {canWrite && configurable ? (
            <DropdownMenuItem icon={<SlidersHorizontal />} onSelect={() => onConfigure(automation)}>
              Impostazioni
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuItem icon={<ScrollText />} onSelect={() => onShowRuns(automation)}>
            Registro
          </DropdownMenuItem>
        </RowMenu>
      }
    >
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h3 className="text-sm font-semibold text-fg">{automation.name}</h3>
          {automation.enabled ? <AutoChip /> : null}
        </div>
        <p className="text-sm text-fg-muted">{automation.description}</p>
        <ul aria-label="Come funziona" className="flex flex-wrap gap-x-4 text-sm text-fg-muted">
          {facts.map((fact) => (
            <li key={fact}>{fact}</li>
          ))}
        </ul>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-fg-muted">
          <Chip tone={stateChip.tone} icon={stateChip.icon}>
            {STATE_LABELS[automation.state]}
          </Chip>
          {automation.lastRunAt ? (
            <span>
              Ultima esecuzione: <time dateTime={automation.lastRunAt}>{formatDateTime(automation.lastRunAt)}</time>
            </span>
          ) : null}
        </p>
      </div>
    </RowLayout>
  );
}
