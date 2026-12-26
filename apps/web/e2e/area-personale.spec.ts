import { expect, test, type Page } from "@playwright/test";
import { PALAZZETTO, SARA, at, makeConvocation, makeEvent } from "../src/features/calendario/test-fixtures";
import { auditAccessibility } from "./support/axe";
import { FROZEN_NOW } from "./support/calendario-fixtures";
import { LEGAL_VERSIONS } from "./support/mock-api";
import type { MeOptions } from "./support/route-api";
import { expectPhoneLayout } from "./support/phone";
import {
  CERTIFICATE_TYPE,
  FORM_TYPE,
  SARA_CONTI,
  certificateOf,
  detailOf,
  mockBackend,
  pageOf,
  problem,
} from "./support/tesserati-fixtures";
import type { MemberListItem } from "../src/features/tesserati/types";

const ATHLETE: MeOptions = {
  permissions: [
    "members:readOwn",
    "members:updateOwn",
    "documents:readOwn",
    "documents:uploadOwn",
    "payments:readOwn",
    "convocations:respond",
    "notifications:readOwn",
    "events:read",
    "teams:read",
  ],
  roles: ["ATLETA"],
  member: { id: SARA_CONTI.id, firstName: "Sara", lastName: "Conti" },
};

const GUARDIAN: MeOptions = {
  permissions: [...ATHLETE.permissions, "children:create"],
  roles: ["GENITORE"],
  children: [{ memberId: SARA_CONTI.id, firstName: "Sara", lastName: "Conti", relation: "MADRE" }],
};

/** Lets enter animations (dialog, cascade) finish so the colour contrast check reads the final colours. */
async function settle(page: Page): Promise<void> {
  await page.waitForTimeout(600);
}

const TRAINING = makeEvent({
  id: "ev-sara",
  type: "TRAINING",
  title: "Allenamento",
  startsAt: at(11, 12, 19),
  team: SARA_CONTI.teams[0] ?? null,
  venue: PALAZZETTO,
});

/** Backend of the personal area for Sara: uploading the certificate renews it, like the real API does. */
async function saraBackend(page: Page) {
  let member: MemberListItem = SARA_CONTI;
  let answer: "PENDING" | "CONFIRMED" = "PENDING";
  const convocation = () => makeConvocation(SARA, answer, { id: "cv-sara", event: TRAINING });
  const recorded = await mockBackend(
    page,
    "athlete",
    ({ method, path }) => {
      switch (`${method} ${path}`) {
        case "GET /members/m-sara":
          return { body: detailOf(member) };
        case "GET /members/m-sara/documents":
          return { body: pageOf([certificateOf(member.id)]) };
        case "GET /document-types":
          return { body: pageOf([CERTIFICATE_TYPE, FORM_TYPE]) };
        case "POST /members/m-sara/documents/upload":
          member = {
            ...member,
            documentStatus: "OK",
            documents: member.documents.map((indicator) =>
              indicator.key === "MEDICAL_CERTIFICATE" ? { ...indicator, status: "OK", daysRemaining: 365 } : indicator,
            ),
          };
          return { status: 201, body: certificateOf(member.id) };
        case "GET /events":
          return { body: pageOf([TRAINING]) };
        case "GET /convocations":
          return { body: pageOf([convocation()]) };
        case "PUT /convocations/cv-sara/response":
          answer = "CONFIRMED";
          return { body: convocation() };
        default:
          return undefined;
      }
    },
    ATHLETE,
  );
  return recorded;
}

test.describe("area personale", () => {
  test("an athlete who opens the administration is taken to the personal area", async ({ page }) => {
    await saraBackend(page);
    for (const route of ["/tesserati", "/scadenze", "/quote", "/calendario/presenze"]) {
      await page.goto(route);
      await expect(page).toHaveURL(/\/area-personale$/);
    }
    const sections = page.getByRole("navigation", { name: "Sezioni", exact: true });
    await expect(sections.getByRole("link", { name: "Documenti" })).toBeVisible();
    await expect(sections.getByRole("link", { name: "Tesserati" })).toHaveCount(0);
  });

  for (const colorScheme of ["light", "dark"] as const) {
    test(`answers the next appointment from the home with one tap, on a 320px phone, ${colorScheme} theme`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize({ width: 320, height: 700 });
      await page.clock.setFixedTime(FROZEN_NOW);
      const recorded = await saraBackend(page);
      await page.goto("/area-personale");

      const next = page.getByRole("region", { name: "Allenamento" });
      await expect(next).toContainText("Giovedì 12 novembre, 19:00");
      await settle(page);
      await expectPhoneLayout(page);

      await next.getByRole("button", { name: "Ci sono: Sara Conti", exact: true }).click();
      await expect(next.getByText("Presenza confermata")).toBeVisible();
      expect(recorded.calls).toContain("PUT /convocations/cv-sara/response");
      await settle(page);
      await expectPhoneLayout(page);
    });
  }

  test("shows the documents of the athlete with their state, without accessibility violations", async ({ page }) => {
    await saraBackend(page);
    await page.goto("/area-personale/documenti");

    await expect(page.getByRole("heading", { level: 1, name: "Documenti" })).toBeVisible();
    const list = page.getByRole("list", { name: "Documenti richiesti" });
    await expect(list.getByRole("listitem")).toHaveCount(3);
    const certificate = list.getByRole("listitem").filter({ hasText: "Certificato medico" });
    await expect(certificate).toContainText("Scade il");
    await expect(certificate.getByRole("button", { name: "Apri Certificato medico" })).toBeVisible();
    await certificate.getByRole("button", { name: "Altre azioni di Certificato medico" }).click();
    await expect(page.getByRole("menuitem", { name: "Scarica Certificato medico" })).toBeVisible();
    await page.keyboard.press("Escape");

    await settle(page);
    expect(await auditAccessibility(page)).toEqual([]);
  });

  test("uploads a new certificate and the document turns up to date", async ({ page }) => {
    const recorded = await saraBackend(page);
    await page.goto("/area-personale/documenti");
    await expect(page.getByText("1 in scadenza: Certificato medico")).toBeVisible();

    await page.getByRole("button", { name: "Carica la nuova versione di Certificato medico" }).click();
    const dialog = page.getByRole("dialog", { name: /Carica un documento · Sara Conti/ });
    await dialog.getByLabel("Data di scadenza").fill("2030-01-31");
    await dialog.getByLabel(/^File/).setInputFiles({
      name: "certificato.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-1.4 certificato"),
    });
    await settle(page);
    expect(await auditAccessibility(page)).toEqual([]);

    await dialog.getByRole("button", { name: "Carica il documento" }).click();
    await expect(page.getByText("Documento caricato")).toBeVisible();
    await expect(dialog).toBeHidden();
    expect(recorded.calls).toContain("POST /members/m-sara/documents/upload");
    await expect(page.getByText("1 in scadenza: Certificato medico")).toHaveCount(0);
    await expect(page.getByText("In regola").first()).toBeVisible();
  });

  test("asks for the expiry date and for the file before sending anything", async ({ page }) => {
    const recorded = await saraBackend(page);
    await page.goto("/area-personale/documenti");

    await page.getByRole("button", { name: "Carica la nuova versione di Certificato medico" }).click();
    const dialog = page.getByRole("dialog", { name: /Carica un documento · Sara Conti/ });
    await dialog.getByRole("button", { name: "Carica il documento" }).click();
    await expect(dialog.getByText("Scegli il file da caricare.")).toBeVisible();
    expect(recorded.calls).not.toContain("POST /members/m-sara/documents/upload");
  });

  test("fits a 320px screen without horizontal scrolling", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await saraBackend(page);
    await page.goto("/area-personale/documenti");
    await expect(page.getByRole("list", { name: "Documenti richiesti" }).getByRole("listitem")).toHaveCount(3);
    await settle(page);

    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    expect(await auditAccessibility(page)).toEqual([]);

    const bar = page.getByRole("navigation", { name: "Navigazione principale" });
    for (const link of await bar.getByRole("link").all()) {
      const box = await link.boundingBox();
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    }
  });

  for (const colorScheme of ["light", "dark"] as const) {
    test(`a parent adds a child with the declaration and the notice read, on a 320px phone, ${colorScheme} theme`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize({ width: 320, height: 700 });
      const recorded = await mockBackend(
        page,
        "athlete",
        ({ method, path }) =>
          `${method} ${path}` === "POST /me/children" ? { status: 201, body: { ...detailOf(SARA_CONTI), id: "m-luca", firstName: "Luca" } } : undefined,
        GUARDIAN,
      );
      await page.goto("/area-personale/profilo");
      await page.getByRole("button", { name: "Aggiungi un figlio" }).click();
      const dialog = page.getByRole("dialog", { name: "Aggiungi un figlio" });
      await dialog.getByRole("textbox", { name: "Nome", exact: true }).fill("Luca");
      await dialog.getByRole("textbox", { name: "Cognome", exact: true }).fill("Conti");
      await dialog.getByLabel("Data di nascita").fill("2016-02-29");

      await dialog.getByRole("button", { name: "Aggiungi", exact: true }).click();
      await expect(dialog.getByText("Per iscrivere un minore serve la tua dichiarazione")).toBeVisible();
      expect(recorded.calls).not.toContain("POST /me/children");

      await dialog.getByRole("checkbox", { name: /responsabilità genitoriale \(o la tutela\) su Luca Conti/ }).check();
      await dialog.getByRole("checkbox", { name: /Ho letto l'informativa privacy/ }).check();
      await settle(page);
      await expectPhoneLayout(page);
      expect(await auditAccessibility(page)).toEqual([]);

      await dialog.getByRole("button", { name: "Aggiungi", exact: true }).click();
      await expect(page.getByText("Figlio aggiunto")).toBeVisible();
      await expect(dialog).toBeHidden();
      expect(recorded.bodies["POST /me/children"]).toMatchObject({ privacyVersion: LEGAL_VERSIONS.privacy, guardianDeclaration: true });
    });
  }

  test("a parent on a phone sees why the child was not added when the notice has a new version", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await mockBackend(
      page,
      "athlete",
      ({ method, path }) => (`${method} ${path}` === "POST /me/children" ? { status: 409, body: problem(409, "legal_version_outdated") } : undefined),
      GUARDIAN,
    );
    await page.goto("/area-personale/profilo");
    await page.getByRole("button", { name: "Aggiungi un figlio" }).click();
    const dialog = page.getByRole("dialog", { name: "Aggiungi un figlio" });
    await dialog.getByRole("textbox", { name: "Nome", exact: true }).fill("Luca");
    await dialog.getByRole("textbox", { name: "Cognome", exact: true }).fill("Conti");
    await dialog.getByLabel("Data di nascita").fill("2016-02-29");
    await dialog.getByRole("checkbox", { name: /responsabilità genitoriale/ }).check();
    const privacy = dialog.getByRole("checkbox", { name: /Ho letto l'informativa privacy/ });
    await privacy.check();
    await dialog.getByRole("button", { name: "Aggiungi", exact: true }).click();

    await expect(dialog.getByText(/uscita una versione nuova dei testi/)).toBeInViewport({ ratio: 1 });
    await expect(privacy).not.toBeChecked();
  });
});
