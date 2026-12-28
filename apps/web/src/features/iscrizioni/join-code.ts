/** A code of an enrolment link or of an invitation, as the society generates it. */
const CODE = /^[A-Za-z0-9_-]{10,100}$/;
const JOIN_PATH = /^\/iscrizione\/([A-Za-z0-9_-]+)\/?$/;
const INVITE_PATH = /^\/invito\/([A-Za-z0-9_-]+)\/?$/;

export type CodeSource = "join" | "invite";

export interface PastedCode {
  /** Which kind of link was pasted; null for a bare code, which can be either. */
  source: CodeSource | null;
  code: string;
}

/** Reads what the person pasted: a bare code or a whole link of the society. Null when it is neither. */
export function parseCode(pasted: string): PastedCode | null {
  const text = pasted.trim();
  if (CODE.test(text)) return { source: null, code: text };
  try {
    const url = new URL(text.includes("://") || text.startsWith("/") ? text : `https://${text}`, "https://suiteasd.invalid");
    const join = JOIN_PATH.exec(url.pathname)?.[1];
    if (join) return { source: "join", code: join };
    // The link in the invitation email carries the token in the query, the copied one in the path
    const invite = INVITE_PATH.exec(url.pathname)?.[1] ?? (url.pathname === "/invito" ? url.searchParams.get("token") : null);
    return invite ? { source: "invite", code: invite } : null;
  } catch {
    return null;
  }
}
