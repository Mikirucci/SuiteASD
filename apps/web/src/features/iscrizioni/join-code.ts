/** A code of an enrolment link, as the society generates it. */
const CODE = /^[A-Za-z0-9_-]{10,100}$/;
const LINK_PATH = /^\/iscrizione\/([A-Za-z0-9_-]+)\/?$/;

/** The code in what the person pasted: the code itself or the whole link of the society. Null when it is neither. */
export function joinCode(pasted: string): string | null {
  const text = pasted.trim();
  if (CODE.test(text)) return text;
  try {
    const url = new URL(text.includes("://") || text.startsWith("/") ? text : `https://${text}`, "https://suiteasd.invalid");
    return LINK_PATH.exec(url.pathname)?.[1] ?? null;
  } catch {
    return null;
  }
}
