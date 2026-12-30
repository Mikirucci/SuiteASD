"use client";

import { Ban, Eraser, History, RotateCcw, ShieldCheck, Trash2, UserRoundCheck } from "lucide-react";
import { useState } from "react";
import { Avatar, Chip, ConfirmDialog, DataList, DropdownMenuItem, EmptyState, LoadMore, RowLayout, RowMenu, useToast } from "@/components/ui";
import { useAuth } from "@/features/auth/auth-provider";
import { describeRoles } from "@/features/shell/role-labels";
import { usePermission } from "@/hooks/use-permission";
import { describeError } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { useAccounts, useDeactivateAccount, useEraseAccount, useReactivateAccount, useRemoveAccount, type Account } from "./api";
import { AuditDialog } from "./audit-dialog";
import { RolesDialog } from "./roles-dialog";

type Pending = { action: "deactivate" | "reactivate" | "remove" | "erase"; account: Account };

const CONFIRMATIONS: Record<Pending["action"], { title: string; confirmLabel: string; tone: "danger" | "primary"; describe: (name: string) => string }> = {
  deactivate: {
    title: "Disattivare l'account?",
    confirmLabel: "Disattiva",
    tone: "danger",
    describe: (name) => `${name} non potrà più accedere a questa società e uscirà subito da tutti i dispositivi. Tesserato, pagamenti e storico restano. Puoi riattivarlo quando vuoi.`,
  },
  reactivate: {
    title: "Riattivare l'account?",
    confirmLabel: "Riattiva",
    tone: "primary",
    describe: (name) => `${name} potrà accedere di nuovo a questa società con i ruoli che aveva.`,
  },
  remove: {
    title: "Togliere la persona dalla società?",
    confirmLabel: "Rimuovi",
    tone: "danger",
    describe: (name) => `${name} perde l'accesso e non compare più in questo elenco. Il tesserato, i pagamenti e lo storico restano: non si cancella nulla di personale.`,
  },
  erase: {
    title: "Cancellare i dati dell'account?",
    confirmLabel: "Cancella per sempre",
    tone: "danger",
    describe: (name) => `Nome, email e telefono dell'account di ${name} vengono cancellati e al loro posto compare «Persona rimossa». Non potrà più accedere e non si può tornare indietro. La scheda del tesserato si elimina a parte, dalla pagina Tesserati.`,
  },
};

const DONE: Record<Pending["action"], string> = {
  deactivate: "Account disattivato",
  reactivate: "Account riattivato",
  remove: "Persona tolta dalla società",
  erase: "Dati dell'account cancellati",
};

function AccountRow({
  account,
  isSelf,
  canWrite,
  canErase,
  canAudit,
  onRoles,
  onAudit,
  onAsk,
}: {
  account: Account;
  isSelf: boolean;
  canWrite: boolean;
  canErase: boolean;
  canAudit: boolean;
  onRoles: (account: Account) => void;
  onAudit: (account: Account) => void;
  onAsk: (pending: Pending) => void;
}) {
  const name = `${account.firstName} ${account.lastName}`;
  return (
    <RowLayout
      leading={<Avatar name={name} decorative />}
      trailing={
        !account.isActive || account.emailVerified === false ? (
          <>
            {!account.isActive ? <Chip tone="danger">Disattivato</Chip> : null}
            {account.emailVerified === false ? <Chip tone="warning">Email non verificata</Chip> : null}
          </>
        ) : null
      }
      end={
        canWrite || canAudit ? (
          <RowMenu name={name}>
            {canWrite ? (
              <DropdownMenuItem icon={<ShieldCheck />} aria-label={`Cambia i ruoli di ${name}`} onSelect={() => onRoles(account)}>
                Ruoli
              </DropdownMenuItem>
            ) : null}
            {canAudit ? (
              <DropdownMenuItem icon={<History />} aria-label={`Storia delle modifiche di ${name}`} onSelect={() => onAudit(account)}>
                Storia
              </DropdownMenuItem>
            ) : null}
            {canWrite && !isSelf && account.isActive ? (
              <DropdownMenuItem icon={<Ban />} aria-label={`Disattiva l'account di ${name}`} onSelect={() => onAsk({ action: "deactivate", account })}>
                Disattiva
              </DropdownMenuItem>
            ) : null}
            {canWrite && !account.isActive ? (
              <DropdownMenuItem icon={<RotateCcw />} aria-label={`Riattiva l'account di ${name}`} onSelect={() => onAsk({ action: "reactivate", account })}>
                Riattiva
              </DropdownMenuItem>
            ) : null}
            {canWrite && !isSelf ? (
              <DropdownMenuItem icon={<Trash2 />} tone="danger" aria-label={`Rimuovi ${name} dalla società`} onSelect={() => onAsk({ action: "remove", account })}>
                Rimuovi
              </DropdownMenuItem>
            ) : null}
            {canErase && !isSelf ? (
              <DropdownMenuItem icon={<Eraser />} tone="danger" aria-label={`Cancella i dati dell'account di ${name}`} onSelect={() => onAsk({ action: "erase", account })}>
                Cancella i dati
              </DropdownMenuItem>
            ) : null}
          </RowMenu>
        ) : null
      }
    >
      <p className="break-words text-sm font-semibold text-fg">
        {name}
        {isSelf ? <span className="ml-2 font-normal text-fg-muted">(sei tu)</span> : null}
      </p>
      <p className="break-all text-sm text-fg-muted">{account.email}</p>
      <p className="text-sm text-fg-muted">
        {describeRoles(account.roles)} · {account.lastLoginAt ? `Ultimo accesso il ${formatDateTime(account.lastLoginAt)}` : "Non ha ancora fatto accesso"}
      </p>
    </RowLayout>
  );
}

/**
 * The people who can sign in to the society, with their roles. Whoever reads the list sees it; changing roles,
 * disabling and removing an account is for the administrator, who also reads the history of every change.
 */
export function PeopleSection() {
  const { me } = useAuth();
  const { toast } = useToast();
  const canRead = usePermission("users:read");
  const canWrite = usePermission("users:write");
  const canErase = usePermission("users:erase");
  const canAudit = usePermission("users:auditRead");
  const list = useAccounts(canRead);
  const deactivate = useDeactivateAccount();
  const reactivate = useReactivateAccount();
  const remove = useRemoveAccount();
  const erase = useEraseAccount();
  const [rolesOf, setRolesOf] = useState<Account | null>(null);
  const [auditOf, setAuditOf] = useState<Account | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  if (!canRead) return null;

  function ask(next: Pending) {
    setActionError(null);
    setPending(next);
  }

  async function confirm() {
    if (!pending) return;
    const { action, account } = pending;
    try {
      if (action === "deactivate") await deactivate.mutateAsync(account.id);
      if (action === "reactivate") await reactivate.mutateAsync(account.id);
      if (action === "remove") await remove.mutateAsync(account.id);
      if (action === "erase") await erase.mutateAsync(account.id);
      toast({
        title: DONE[action],
        // The name of who was erased is not shown again
        description: action === "erase" ? undefined : `${account.firstName} ${account.lastName}`,
        tone: "success",
      });
      setPending(null);
    } catch (error) {
      setActionError(describeError(error));
    }
  }

  const copy = pending ? CONFIRMATIONS[pending.action] : null;

  return (
    <section aria-labelledby="people-title" className="flex flex-col gap-4">
      <h2 id="people-title" className="text-lg font-semibold tracking-title text-fg">
        Persone con accesso
      </h2>
      <DataList
        label="Persone con accesso"
        items={list.items}
        getKey={(account) => account.id}
        isLoading={list.isLoading}
        error={list.error}
        onRetry={list.refetch}
        loadingLabel="Caricamento delle persone"
        skeletonRows={3}
        empty={<EmptyState icon={UserRoundCheck} title="Nessuna persona" description="Quando qualcuno accetta un invito compare qui." />}
        renderItem={(account) => (
          <AccountRow
            account={account}
            isSelf={account.email.toLowerCase() === me?.user.email.toLowerCase()}
            canWrite={canWrite}
            canErase={canErase}
            canAudit={canAudit}
            onRoles={setRolesOf}
            onAudit={setAuditOf}
            onAsk={ask}
          />
        )}
      />
      <LoadMore list={list} noun="Persone" moreLabel="Carica altre persone" />

      {rolesOf ? <RolesDialog key={rolesOf.id} account={rolesOf} onClose={() => setRolesOf(null)} /> : null}
      {auditOf ? <AuditDialog key={auditOf.id} account={auditOf} onClose={() => setAuditOf(null)} /> : null}
      {pending && copy ? (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && setPending(null)}
          title={copy.title}
          description={copy.describe(`${pending.account.firstName} ${pending.account.lastName}`)}
          confirmLabel={copy.confirmLabel}
          tone={copy.tone}
          loading={deactivate.isPending || reactivate.isPending || remove.isPending || erase.isPending}
          error={actionError}
          onConfirm={() => void confirm()}
        />
      ) : null}
    </section>
  );
}
