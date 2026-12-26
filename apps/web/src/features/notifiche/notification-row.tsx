import { Check } from "lucide-react";
import { IconButton } from "@/components/ui";
import { cn } from "@/lib/cn";
import { TYPE_INFO } from "./catalog";
import { formatWhen } from "./format";
import type { AppNotification } from "./types";

export interface NotificationRowProps {
  notification: AppNotification;
  /** Called when the reader marks this unread notification as read. */
  onMarkRead: (notification: AppNotification) => void;
  /** The request that marks this notification as read is running. */
  busy?: boolean;
  now?: Date;
}

/** One notification of the center: type icon, text, time and (while unread) the action to mark it read. */
export function NotificationRow({ notification, onMarkRead, busy, now }: NotificationRowProps) {
  const info = TYPE_INFO[notification.type];
  const unread = notification.readAt === null;
  return (
    <div className="flex items-start gap-3 p-4">
      <info.icon aria-hidden="true" className={cn("mt-0.5 size-5 shrink-0", unread ? "text-primary-fg" : "text-fg-subtle")} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className={cn("text-base text-fg", unread ? "font-semibold" : "font-medium")}>
          {notification.title}
          {unread ? (
            <>
              <span aria-hidden="true" className="ml-2 inline-block size-2 rounded-full bg-primary align-middle" /> <span className="sr-only">Non letta</span>
            </>
          ) : null}
        </p>
        <p className="break-words text-sm text-fg-muted">{notification.body}</p>
        <p className="text-xs text-fg-muted">
          <time dateTime={notification.createdAt}>{formatWhen(notification.createdAt, now)}</time> · {info.label}
        </p>
      </div>
      {unread ? (
        <IconButton
          aria-label={`Segna come letta: ${notification.title}`}
          title="Segna come letta"
          icon={<Check />}
          variant="ghost"
          loading={busy}
          onClick={() => onMarkRead(notification)}
        />
      ) : null}
    </div>
  );
}
