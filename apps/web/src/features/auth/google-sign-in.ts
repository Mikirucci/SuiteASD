import { safeNextPath } from "./safe-next";

/** The page Google sends the person back to: registered in the Google console as redirect URI. */
export const GOOGLE_RETURN_PATH = "/accedi/google";

const AUTHORIZATION_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const ATTEMPT_KEY = "suiteasd.google-attempt";

/** What this tab remembers while the person is on Google. */
interface Attempt {
  state: string;
  nonce: string;
  next: string;
}

export type GoogleReturn =
  | { status: "token"; idToken: string; nonce: string; next: string }
  | { status: "cancelled" }
  | { status: "invalid" };

/**
 * Prepares an attempt and returns the Google address to leave for. Only an ID token is asked for (OpenID Connect), so no
 * Google script runs on our pages and no client secret exists. `state` ties the answer to this tab, `nonce` ties the
 * token to this attempt.
 */
export function startGoogleSignIn(clientId: string, next: string): string {
  const attempt: Attempt = { state: crypto.randomUUID(), nonce: crypto.randomUUID(), next: safeNextPath(next) };
  sessionStorage.setItem(ATTEMPT_KEY, JSON.stringify(attempt));
  const query = new URLSearchParams({
    client_id: clientId,
    redirect_uri: `${window.location.origin}${GOOGLE_RETURN_PATH}`,
    response_type: "id_token",
    scope: "openid email",
    state: attempt.state,
    nonce: attempt.nonce,
    prompt: "select_account",
  });
  return `${AUTHORIZATION_URL}?${query}`;
}

function takeAttempt(): Attempt | null {
  const stored = sessionStorage.getItem(ATTEMPT_KEY);
  sessionStorage.removeItem(ATTEMPT_KEY);
  return stored ? (JSON.parse(stored) as Attempt) : null;
}

/** Reads the answer Google left in the fragment of the address. An attempt is read once. */
export function readGoogleReturn(fragment: string): GoogleReturn {
  const params = new URLSearchParams(fragment.replace(/^#/, ""));
  const attempt = takeAttempt();
  if (!attempt || params.get("state") !== attempt.state) return { status: "invalid" };
  if (params.get("error")) return { status: "cancelled" };
  const idToken = params.get("id_token");
  if (!idToken) return { status: "invalid" };
  return { status: "token", idToken, nonce: attempt.nonce, next: attempt.next };
}
