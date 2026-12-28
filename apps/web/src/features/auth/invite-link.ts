/** The pages a society's link opens: an enrolment (athletes and parents) or an invitation (collaborators). */
const LINK_PATH = /^\/(iscrizione\/[A-Za-z0-9_-]+|invito\/[A-Za-z0-9._~%-]+|invito\?token=[A-Za-z0-9._~%-]+)$/;

/**
 * The page of this site that a pasted link opens, or null when the text is not one of ours. Only the path is kept, so a
 * pasted address can never send the person to another site.
 */
export function inviteLinkPath(pasted: string): string | null {
  const text = pasted.trim();
  if (!text) return null;
  try {
    const url = new URL(text.includes("://") || text.startsWith("/") ? text : `https://${text}`, "https://suiteasd.invalid");
    const path = `${url.pathname.replace(/\/$/, "")}${url.pathname.startsWith("/invito") ? url.search : ""}`;
    return LINK_PATH.test(path) ? path : null;
  } catch {
    return null;
  }
}
