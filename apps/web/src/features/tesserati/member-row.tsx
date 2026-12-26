import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { OpenRow } from "@/components/ui/row-list";
import { fullNameOf, teamLabel } from "./document-format";
import { DocumentSummary } from "./document-summary";
import type { MemberListItem } from "./types";

/** One member, in the order of what matters: who they are, which team, then whether their documents are fine. */
export function MemberRow({ member }: { member: MemberListItem }) {
  const name = fullNameOf(member);
  return (
    <OpenRow
      href={`/tesserati/${member.id}`}
      title={name}
      leading={<Avatar name={name} decorative />}
      badge={member.status === "INACTIVE" ? <Badge variant="neutral">Non attivo</Badge> : null}
      lines={[member.teams.length === 0 ? "Senza squadra" : member.teams.map(teamLabel).join(", ")]}
      trailing={<DocumentSummary indicators={member.documents} />}
    />
  );
}
