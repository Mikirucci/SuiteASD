import { describe, expect, it } from "vitest";
import { GENERAL_FAQ, PRICING_FAQ } from "./faq";
import { AUTOMATIONS, TOPICS } from "./features";
import { GUIDES, readingMinutes } from "./guides";
import { CLOSING, HERO, QUESTIONS, ROLES, START_STEPS } from "./home";
import { formatPrice, PLANS } from "./pricing";
import { NAV_MENUS } from "./nav";
import { SPORT_GROUPS, SPORTS_SECTION, TABLE_SPORT } from "./sports";
import { WEEK } from "./week";

function allStrings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(allStrings);
  if (value && typeof value === "object") return Object.values(value).flatMap(allStrings);
  return [];
}

const COPY = allStrings([GENERAL_FAQ, PRICING_FAQ, TOPICS, AUTOMATIONS, GUIDES, PLANS, WEEK, HERO, QUESTIONS, START_STEPS, CLOSING, SPORT_GROUPS, SPORTS_SECTION, ROLES]);

describe("copy", () => {
  it("has no em or en dashes, which the style of the site rules out", () => {
    const dashes = new RegExp(`[${String.fromCharCode(0x2013, 0x2014)}]`);
    expect(COPY.filter((text) => dashes.test(text))).toEqual([]);
  });

  it("has no placeholder text", () => {
    expect(COPY.filter((text) => /\b(lorem|ipsum|todo|tbd|xxx)\b/i.test(text))).toEqual([]);
  });

  it("never promises what the platform does not do yet", () => {
    const promises = COPY.filter((text) => /whatsapp (business|api)|sms|push|2fa|gdpr compliant|a norma di legge/i.test(text));
    expect(promises).toEqual([]);
  });
});

describe("automations", () => {
  it("are the ten of the platform", () => {
    expect(AUTOMATIONS).toHaveLength(10);
  });
});

describe("guides", () => {
  it("have unique slugs and headings", () => {
    expect(new Set(GUIDES.map((guide) => guide.slug)).size).toBe(GUIDES.length);
    expect(new Set(GUIDES.map((guide) => guide.heading)).size).toBe(GUIDES.length);
  });

  it.each(GUIDES.map((guide) => [guide.slug, guide] as const))("%s fits the limits of a search result", (_slug, guide) => {
    // The layout adds " | SuiteASD": the whole title stays under what a search result shows
    expect(guide.title.length).toBeLessThanOrEqual(52);
    expect(guide.description.length).toBeGreaterThanOrEqual(110);
    expect(guide.description.length).toBeLessThanOrEqual(165);
    expect(guide.updatedAt >= guide.publishedAt).toBe(true);
    expect(readingMinutes(guide)).toBeGreaterThanOrEqual(1);
  });
});

describe("pricing", () => {
  it("formats free and paid plans in Italian", () => {
    expect(formatPrice(0)).toBe("Gratis");
    expect(formatPrice(149)).toBe("149 €");
  });

  it("marks exactly one plan as the featured one", () => {
    expect(PLANS.filter((plan) => plan.featured)).toHaveLength(1);
  });
});

describe("topics", () => {
  it("are six with unique ids, and the logistics one gathers the secondary modules", () => {
    expect(TOPICS).toHaveLength(6);
    expect(new Set(TOPICS.map((topic) => topic.id)).size).toBe(TOPICS.length);
    const logistics = TOPICS.find((topic) => topic.id === "logistica");
    expect(logistics?.highlights).toEqual(["Palestre", "Trasferte", "Divise", "Arbitri"]);
  });

  it("keep every item short enough to be scanned", () => {
    for (const topic of TOPICS) {
      expect(topic.items).toHaveLength(6);
      expect(new Set(topic.items.map((item) => item.name)).size).toBe(topic.items.length);
      for (const item of topic.items) expect(item.text.split(" ").length).toBeLessThanOrEqual(16);
    }
  });

});

describe("menus", () => {
  it("reach every topic, every plan and every guide of the site", () => {
    const hrefs = NAV_MENUS.flatMap((menu) => menu.items.map((item) => item.href));
    for (const topic of TOPICS) expect(hrefs).toContain("/funzionalita#" + topic.id);
    for (const plan of PLANS) expect(hrefs).toContain("/prezzi#piano-" + plan.id);
    for (const guide of GUIDES) expect(hrefs).toContain("/guide/" + guide.slug);
  });
});

describe("sports", () => {
  it("list each sport once, with the only championship table sport among them", () => {
    const sports = SPORT_GROUPS.flatMap((group) => group.sports);
    expect(new Set(sports).size).toBe(sports.length);
    expect(sports).toContain(TABLE_SPORT);
  });

  it("do not make the home speak of a single sport", () => {
    expect(allStrings([HERO, CLOSING, SPORTS_SECTION]).filter((text) => /pallavolo/i.test(text))).toEqual([
      SPORTS_SECTION.note,
    ]);
  });
});

describe("week", () => {
  it("leaves the administrator two taps in the example week", () => {
    expect(WEEK.filter((entry) => entry.mine)).toHaveLength(2);
  });

  it("is a full week of seven days", () => {
    expect(new Set(WEEK.map((entry) => entry.day)).size).toBe(7);
  });
});

describe("home", () => {
  it("asks three questions and answers each one", () => {
    expect(QUESTIONS).toHaveLength(3);
    for (const item of QUESTIONS) {
      expect(item.question.endsWith("?")).toBe(true);
      expect(item.answer.length).toBeGreaterThan(0);
    }
  });

  it("never names another company", () => {
    const rivals = /\b(golee|assofacile|sporteasy|spond|teamsnap|playtomic|wondersport)\b/i;
    expect(COPY.filter((text) => rivals.test(text))).toEqual([]);
  });
});
