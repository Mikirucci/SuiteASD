import type { GuideBlock } from "@/content/guides";

function Block({ block }: { block: GuideBlock }) {
  switch (block.type) {
    case "h2":
      return <h2 className="mt-4 text-xl font-extrabold leading-tight tracking-title text-fg">{block.text}</h2>;
    case "p":
      return <p className="text-base leading-7 text-fg-muted">{block.text}</p>;
    case "ul":
      return (
        <ul className="flex list-disc flex-col gap-2 pl-6 text-base leading-7 text-fg-muted marker:text-fg-subtle">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol className="flex list-decimal flex-col gap-3 pl-6 text-base leading-7 text-fg-muted marker:font-bold marker:text-fg">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      );
    case "template":
      return (
        <figure className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-4 shadow-soft sm:p-6">
          <figcaption className="text-xs font-bold uppercase tracking-label text-primary-fg">{block.title}</figcaption>
          <blockquote className="text-base leading-7 text-fg">{block.text}</blockquote>
        </figure>
      );
    case "note":
      return (
        <aside className="flex flex-col gap-2 rounded-lg bg-primary-soft p-6">
          <p className="text-base font-extrabold text-brand-700">{block.title}</p>
          <p className="text-base leading-7 text-fg">{block.text}</p>
        </aside>
      );
  }
}

export function GuideBody({ blocks }: { blocks: readonly GuideBlock[] }) {
  return (
    <div className="flex flex-col gap-5">
      {blocks.map((block, index) => (
        <Block key={index} block={block} />
      ))}
    </div>
  );
}
