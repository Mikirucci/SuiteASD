"use client";

import { ChevronRight, Paperclip, Pencil, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { DropdownMenuItem, RowLayout, RowMenu } from "@/components/ui";
import type { RowContent } from "./types";

export interface ResourceRowProps {
  content: RowContent;
  /** Name used in the accessible labels of the actions ("Modifica Palazzetto"). */
  name: string;
  /** Undefined hides the actions (no permission, or another module owns the row). */
  onEdit?: () => void;
  onDelete?: () => void;
  /** Opens the files attached to the row; undefined when the resource has no attachments or no permission. */
  onAttachments?: () => void;
  /** One more action of the resource, before edit and delete. */
  extra?: { label: string; icon: ReactNode; onSelect: () => void };
  /** Makes the whole row the way to open the record; the menu of actions is then not shown. */
  onOpen?: () => void;
}

function ResourceMenu({ name, onEdit, onDelete, onAttachments, extra }: Omit<ResourceRowProps, "content" | "onOpen">) {
  return (
    <RowMenu name={name}>
      {onAttachments ? (
        <DropdownMenuItem icon={<Paperclip />} aria-label={`Allegati di ${name}`} onSelect={onAttachments}>
          Allegati
        </DropdownMenuItem>
      ) : null}
      {extra ? (
        <DropdownMenuItem icon={extra.icon} aria-label={`${extra.label} di ${name}`} onSelect={extra.onSelect}>
          {extra.label}
        </DropdownMenuItem>
      ) : null}
      {onEdit ? (
        <DropdownMenuItem icon={<Pencil />} aria-label={`Modifica ${name}`} onSelect={onEdit}>
          Modifica
        </DropdownMenuItem>
      ) : null}
      {onDelete ? (
        <DropdownMenuItem icon={<Trash2 />} tone="danger" aria-label={`Elimina ${name}`} onSelect={onDelete}>
          Elimina
        </DropdownMenuItem>
      ) : null}
    </RowMenu>
  );
}

/**
 * One entry of a resource list: who or what it is with its detail lines, then its state and its figure, lined up from
 * row to row. The actions sit behind one quiet menu at the end, so a row is read before it is operated.
 */
export function ResourceRow({ content, name, onOpen, ...actions }: ResourceRowProps) {
  const lines = content.lines.filter((line): line is string => Boolean(line));
  const hasActions = Boolean(actions.onEdit || actions.onDelete || actions.onAttachments || actions.extra);
  return (
    <RowLayout
      className={onOpen ? "group transition-colors duration-150 focus-within:ring-2 focus-within:ring-inset focus-within:ring-primary hover:bg-surface-muted" : undefined}
      leading={content.leading}
      trailing={
        content.figure || content.status ? (
          <>
            {content.status}
            {content.figure ? <div className="text-sm font-semibold tabular-nums text-fg sm:min-w-28 sm:text-right">{content.figure}</div> : null}
          </>
        ) : null
      }
      end={
        onOpen ? (
          <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-fg-subtle transition-transform duration-150 group-hover:translate-x-0.5" />
        ) : hasActions ? (
          <ResourceMenu name={name} {...actions} />
        ) : null
      }
    >
      <p className="break-words text-sm font-semibold text-fg">
        {onOpen ? (
          // The button stretches over the whole row: one real control, no nested ones
          <button type="button" aria-haspopup="dialog" onClick={onOpen} className="text-left after:absolute after:inset-0 focus-visible:outline-none">
            {content.title}
          </button>
        ) : (
          content.title
        )}
      </p>
      {lines.map((line) => (
        <p key={line} className="break-words text-sm text-fg-muted">
          {line}
        </p>
      ))}
    </RowLayout>
  );
}
