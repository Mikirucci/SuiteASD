import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, authApi } from "@/lib/api";
import { expectNoA11yViolations } from "@/test/a11y";
import { GoogleReturn } from "./google-return";
import { discardGoogleSignUp, keepGoogleSignUp, readGoogleReturn, readGoogleSignUp, startGoogleSignIn } from "./google-sign-in";
import { GoogleSignInButton } from "./google-sign-in-button";

const router = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams("next=/tesserati"), useRouter: () => router }));

const auth = vi.hoisted(() => ({ loginWithGoogle: vi.fn() }));
vi.mock("./auth-provider", () => ({ useAuth: () => auth }));

/** Leaves for Google and comes back with the given answer in the fragment of the address. */
function comeBack(answer: Record<string, string>, next = "/tesserati") {
  const request = new URL(startGoogleSignIn("client-1", next));
  const state = request.searchParams.get("state") ?? "";
  window.history.replaceState(null, "", `/accedi/google#${new URLSearchParams({ state, ...answer })}`);
  return request;
}

function comeBackSigningUp(answer: Record<string, string>) {
  const state = new URL(startGoogleSignIn("client-1", "/registrazione", {})).searchParams.get("state") ?? "";
  window.history.replaceState(null, "", `/accedi/google#${new URLSearchParams({ state, ...answer })}`);
}

beforeEach(() => {
  auth.loginWithGoogle.mockReset();
  router.replace.mockReset();
  sessionStorage.clear();
  window.history.replaceState(null, "", "/");
});

afterEach(() => vi.restoreAllMocks());

describe("The request to Google", () => {
  it("asks for an ID token only, back to this site", () => {
    const url = new URL(startGoogleSignIn("client-1", "/tesserati"));

    expect(url.origin).toBe("https://accounts.google.com");
    expect(Object.fromEntries(url.searchParams)).toMatchObject({
      client_id: "client-1",
      response_type: "id_token",
      scope: "openid email",
      redirect_uri: `${window.location.origin}/accedi/google`,
    });
    expect(url.searchParams.get("nonce")).toBeTruthy();
  });

  it("reads the answer of its own attempt once", () => {
    const request = comeBack({ id_token: "token-1" });
    const fragment = window.location.hash;

    expect(readGoogleReturn(fragment)).toEqual({
      status: "token",
      idToken: "token-1",
      nonce: request.searchParams.get("nonce"),
      next: "/tesserati",
    });
    expect(readGoogleReturn(fragment)).toEqual({ status: "invalid" });
  });

  it("refuses an answer to an attempt it did not start", () => {
    startGoogleSignIn("client-1", "/");

    expect(readGoogleReturn("#state=someone-else&id_token=token-1")).toEqual({ status: "invalid" });
  });

  it("never remembers another site as destination", () => {
    comeBack({ id_token: "token-1" }, "https://evil.example");

    expect(readGoogleReturn(window.location.hash)).toMatchObject({ next: "/" });
  });
});

describe("Accedi con Google", () => {
  it("shows the button when the server has a client id", async () => {
    vi.spyOn(authApi, "googleSettings").mockResolvedValue({ clientId: "client-1" });
    render(<GoogleSignInButton />);

    const button = await screen.findByRole("button", { name: "Continua con Google" });
    await expectNoA11yViolations(button);
  });

  it("shows nothing when the sign-in with Google is off", async () => {
    const settings = vi.spyOn(authApi, "googleSettings").mockResolvedValue({ clientId: null });
    render(<GoogleSignInButton />);

    await waitFor(() => expect(settings).toHaveBeenCalled());
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("Coming back from Google", () => {
  it("signs in with the token and removes it from the address", async () => {
    auth.loginWithGoogle.mockResolvedValue(undefined);
    const request = comeBack({ id_token: "token-1" });
    render(<GoogleReturn />);

    await waitFor(() => expect(auth.loginWithGoogle).toHaveBeenCalledWith({ idToken: "token-1", nonce: request.searchParams.get("nonce") }));
    expect(window.location.hash).toBe("");
    expect(window.location.search).toBe("?next=%2Ftesserati");
  });

  it("says when no account has the Google address", async () => {
    auth.loginWithGoogle.mockRejectedValue(
      new ApiError(401, { type: "about:blank", title: "t", status: 401, code: "google_account_not_found" }),
    );
    comeBack({ id_token: "token-1" });
    render(<GoogleReturn />);

    expect(await screen.findByRole("alert")).toHaveTextContent("Nessun account SuiteASD usa l'indirizzo del tuo account Google.");
    await userEvent.tab();
    expect(screen.getByRole("link", { name: "Torna all'accesso" })).toHaveFocus();
  });

  it("says when the person cancelled, without calling the server", async () => {
    comeBack({ error: "access_denied" });
    render(<GoogleReturn />);

    expect(await screen.findByRole("alert")).toHaveTextContent("Hai annullato l'accesso con Google.");
    expect(auth.loginWithGoogle).not.toHaveBeenCalled();
  });
});

/** A token with these claims: only its content is read in the browser, the server checks the signature. */
function tokenWith(claims: Record<string, string>): string {
  const payload = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(claims))));
  return `header.${payload}.signature`;
}

describe("Signing up with Google", () => {
  it("asks for the name too and keeps the answer for the form that asked", async () => {
    const request = new URL(startGoogleSignIn("client-1", "/registrazione", { societyName: "Aquile" }));
    const state = request.searchParams.get("state") ?? "";
    const idToken = tokenWith({ email: "Rita.Bianchi@gmail.com", given_name: "Rita", family_name: "Niccolò" });
    window.history.replaceState(null, "", `/accedi/google#${new URLSearchParams({ state, id_token: idToken })}`);
    render(<GoogleReturn />);

    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/registrazione"));
    expect(request.searchParams.get("scope")).toBe("openid email profile");
    expect(auth.loginWithGoogle).not.toHaveBeenCalled();
    window.history.replaceState(null, "", "/registrazione");
    expect(readGoogleSignUp()).toMatchObject({
      idToken,
      email: "rita.bianchi@gmail.com",
      firstName: "Rita",
      lastName: "Niccolò",
      draft: { societyName: "Aquile" },
    });
    discardGoogleSignUp();
    expect(readGoogleSignUp()).toBeNull();
  });

  it("gives the answer to no other page", () => {
    keepGoogleSignUp(tokenWith({ email: "rita@gmail.com" }), "nonce-1", "/invito/abc", {});
    window.history.replaceState(null, "", "/registrazione");

    expect(readGoogleSignUp()).toBeNull();
  });

  it("stops at once on an address Google does not manage", async () => {
    comeBackSigningUp({ id_token: tokenWith({ email: "rita@example.it" }) });
    render(<GoogleReturn />);

    expect(await screen.findByRole("alert")).toHaveTextContent("Con questo indirizzo non puoi usare Google");
    expect(screen.getByRole("link", { name: "Torna al modulo" })).toHaveAttribute("href", "/registrazione");
    expect(router.replace).not.toHaveBeenCalled();
  });
});
