import { useEffect } from "react";
import { Link } from "@/components/common/Link";
import type { LegalDocumentData, LegalInline } from "@/lib/legalDocuments";

const LINK_CLASS =
  "text-primary no-underline break-words transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm";

function Inline({ parts }: { parts: LegalInline[] }) {
  return (
    <>
      {parts.map((part, i) => {
        if (typeof part === "string") return <span key={i}>{part}</span>;
        if ("b" in part)
          return (
            <strong key={i} className="font-semibold text-foreground">
              {part.b}
            </strong>
          );
        // Страницы сайта — через роутер, почта и внешние адреса — обычной ссылкой
        if (part.href.startsWith("/"))
          return (
            <Link key={i} to={part.href} className={LINK_CLASS}>
              {part.text}
            </Link>
          );
        const external = /^https?:/i.test(part.href);
        return (
          <a
            key={i}
            href={part.href}
            className={LINK_CLASS}
            target={external ? "_blank" : undefined}
            rel={external ? "noopener noreferrer" : undefined}
          >
            {part.text}
          </a>
        );
      })}
    </>
  );
}

/** Страница юридического документа: заголовок, дата публикации, разделы. */
export default function LegalDocument({ doc }: { doc: LegalDocumentData }) {
  useEffect(() => {
    document.title = `${doc.title} — Ridgeline Med`;
  }, [doc.title]);

  return (
    <section data-nav="light" className="relative w-full bg-muted/65 text-foreground py-16 sm:py-20 lg:py-24 overflow-x-clip">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <article className="mx-auto max-w-[900px] rounded-[36px] sm:rounded-[50px] border border-border bg-card text-card-foreground px-6 py-10 sm:px-12 sm:py-14 shadow-sm">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-balance leading-tight">{doc.title}</h1>
          <p className="mt-3 text-sm text-muted-foreground">{doc.date}</p>

          <div className="mt-8">
            {doc.blocks.map((block, i) => {
              if (block.t === "h")
                return (
                  <h2 key={i} className="mt-10 mb-4 text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
                    {block.text}
                  </h2>
                );
              if (block.t === "ul")
                return (
                  <ul key={i} className="mt-3 list-disc space-y-2 pl-6 marker:text-primary text-base leading-relaxed text-foreground/90">
                    {block.items.map((item, j) => (
                      <li key={j}>
                        <Inline parts={item} />
                      </li>
                    ))}
                  </ul>
                );
              return (
                <p key={i} className="mt-4 text-base leading-relaxed text-foreground/90 whitespace-pre-line">
                  <Inline parts={block.c} />
                </p>
              );
            })}
          </div>
        </article>
      </div>
    </section>
  );
}
