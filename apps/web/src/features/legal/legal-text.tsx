import Link from "next/link";
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

const TOP_HEADING = /^# /m;

const section = "mt-8 text-lg font-semibold tracking-title text-fg";
const subsection = "mt-6 text-base font-semibold text-fg";

/** The title of the page is the only h1: the headings of the text start from h2, whichever level they are written at. */
function headings(hasTopHeading: boolean): Components {
  if (hasTopHeading) {
    return {
      h1: ({ children }) => <h2 className={section}>{children}</h2>,
      h2: ({ children }) => <h3 className={subsection}>{children}</h3>,
      h3: ({ children }) => <h4 className={subsection}>{children}</h4>,
    };
  }
  return {
    h2: ({ children }) => <h2 className={section}>{children}</h2>,
    h3: ({ children }) => <h3 className={subsection}>{children}</h3>,
  };
}

const ELEMENTS: Components = {
  p: ({ children }) => <p className="mt-3">{children}</p>,
  ul: ({ children }) => <ul className="mt-3 list-disc space-y-2 pl-5">{children}</ul>,
  ol: ({ children }) => <ol className="mt-3 list-decimal space-y-2 pl-5">{children}</ol>,
  strong: ({ children }) => <strong className="font-semibold text-fg">{children}</strong>,
  hr: () => <hr className="mt-8 border-line" />,
  blockquote: ({ children }) => <blockquote className="mt-4 rounded-md bg-surface-muted px-4 pb-4 pt-1">{children}</blockquote>,
  code: ({ children }) => <code className="break-all rounded-sm bg-surface-muted px-1 text-xs text-fg">{children}</code>,
  a: ({ href = "", children }) => {
    const className = "font-medium text-primary-fg underline underline-offset-2";
    return href.startsWith("/") ? (
      <Link href={href} className={className}>
        {children}
      </Link>
    ) : (
      <a href={href} rel="noopener" className={className}>
        {children}
      </a>
    );
  },
  // A wide table scrolls inside its own box, reachable with the keyboard, instead of widening the page
  table: ({ children }) => (
    <div role="region" aria-label="Tabella" tabIndex={0} className="mt-4 overflow-x-auto rounded-md ring-1 ring-line focus-visible:outline-2 focus-visible:outline-focus">
      <table className="w-full min-w-md border-collapse text-left">{children}</table>
    </div>
  ),
  th: ({ children }) => <th className="border-b border-line bg-surface-muted px-3 py-2 align-top text-xs font-semibold text-fg">{children}</th>,
  td: ({ children }) => <td className="border-b border-line px-3 py-2 align-top">{children}</td>,
};

/** A legal text of the API. The renderer ignores raw HTML, so a text can only contain what Markdown allows. */
export function LegalText({ body }: { body: string }) {
  return (
    <div className="break-words text-sm leading-6 text-fg-muted">
      <Markdown remarkPlugins={[remarkGfm]} components={{ ...ELEMENTS, ...headings(TOP_HEADING.test(body)) }}>
        {body}
      </Markdown>
    </div>
  );
}
