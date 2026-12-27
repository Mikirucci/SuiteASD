import { safeNextPath } from "./safe-next";

/** The page Google sends the person back to: registered in the Google console as redirect URI. */
export const GOOGLE_RETURN_PATH = "/accedi/google";

const AUTHORIZATION_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const ATTEMPT_KEY = "suiteasd.google-attempt";

const SIGN_UP_KEY = "suiteasd.google-signup";

/** What was already filled in a sign-up form, to find it again after Google. Never passwords. */
export type SignUpDraft = Record<string, string>;

/** What this tab remembers while the person is on Google. `draft` is present when the person is signing up. */
interface Attempt {
  state: string;
  nonce: string;
  next: string;
  draft?: SignUpDraft;
}

export type GoogleReturn =
  | { status: "token"; idToken: string; nonce: string; next: string; draft?: SignUpDraft }
  | { status: "cancelled"; next: string; draft?: SignUpDraft }
  | { status: "invalid" };

/** A sign-up form that is going on with a Google account instead of a password. */
export interface GoogleSignUp {
  idToken: string;
  nonce: string;
  /** Page and query of the form that asked. */
  path: string;
  email: string;
  firstName: string;
  lastName: string;
  draft: SignUpDraft;
}

/**
 * Prepares an attempt and returns the Google address to leave for. Only an ID token is asked for (OpenID Connect), so no
 * Google script runs on our pages and no client secret exists. `state` ties the answer to this tab, `nonce` ties the
 * token to this attempt. When signing up (`draft`), the name is asked too, to fill it in the form.
 */
export function startGoogleSignIn(clientId: string, next: string, draft?: SignUpDraft): string {
  const attempt: Attempt = { state: crypto.randomUUID(), nonce: crypto.randomUUID(), next: safeNextPath(next), draft };
  sessionStorage.setItem(ATTEMPT_KEY, JSON.stringify(attempt));
  const query = new URLSearchParams({
    client_id: clientId,
    redirect_uri: `${window.location.origin}${GOOGLE_RETURN_PATH}`,
    response_type: "id_token",
    scope: draft ? "openid email profile" : "openid email",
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
  const { next, draft } = attempt;
  if (params.get("error")) return { status: "cancelled", next, draft };
  const idToken = params.get("id_token");
  if (!idToken) return { status: "invalid" };
  return { status: "token", idToken, nonce: attempt.nonce, next, draft };
}

/** The claims of a token, only to fill the form: the server is the one that checks it. */
function claimsOf(idToken: string): Record<string, unknown> {
  try {
    const payload = (idToken.split(".")[1] ?? "").replace(/-/g, "+").replace(/_/g, "/");
    const bytes = Uint8Array.from(atob(payload), (char) => char.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes)) as Record<string, unknown>;
  } catch {
    return {};
  }
}

const text = (claim: unknown): string => (typeof claim === "string" ? claim : "");

/**
 * Keeps the Google answer for the form that asked for it. False when the server would refuse it anyway: it only takes
 * addresses Google manages (Gmail or Google Workspace).
 */
export function keepGoogleSignUp(idToken: string, nonce: string, path: string, draft: SignUpDraft): boolean {
  const claims = claimsOf(idToken);
  const email = text(claims.email).toLowerCase();
  if (!email || (!email.endsWith("@gmail.com") && !text(claims.hd))) return false;
  const signUp: GoogleSignUp = { idToken, nonce, path, email, firstName: text(claims.given_name), lastName: text(claims.family_name), draft };
  sessionStorage.setItem(SIGN_UP_KEY, JSON.stringify(signUp));
  return true;
}

const listeners = new Set<() => void>();
let cache: { raw: string; value: GoogleSignUp } | null = null;

export function subscribeGoogleSignUp(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The Google answer waiting for the form on this page, if any. The same object until it changes. */
export function readGoogleSignUp(): GoogleSignUp | null {
  const raw = sessionStorage.getItem(SIGN_UP_KEY);
  if (!raw) return null;
  if (cache?.raw !== raw) cache = { raw, value: JSON.parse(raw) as GoogleSignUp };
  return cache.value.path === `${window.location.pathname}${window.location.search}` ? cache.value : null;
}

/** Forgets the answer without redrawing the form: for when it has been used. */
export function forgetGoogleSignUp(): void {
  sessionStorage.removeItem(SIGN_UP_KEY);
}

/** Forgets the answer and brings the form back to email and password. */
export function discardGoogleSignUp(): void {
  forgetGoogleSignUp();
  listeners.forEach((listener) => listener());
}
