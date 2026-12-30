import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApiClient } from "./client";
import { ApiError } from "./errors";
import type { RefreshLock } from "./refresh-lock";
import { createTokenStore, type ChannelLike, type SessionChange } from "./token-store";

const BASE = "http://api.test/api/v1";
const KEY = "suiteasd.session";

/** In-memory stand-in for BroadcastChannel: a message reaches every channel but the sender's, asynchronously. */
function createBus() {
  const channels = new Set<{ deliver(data: unknown): void }>();
  return {
    open(): ChannelLike {
      const listeners: Array<(event: { data: unknown }) => void> = [];
      const self = { deliver: (data: unknown) => listeners.forEach((listener) => listener({ data })) };
      channels.add(self);
      return {
        postMessage: (message) => {
          for (const other of channels) if (other !== self) queueMicrotask(() => other.deliver(message));
        },
        addEventListener: (_type, listener) => listeners.push(listener),
        close: () => channels.delete(self),
      };
    },
  };
}

/** One lock shared by the "tabs", like navigator.locks is shared by the tabs of a browser. */
function createLock(): RefreshLock {
  let tail: Promise<unknown> = Promise.resolve();
  return (task) => {
    const run = tail.then(task, task);
    tail = run.catch(() => undefined);
    return run;
  };
}

function json(status: number, body?: unknown): Response {
  return new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: { "content-type": status >= 400 ? "application/problem+json" : "application/json" },
  });
}

const session = (n: number) => ({ accessToken: `access-${n}`, tokenType: "Bearer", expiresIn: 900 });

/**
 * A fake backend with the refresh cookie the browser shares between its tabs: the page never sees it, so what matters
 * is how many renewals arrive. `signedOut` makes it refuse them.
 */
function createBackend({ signedOut = false } = {}) {
  let generation = 1;
  let renewals = 0;
  const fetchImpl = vi.fn<typeof fetch>(async (input, init) => {
    if (String(input).endsWith("/auth/refresh")) {
      renewals += 1;
      if (signedOut) return json(401, { status: 401, title: "Unauthorized" });
      generation += 1;
      return json(200, session(generation));
    }
    const bearer = (init?.headers as Record<string, string>).Authorization;
    return bearer === `Bearer access-${generation}`
      ? json(200, { ok: true })
      : json(401, { status: 401, title: "Unauthorized" });
  });
  return { fetchImpl, renewals: () => renewals };
}

function openTab(bus: ReturnType<typeof createBus>, lock: RefreshLock, backend: ReturnType<typeof createBackend>) {
  const tokens = createTokenStore({ openChannel: () => bus.open() });
  const client = createApiClient({ baseUrl: BASE, tokens, fetchImpl: backend.fetchImpl, lock });
  return { tokens, client };
}

describe("two tabs of the same browser", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("renews once when both tabs find the access token expired", async () => {
    const bus = createBus();
    const lock = createLock();
    const backend = createBackend();
    const a = openTab(bus, lock, backend);
    const b = openTab(bus, lock, backend);
    // Both tabs signed in earlier and the backend has moved on: their access token is expired
    a.tokens.setSession("access-0");
    b.tokens.setSession("access-0");

    const [fromA, fromB] = await Promise.all([a.client.get("/me"), b.client.get("/me")]);

    expect(fromA).toEqual({ ok: true });
    expect(fromB).toEqual({ ok: true });
    expect(backend.renewals()).toBe(1);
    expect(a.tokens.getAccessToken()).toBe("access-2");
    expect(b.tokens.getAccessToken()).toBe("access-2");
  });

  it("does not call the backend again when the other tab renewed first and shared its access token", async () => {
    const bus = createBus();
    const lock = createLock();
    const backend = createBackend();
    const a = openTab(bus, lock, backend);
    const b = openTab(bus, lock, backend);
    a.tokens.setSession("access-0");
    b.tokens.setSession("access-0");

    await a.client.get("/me");
    await b.client.get("/me");

    expect(backend.renewals()).toBe(1);
  });

  it("renews again, in turn, when no access token ever arrives (no channel)", async () => {
    const lock = createLock();
    const backend = createBackend();
    const open = () => {
      const tokens = createTokenStore({ openChannel: () => null });
      return { tokens, client: createApiClient({ baseUrl: BASE, tokens, fetchImpl: backend.fetchImpl, lock }) };
    };
    const a = open();
    const b = open();
    a.tokens.setSession("access-0");
    b.tokens.setSession("access-0");

    await a.client.get("/me");
    // Tab B still holds the expired access token
    await expect(b.client.get("/me")).resolves.toEqual({ ok: true });

    // Two renewals, one after the other and each with the current cookie
    expect(backend.renewals()).toBe(2);
  });

  it("works without the Web Locks API", async () => {
    const backend = createBackend();
    const tokens = createTokenStore({ openChannel: () => null });
    const client = createApiClient({ baseUrl: BASE, tokens, fetchImpl: backend.fetchImpl });
    tokens.setSession("access-0");
    expect(navigator.locks).toBeUndefined();
    await expect(client.get("/me")).resolves.toEqual({ ok: true });
  });

  it("keeps the session when a renewal is rejected because another tab had just rotated the cookie", async () => {
    const lock: RefreshLock = (task) => task(); // tabs that do not coordinate: the worst case
    let renewals = 0;
    const fetchImpl = vi.fn<typeof fetch>(async (input) => {
      if (String(input).endsWith("/auth/refresh")) {
        renewals += 1;
        if (renewals > 1) return json(200, session(2));
        // Another tab rotated it while this request was in flight
        window.localStorage.setItem(KEY, "another-tab");
        return json(401, { status: 401, title: "Unauthorized" });
      }
      return json(200, { ok: true });
    });
    const tokens = createTokenStore({ openChannel: () => null });
    const client = createApiClient({ baseUrl: BASE, tokens, fetchImpl, lock });
    window.localStorage.setItem(KEY, "before");
    const expired = vi.fn();
    client.onSessionExpired(expired);

    await expect(client.get("/me")).resolves.toEqual({ ok: true });
    expect(renewals).toBe(2);
    expect(expired).not.toHaveBeenCalled();
  });

  it("still logs out when the rejection is genuine", async () => {
    const backend = createBackend({ signedOut: true });
    const tokens = createTokenStore({ openChannel: () => null });
    const client = createApiClient({ baseUrl: BASE, tokens, fetchImpl: backend.fetchImpl, lock: createLock() });
    tokens.setSession("access-0");
    const expired = vi.fn();
    client.onSessionExpired(expired);
    await expect(client.get("/me")).rejects.toBeInstanceOf(ApiError);
    expect(expired).toHaveBeenCalledTimes(1);
    expect(tokens.getSessionMark()).toBeNull();
  });
});

describe("token store across tabs", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  function changesOf(store: ReturnType<typeof createTokenStore>) {
    const seen: SessionChange[] = [];
    store.subscribe((change) => seen.push(change));
    return seen;
  }

  it("shares the renewed access token and stays silent for a plain renewal", async () => {
    const bus = createBus();
    const a = createTokenStore({ openChannel: () => bus.open() });
    const b = createTokenStore({ openChannel: () => bus.open() });
    a.setSession("a1");
    await Promise.resolve();
    const seen = changesOf(b);
    a.setSession("a2", "refresh");
    await Promise.resolve();
    expect(b.getAccessToken()).toBe("a2");
    expect(b.getSessionMark()).toBe(a.getSessionMark());
    expect(seen).toEqual([]);
  });

  it("tells the other tabs about a sign-in and a sign-out", async () => {
    const bus = createBus();
    const a = createTokenStore({ openChannel: () => bus.open() });
    const b = createTokenStore({ openChannel: () => bus.open() });
    const seen = changesOf(b);
    a.setSession("a1");
    await Promise.resolve();
    a.clear();
    await Promise.resolve();
    expect(seen).toEqual(["signed-in", "signed-out"]);
    expect(b.getAccessToken()).toBeNull();
    expect(b.getSessionMark()).toBeNull();
  });

  it("follows the storage event when there is no channel", () => {
    const store = createTokenStore({ openChannel: () => null });
    const seen = changesOf(store);
    store.setSession("a1");
    const first = store.getSessionMark();

    window.localStorage.setItem(KEY, "second");
    window.dispatchEvent(new StorageEvent("storage", { key: KEY, oldValue: first, newValue: "second" }));
    // The access token is older than the session: it is dropped so the next request renews
    expect(store.getAccessToken()).toBeNull();
    expect(store.getSessionMark()).toBe("second");
    expect(seen).toEqual([]);

    window.localStorage.removeItem(KEY);
    window.dispatchEvent(new StorageEvent("storage", { key: KEY, oldValue: "second", newValue: null }));
    expect(seen).toEqual(["signed-out"]);
  });

  it("ignores unrelated storage events", () => {
    const store = createTokenStore({ openChannel: () => null });
    store.setSession("a1");
    window.dispatchEvent(new StorageEvent("storage", { key: "other", newValue: null }));
    expect(store.getAccessToken()).toBe("a1");
  });

  it("waits for a shared access token only up to the timeout", async () => {
    vi.useFakeTimers();
    const store = createTokenStore({ openChannel: () => null });
    const done = vi.fn();
    void store.waitForSharedAccessToken(300).then(done);
    await vi.advanceTimersByTimeAsync(299);
    expect(done).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(2);
    expect(done).toHaveBeenCalled();
    vi.useRealTimers();
  });
});
