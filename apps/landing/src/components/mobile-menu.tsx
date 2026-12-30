import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { NAV_MENUS } from "@/content/nav";
import { APP_LINKS, CTA_LABEL } from "@/content/site";
import { buttonClasses } from "./ui/button-styles";
import { Container } from "./ui/container";

const rowClasses = "flex min-h-12 items-center rounded-lg px-3 text-base font-semibold text-fg-muted hover:bg-ink-100 hover:text-fg";

/** The menu of the phone: each of the three menus is a native <details> that unfolds in place, so no script is needed to read it. */
export function MobileMenu({ id, hidden, onNavigate }: { id: string; hidden: boolean; onNavigate: () => void }) {
  return (
    <div id={id} hidden={hidden} className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line bg-surface md:hidden">
      <Container className="flex flex-col gap-1 py-4">
        <nav aria-label="Principale, da telefono" className="flex flex-col gap-1">
          {NAV_MENUS.map((menu) => (
            <details key={menu.id} className="group">
              <summary className="flex min-h-12 cursor-pointer items-center justify-between rounded-lg px-3 text-base font-bold text-fg hover:bg-ink-100">
                {menu.label}
                <ChevronDown aria-hidden="true" className="size-5 text-fg-subtle transition-transform duration-200 ease-soft group-open:rotate-180" />
              </summary>
              <ul className="flex flex-col pb-2 pl-3">
                {menu.items.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} onClick={onNavigate} className={rowClasses}>
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href={menu.href} onClick={onNavigate} className={`${rowClasses} font-bold text-primary-fg`}>
                    {menu.allLabel}
                  </Link>
                </li>
              </ul>
            </details>
          ))}
          <a href={APP_LINKS.login} className={rowClasses}>
            Accedi
          </a>
        </nav>
        <a href={APP_LINKS.signup} className={`${buttonClasses({ size: "lg" })} mt-3`}>
          {CTA_LABEL}
        </a>
      </Container>
    </div>
  );
}
