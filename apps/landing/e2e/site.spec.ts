import { expect, test, type Page } from "@playwright/test";
import { auditAccessibility } from "./support/axe";
import { APP, ROUTES, revealEverything } from "./support/pages";

test.describe("accessibilità", () => {
  for (const route of ROUTES) {
    test(`${route} rispetta WCAG AA su desktop`, async ({ page }) => {
      await page.goto(route);
      await revealEverything(page);
      expect(await auditAccessibility(page)).toEqual([]);
    });

    test(`${route} rispetta WCAG AA e non scorre di lato a 320px`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto(route);
      await revealEverything(page);
      expect(await auditAccessibility(page)).toEqual([]);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test("con 'riduci animazioni' tutto il contenuto è subito visibile e fermo", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveCSS("opacity", "1");
    // Nothing is waiting to be revealed by scrolling: the last block is readable without moving
    const lastQuestion = page.getByRole("heading", { name: "Chi non ha ancora pagato?" });
    await expect(lastQuestion).toHaveCSS("opacity", "1");
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    await context.close();
  });
});

test.describe("home", () => {
  test("mostra la promessa e porta alla registrazione dell'app", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Tu fai il presidente. Al resto pensa l'app.");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Gestionale per società sportive");

    const signups = page.getByRole("link", { name: "Crea la tua società" });
    expect(await signups.count()).toBeGreaterThanOrEqual(4);
    for (const link of await signups.all()) await expect(link).toHaveAttribute("href", `${APP}/registrazione`);
    await expect(page.getByRole("link", { name: "Accedi" }).first()).toHaveAttribute("href", `${APP}/login`);
  });

  test("la prima schermata contiene titolo e pulsante senza scorrere", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/");
    const cta = page.getByRole("main").getByRole("link", { name: "Crea la tua società" }).first();
    await expect(cta).toBeInViewport();
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
  });

  test("i sei argomenti riuniscono arbitri, divise, palestre e trasferte sotto la logistica", async ({ page }) => {
    await page.goto("/");
    const topics = page.getByRole("region", { name: "Tutto quello che serve a una società" });
    await topics.scrollIntoViewIfNeeded();
    await expect(topics.getByRole("heading", { level: 3 })).toHaveCount(6);
    const logistics = topics.getByRole("article").filter({ hasText: "Logistica e organizzazione" });
    for (const word of ["Palestre", "Trasferte", "Divise", "Arbitri"]) await expect(logistics.getByText(word, { exact: true })).toBeVisible();
    await logistics.getByRole("link", { name: "Logistica e organizzazione" }).click();
    await expect(page).toHaveURL(/\/funzionalita#logistica$/);
    await expect(page.getByRole("heading", { level: 2, name: "Logistica e organizzazione" })).toBeInViewport();
  });

  test("la sezione degli sport elenca gli sport e dice dove la classifica segue la pallavolo", async ({ page }) => {
    await page.goto("/");
    const sports = page.getByRole("region", { name: "Per la tua società, qualunque sia lo sport" });
    await sports.scrollIntoViewIfNeeded();
    await expect(sports.getByRole("heading", { level: 3 })).toHaveText(["Sport di squadra", "Sport individuali e corsi"]);
    for (const sport of ["Basket", "Calcio a 5", "Nuoto", "Arti marziali"]) await expect(sports.getByText(sport, { exact: true })).toBeVisible();
    await expect(sports.getByText(/classifica automatica del girone/)).toBeVisible();
  });

  test("la settimana segna con chiarezza cosa è automatico e cosa fa l'amministratore", async ({ page }) => {
    await page.goto("/");
    const week = page.getByRole("region", { name: "Una settimana con SuiteASD" });
    await week.scrollIntoViewIfNeeded();
    await expect(week.getByRole("list", { name: "Legenda" })).toContainText("Automatico: lo fa l'app");
    const days = week.locator("ol");
    await expect(days.getByText("Lo fai tu", { exact: true })).toHaveCount(2);
    await expect(days.getByText("Automatico", { exact: true })).toHaveCount(7);
    await expect(days.getByText("Registri un pagamento")).toBeVisible();
  });

  test("il secondo pulsante della prima schermata porta a come funziona", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Guarda come funziona" }).click();
    await expect(page).toHaveURL(/#come-funziona$/);
    await expect(page.getByRole("heading", { name: "Le domande che ti fai ogni settimana" })).toBeInViewport();
  });

  test("resta chiaro anche se il telefono usa il tema scuro", async ({ page }) => {
    await page.goto("/");
    const light = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(page.locator("body")).toHaveCSS("background-color", light);
  });

  test("la home non nomina altre società", async ({ page }) => {
    await page.goto("/");
    const text = await page.locator("body").innerText();
    expect(text).not.toMatch(/\b(golee|assofacile|sporteasy|spond|teamsnap)\b/i);
  });

  test("la convocazione di prova si conferma e si rifiuta", async ({ page }) => {
    await page.goto("/");
    const status = page.getByRole("status");
    await expect(status).toContainText("11/12 confermate");
    await page.getByRole("button", { name: "Ci sono", exact: true }).click();
    await expect(status).toContainText("12/12 confermate");
    await page.getByRole("button", { name: "Non ci sono" }).click();
    await expect(status).toContainText("11/12 confermate");
  });

  test("scorrendo si vede la parte di ogni ruolo, senza toccare niente", async ({ page }) => {
    await page.goto("/");
    const roles = page.getByRole("region", { name: "Ognuno vede la sua parte" });
    await expect(roles.getByRole("heading", { level: 3 })).toHaveCount(4);
    await expect(roles.getByRole("img", { name: /le convocazioni a cui rispondere/ })).toBeAttached();
  });

  test("il piano Società è in promozione a 220 euro invece di 340", async ({ page }) => {
    await page.goto("/prezzi");
    const plan = page.getByRole("region", { name: "Società", exact: true });
    await expect(plan).toContainText("PROMO");
    await expect(plan.getByText("220 €")).toBeVisible();
    await expect(plan.locator("s")).toHaveText("340 €");
  });

  test("i contatti di VATO24 sono in ogni pagina", async ({ page }) => {
    await page.goto("/prezzi");
    const contacts = page.getByRole("region", { name: "SuiteASD è il primo tassello di VATO24" });
    await expect(contacts.getByRole("link", { name: /Email/ })).toHaveAttribute("href", "mailto:vato24italy@gmail.com");
    await expect(contacts.getByRole("link", { name: /^Instagram/ })).toHaveAttribute("href", "https://www.instagram.com/vato24italy");
  });

  test("le domande frequenti si aprono e restano nel testo della pagina", async ({ page }) => {
    await page.goto("/");
    const question = page.getByText("Devo lasciare il gruppo WhatsApp?");
    await question.click();
    await expect(page.getByText("Il gruppo può restare per le chiacchiere")).toBeVisible();
  });

  test("tutte le immagini della piattaforma si caricano", async ({ page }) => {
    await page.goto("/");
    await revealEverything(page);
    const broken = await page.$$eval("img", (images) =>
      images.filter((image) => image.complete && image.naturalWidth === 0).map((image) => image.getAttribute("alt")),
    );
    expect(broken).toEqual([]);
  });
});

test.describe("navigazione", () => {
  const mainNav = (page: Page) => page.getByRole("navigation", { name: "Principale", exact: true });

  test("i menu si aprono al clic e portano a ogni parte del sito", async ({ page }) => {
    await page.goto("/");
    const funzionalita = mainNav(page).getByRole("button", { name: "Funzionalità" });
    await expect(funzionalita).toHaveAttribute("aria-expanded", "false");
    await funzionalita.click();
    await expect(funzionalita).toHaveAttribute("aria-expanded", "true");
    for (const topic of ["Persone e documenti", "Calendario e convocazioni", "Quote e bilancio", "Campionato e squadre", "Logistica e organizzazione", "Comunicazioni e automazioni"]) {
      await expect(mainNav(page).getByRole("link", { name: new RegExp("^" + topic) })).toBeVisible();
    }
    await mainNav(page).getByRole("link", { name: "Tutte le funzionalità" }).click();
    await expect(page).toHaveURL(/\/funzionalita$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Funzionalità del gestionale");
    await expect(funzionalita).toHaveAttribute("aria-expanded", "false");

    await mainNav(page).getByRole("button", { name: "Prezzi" }).click();
    await mainNav(page).getByRole("link", { name: /^Piano Società/ }).click();
    await expect(page).toHaveURL(/\/prezzi#piano-societa$/);

    await mainNav(page).getByRole("button", { name: "Guide" }).click();
    await mainNav(page).getByRole("link", { name: "Tutte le guide" }).click();
    await expect(page).toHaveURL(/\/guide$/);
  });

  test("con il mouse il menu si apre al passaggio e un clic non lo richiude", async ({ page }) => {
    await page.goto("/");
    const guide = mainNav(page).getByRole("button", { name: "Guide" });
    await guide.hover();
    await expect(guide).toHaveAttribute("aria-expanded", "true");
    await guide.click();
    await expect(guide).toHaveAttribute("aria-expanded", "true");
    await page.mouse.move(700, 600);
    await expect(guide).toHaveAttribute("aria-expanded", "false");
  });

  test("il menu si usa con la tastiera e si chiude con Esc", async ({ page }) => {
    await page.goto("/");
    const funzionalita = mainNav(page).getByRole("button", { name: "Funzionalità" });
    await funzionalita.focus();
    await page.keyboard.press("Enter");
    await expect(funzionalita).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Tab");
    await expect(mainNav(page).getByRole("link", { name: /^Persone e documenti/ })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(funzionalita).toHaveAttribute("aria-expanded", "false");
    await expect(funzionalita).toBeFocused();
  });

  test("da telefono il menu si apre, si espande per sezione e porta alla pagina", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect(mainNav(page)).toBeHidden();
    await page.getByRole("button", { name: "Apri il menu" }).click();
    const panel = page.getByRole("navigation", { name: "Principale, da telefono" });
    await expect(panel).toBeVisible();
    await panel.getByText("Funzionalità", { exact: true }).click();
    await panel.getByRole("link", { name: "Logistica e organizzazione" }).click();
    await expect(page).toHaveURL(/\/funzionalita#logistica$/);
    await expect(panel).toBeHidden();
  });

  test("il link 'Vai al contenuto' è il primo elemento raggiungibile con la tastiera", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Vai al contenuto" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
  });

  test("la guida si apre dall'indice e rimanda alle altre", async ({ page }) => {
    await page.goto("/guide");
    await page.getByRole("link", { name: /Leggi la guida: Convocazioni di pallavolo/ }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Convocazioni di pallavolo");
    await expect(page.getByRole("complementary").getByRole("link")).toHaveCount(2);
  });

  test("la pagina funzionalità ha sei argomenti da sei voci, con il lampo sulle automatiche", async ({ page }) => {
    await page.goto("/funzionalita");
    const index = page.getByRole("navigation", { name: "In questa pagina" });
    await expect(index.getByRole("link")).toHaveCount(6);
    await index.getByRole("link", { name: "Quote e bilancio" }).click();
    await expect(page).toHaveURL(/#soldi$/);
    const section = page.getByRole("region", { name: "Quote e bilancio" });
    await expect(section.getByRole("heading", { level: 3 })).toHaveCount(6);
    await expect(section.getByText("Automatico", { exact: true })).toHaveCount(3);
    await expect(section.getByRole("heading", { level: 2 })).toBeInViewport();
  });
});

test.describe("testi", () => {
  for (const route of ROUTES) {
    test(`${route} non contiene trattini lunghi né testo di prova`, async ({ page }) => {
      await page.goto(route);
      const text = await page.locator("body").innerText();
      expect(text).not.toMatch(/[–—]/);
      expect(text).not.toMatch(/\b(lorem|ipsum|todo)\b/i);
    });
  }
});
