"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Clock, FileText, Pencil, Pin, PinOff, Trash2 } from "lucide-react";
import { useId, useState } from "react";
import { Button, Chip, DropdownMenuItem, RowMenu, useToast } from "@/components/ui";
import { formatMatchDate } from "@/features/classifiche/format";
import { describeError, useApiMutation } from "@/lib/api";
import { cn } from "@/lib/cn";
import type { Announcement } from "./types";

/** Bodies longer than this are clamped to three lines with a "Leggi tutto" toggle. */
const LONG_BODY_CHARS = 200;

export interface AnnouncementItemProps {
  announcement: Announcement;
  canWrite: boolean;
  onEdit: (announcement: Announcement) => void;
  onDelete: (announcement: Announcement) => void;
}

function whenLine(announcement: Announcement): string {
  const author = announcement.authorName ? `${announcement.authorName}, ` : "";
  if (announcement.status === "PUBLISHED" && announcement.publishedAt) return `${author}${formatMatchDate(announcement.publishedAt)}`;
  return `${author}creata ${formatMatchDate(announcement.createdAt)}`;
}

export function AnnouncementItem({ announcement, canWrite, onEdit, onDelete }: AnnouncementItemProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const titleId = useId();
  const bodyId = useId();
  const [expanded, setExpanded] = useState(false);
  const isLong = announcement.body.length > LONG_BODY_CHARS || announcement.body.split("\n").length > 3;

  const togglePin = useApiMutation(
    (isPinned: boolean, client) => client.patch<Announcement>(`/announcements/${announcement.id}`, { isPinned }),
    {
      onSuccess: async (_saved, isPinned) => {
        await queryClient.invalidateQueries({ queryKey: ["announcements"] });
        toast({ title: isPinned ? "Fissata in alto" : "Tolta dall'alto", description: announcement.title, tone: "success" });
      },
      onError: (error) => toast({ title: "Non è stato possibile aggiornarla", description: describeError(error), tone: "danger" }),
    },
  );

  const hasChips = announcement.isPinned || announcement.status !== "PUBLISHED";
  const statusChips = hasChips ? (
    <>
      {announcement.isPinned ? (
        <Chip tone="brand" icon={<Pin />}>
          In evidenza
        </Chip>
      ) : null}
      {announcement.status === "DRAFT" ? <Chip icon={<FileText />}>Bozza</Chip> : null}
      {announcement.status === "SCHEDULED" && announcement.publishedAt ? (
        <Chip tone="warning" icon={<Clock />}>
          Programmata per {formatMatchDate(announcement.publishedAt)}
        </Chip>
      ) : null}
    </>
  ) : null;

  return (
    <article aria-labelledby={titleId} className="flex flex-col gap-3 px-4 py-4 sm:px-5 sm:py-5">
      <div className="flex items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          {statusChips ? <div className="mb-1 flex flex-wrap items-center gap-2">{statusChips}</div> : null}
          <h3 id={titleId} className="break-words text-base font-semibold tracking-title text-fg">
            {announcement.title}
          </h3>
          <p className="break-words text-sm text-fg-muted">
            {announcement.teamName ?? "Tutta la società"} · {whenLine(announcement)}
          </p>
        </div>
        {canWrite ? (
          <RowMenu name={announcement.title} loading={togglePin.isPending}>
            <DropdownMenuItem icon={<Pencil />} aria-label={`Modifica ${announcement.title}`} onSelect={() => onEdit(announcement)}>
              Modifica
            </DropdownMenuItem>
            <DropdownMenuItem icon={announcement.isPinned ? <PinOff /> : <Pin />} onSelect={() => togglePin.mutate(!announcement.isPinned)}>
              {announcement.isPinned ? "Togli dall'alto" : "Fissa in alto"}
            </DropdownMenuItem>
            <DropdownMenuItem icon={<Trash2 />} tone="danger" aria-label={`Elimina ${announcement.title}`} onSelect={() => onDelete(announcement)}>
              Elimina
            </DropdownMenuItem>
          </RowMenu>
        ) : null}
      </div>

      <p id={bodyId} className={cn("whitespace-pre-line break-words text-sm text-fg", isLong && !expanded && "line-clamp-3")}>
        {announcement.body}
      </p>
      {isLong ? (
        <Button
          variant="ghost"
          size="sm"
          className="-ml-3 self-start"
          aria-expanded={expanded}
          aria-controls={bodyId}
          onClick={() => setExpanded((current) => !current)}
        >
          {expanded ? "Mostra meno" : "Leggi tutto"}
        </Button>
      ) : null}
    </article>
  );
}
