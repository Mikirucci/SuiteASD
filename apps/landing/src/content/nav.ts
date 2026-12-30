import { TOPICS, topicHref, type TopicIcon } from "./features";
import { GUIDES } from "./guides";
import { formatPrice, PLANS } from "./pricing";

export interface MenuItem {
  href: string;
  label: string;
  description?: string;
  icon?: TopicIcon;
}

export interface NavMenu {
  id: "funzionalita" | "prezzi" | "guide";
  label: string;
  /** The page the menu belongs to: the last link of the open panel. */
  href: string;
  allLabel: string;
  items: readonly MenuItem[];
}

// The three menus are built from the same data as the pages they open, so a menu can never point to something that is gone.
export const NAV_MENUS: readonly NavMenu[] = [
  {
    id: "funzionalita",
    label: "Funzionalità",
    href: "/funzionalita",
    allLabel: "Tutte le funzionalità",
    items: TOPICS.map((topic) => ({
      href: topicHref(topic.id),
      label: topic.name,
      description: topic.highlights.join(", "),
      icon: topic.icon,
    })),
  },
  {
    id: "prezzi",
    label: "Prezzi",
    href: "/prezzi",
    allLabel: "Confronta i piani",
    items: [
      ...PLANS.map((plan) => ({
        href: `/prezzi#piano-${plan.id}`,
        label: `Piano ${plan.name}`,
        description: plan.priceEuro === 0 ? `${formatPrice(plan.priceEuro)}. ${plan.audience}` : `${formatPrice(plan.priceEuro)} all'anno. ${plan.audience}`,
      })),
      { href: "/prezzi#domande-prezzi", label: "Domande sui prezzi", description: "Prova gratuita, esportazione dei dati, email di avviso." },
    ],
  },
  {
    id: "guide",
    label: "Guide",
    href: "/guide",
    allLabel: "Tutte le guide",
    items: GUIDES.map((guide) => ({ href: `/guide/${guide.slug}`, label: guide.title })),
  },
];
