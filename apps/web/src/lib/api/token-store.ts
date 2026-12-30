const SESSION_MARK_KEY = "suiteasd.session";
const CHANNEL_NAME = "suiteasd.session";

/** What happened to the session in ANOTHER tab of the same browser. */
export type SessionChange = "signed-in" | "signed-out";

/** How an access token came to be: a person signing in, or a silent renewal. */
export type TokenOrigin = "login" | "refresh";

/**
 * Holds what the page knows about the session.
 * - access token: memory only (short lived, never persisted, so it is not readable by other scripts)
 * - refresh token: not here. The backend keeps it in an HttpOnly cookie that no script can read.
 * - session mark: localStorage. A random value, no secret, that says "somebody is signed in" and changes at every
 *   sign-in and renewal, so that the tabs of the browser notice what the others did.
 *
 * The backend rotates the refresh token on every renewal and revokes the whole session if an old one comes back, so
 * the tabs take turns: a renewal done by one of them is announced to the others (storage event + BroadcastChannel
 * carrying the new access token).
 */
export interface TokenStore {
  getAccessToken(): string | null;
  /** Null when nobody is signed in. Always the value in storage; memory is only a fallback when storage is blocked. */
  getSessionMark(): string | null;
  setSession(accessToken: string, origin?: TokenOrigin): void;
  clear(): void;
  /** Listens to sign-in and sign-out done in other tabs. Returns an unsubscribe function. */
  subscribe(listener: (change: SessionChange) => void): () => void;
  /**
   * Resolves as soon as another tab shares an access token, or after `timeoutMs`. Used right after a renewal lock is
   * granted, when the tab that renewed may not have delivered its access token yet.
   */
  waitForSharedAccessToken(timeoutMs: number): Promise<void>;
}

/** The part of BroadcastChannel the store uses; tests replace it with an in-memory bus. */
export interface ChannelLike {
  postMessage(message: unknown): void;
  addEventListener(type: "message", listener: (event: { data: unknown }) => void): void;
  close(): void;
}

export interface TokenStoreOptions {
  /** Opens the channel to the other tabs; null when the browser has none. Default: BroadcastChannel. */
  openChannel?: () => ChannelLike | null;
}

type Message = { type: "session"; accessToken: string; mark: string; origin: TokenOrigin } | { type: "cleared" };

function readStorage(): string | null {
  try {
    return window.localStorage.getItem(SESSION_MARK_KEY);
  } catch {
    return null;
  }
}

function writeStorage(value: string | null): void {
  try {
    if (value === null) window.localStorage.removeItem(SESSION_MARK_KEY);
    else window.localStorage.setItem(SESSION_MARK_KEY, value);
  } catch {
    // Storage can be unavailable (private mode, blocked cookies): the session then lasts until reload.
  }
}

/** Only has to differ from the previous one. Not randomUUID, which a plain http address does not offer. */
function newMark(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

function defaultOpenChannel(): ChannelLike | null {
  return typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel(CHANNEL_NAME);
}

function isMessage(data: unknown): data is Message {
  if (typeof data !== "object" || data === null || !("type" in data)) return false;
  if (data.type === "cleared") return true;
  return (
    data.type === "session" &&
    "accessToken" in data &&
    typeof data.accessToken === "string" &&
    "mark" in data &&
    typeof data.mark === "string"
  );
}

export function createTokenStore(options: TokenStoreOptions = {}): TokenStore {
  let accessToken: string | null = null;
  /** The mark the access token came with: tells whether storage moved on without us. */
  let accessPairedWith: string | null = null;
  /** Memory fallback for when storage is blocked. */
  let memoryMark: string | null = null;
  const listeners = new Set<(change: SessionChange) => void>();
  const sharedWaiters = new Set<() => void>();
  const channel = typeof window === "undefined" ? null : (options.openChannel ?? defaultOpenChannel)();

  const notify = (change: SessionChange) => listeners.forEach((listener) => listener(change));

  function currentMark(): string | null {
    return readStorage() ?? memoryMark;
  }

  function applySignedOut(): void {
    const hadSession = currentMark() !== null || accessToken !== null;
    accessToken = null;
    accessPairedWith = null;
    memoryMark = null;
    if (hadSession) notify("signed-out");
  }

  function applySession(message: Extract<Message, { type: "session" }>): void {
    const hadSession = accessToken !== null || memoryMark !== null;
    accessToken = message.accessToken;
    accessPairedWith = message.mark;
    memoryMark = message.mark;
    sharedWaiters.forEach((resolve) => resolve());
    if (message.origin === "login" || !hadSession) notify("signed-in");
  }

  if (channel) {
    channel.addEventListener("message", (event) => {
      if (!isMessage(event.data)) return;
      if (event.data.type === "cleared") applySignedOut();
      else applySession(event.data);
    });
  }

  // Fallback for browsers without BroadcastChannel, and the way a logout is noticed even if the message got lost.
  if (typeof window !== "undefined") {
    window.addEventListener("storage", (event) => {
      if (event.key !== SESSION_MARK_KEY) return;
      if (event.newValue === null) {
        applySignedOut();
        return;
      }
      memoryMark = event.newValue;
      // The access token we hold is older than the session in storage. If the channel does not deliver the new one, the
      // next request renews with the cookie, which the browser shares and keeps current.
      if (accessPairedWith !== event.newValue) {
        const wasSignedOut = accessToken === null && accessPairedWith === null && event.oldValue === null;
        accessToken = null;
        accessPairedWith = null;
        if (wasSignedOut) notify("signed-in");
      }
    });
  }

  return {
    getAccessToken: () => accessToken,
    getSessionMark: currentMark,
    setSession: (token, origin = "login") => {
      const mark = newMark();
      accessToken = token;
      accessPairedWith = mark;
      memoryMark = mark;
      writeStorage(mark);
      channel?.postMessage({ type: "session", accessToken: token, mark, origin } satisfies Message);
    },
    clear: () => {
      accessToken = null;
      accessPairedWith = null;
      memoryMark = null;
      writeStorage(null);
      channel?.postMessage({ type: "cleared" } satisfies Message);
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    waitForSharedAccessToken: (timeoutMs) =>
      new Promise<void>((resolve) => {
        const done = () => {
          clearTimeout(timer);
          sharedWaiters.delete(done);
          resolve();
        };
        const timer = setTimeout(done, timeoutMs);
        sharedWaiters.add(done);
      }),
  };
}
