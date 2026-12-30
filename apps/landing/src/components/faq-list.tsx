import { Plus } from "lucide-react";
import type { FaqItem } from "@/content/faq";

/** Native <details>: works without JavaScript, is keyboard operable and its text stays in the page for search engines. */
export function FaqList({ items }: { items: readonly FaqItem[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((item) => (
        <details key={item.question} className="group">
          <summary className="flex min-h-16 cursor-pointer items-center justify-between gap-6 py-5 text-lg font-bold text-fg transition-colors duration-200 hover:text-primary-fg">
            {item.question}
            <Plus
              aria-hidden="true"
              className="size-5 shrink-0 text-fg-subtle transition-transform duration-300 ease-soft group-open:rotate-45"
            />
          </summary>
          <p className="max-w-prose pb-6 text-base text-fg-muted">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
