import { Fragment, useMemo, useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";
import { highlight, LANG_LABEL } from "../lib/highlight";
import { cellText, type Block, type Inline } from "../data/study";

export function InlineNodes({ nodes }: { nodes: Inline[] }) {
  return (
    <>
      {nodes.map((n, i) => {
        switch (n.t) {
          case "text":
            return <Fragment key={i}>{n.v}</Fragment>;
          case "code":
            return (
              <code key={i} className="inl">
                {n.v}
              </code>
            );
          case "strong":
            return (
              <strong key={i}>
                <InlineNodes nodes={n.c} />
              </strong>
            );
          case "em":
            return (
              <em key={i}>
                <InlineNodes nodes={n.c} />
              </em>
            );
          case "del":
            return (
              <del key={i}>
                <InlineNodes nodes={n.c} />
              </del>
            );
          case "link": {
            const internal = /\.md$/.test(n.href);
            const to = internal ? mdLink(n.href) : n.href;
            return (
              <a key={i} href={to} target={internal ? undefined : "_blank"} rel={internal ? undefined : "noreferrer"}>
                <InlineNodes nodes={n.c} />
              </a>
            );
          }
          case "br":
            return <br key={i} />;
        }
      })}
    </>
  );
}

function mdLink(file: string) {
  const m = file.match(/^0(\d)-/);
  if (m) return `#/domain/${m[1]}`;
  if (file.startsWith("99-")) return "#/cram";
  return "#/bench";
}

/** Renders a short string where `backticks` mark code. */
export function Ticked({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("`") && p.endsWith("`") && p.length > 1 ? (
          <code key={i} className="inl">
            {p.slice(1, -1)}
          </code>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </>
  );
}

export function CopyButton({ text, className = "" }: { text: string; className?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(text).then(() => {
          setDone(true);
          setTimeout(() => setDone(false), 1200);
        });
      }}
      className={`inline-flex items-center gap-1 rounded-[5px] border px-2 py-0.5 font-display text-[12px] transition-colors ${className}`}
      aria-label="Copy to clipboard"
    >
      {done ? <Check size={11} /> : <Copy size={11} />}
      {done ? "copied" : "copy"}
    </button>
  );
}

export function CodeBlock({ code, lang, caption }: { code: string; lang: string; caption?: ReactNode }) {
  const html = useMemo(() => highlight(code, lang), [code, lang]);
  if (lang === "text") {
    return (
      <figure className="drafting ui my-5 overflow-hidden rounded-[8px] border border-hair">
        <figcaption className="flex items-center justify-between border-b border-hair px-4 py-2 font-display text-[12.5px] text-ink-3">
          <span>{caption ?? "Diagram"}</span>
          <CopyButton text={code} className="border-hair text-ink-3 hover:border-teal hover:text-teal-ink" />
        </figcaption>
        <pre className="overflow-x-auto px-4 py-3.5 font-mono text-[13px] leading-[1.55] text-ink">{code}</pre>
      </figure>
    );
  }
  return (
    <figure className="ui my-5 overflow-hidden rounded-[8px] border border-plate-hair bg-plate">
      <figcaption className="flex items-center justify-between border-b border-plate-hair px-4 py-2 font-display text-[12.5px] text-[#8b96a2]">
        <span className="flex items-center gap-2">
          <span className="inline-flex gap-1">
            <span className="h-2 w-2 rounded-full bg-[#3a4552]" />
            <span className="h-2 w-2 rounded-full bg-[#3a4552]" />
            <span className="h-2 w-2 rounded-full bg-teal" />
          </span>
          {caption ?? LANG_LABEL[lang] ?? lang}
        </span>
        <CopyButton text={code} className="border-plate-hair text-[#9aa5b1] hover:border-teal hover:text-white" />
      </figcaption>
      <pre className="overflow-x-auto px-4 py-3.5 font-mono text-[13px] leading-[1.65] text-plate-ink">
        <code dangerouslySetInnerHTML={{ __html: html }} />
      </pre>
    </figure>
  );
}

const MONO_HEAD = /^(port|code|prefix|mask|block size|usable hosts|command|flag|ports|method|operation|restconf|netconf equivalent|success code|header|symbol|unit|address)$/i;

export function Table({ head, rows, compact = false }: { head: Inline[][]; rows: Inline[][][]; compact?: boolean }) {
  const monoCols = head.map((h) => MONO_HEAD.test(cellText(h)));
  const numeric = head.some((h) => /^(port|prefix|mask|code)$/i.test(cellText(h)));
  return (
    <div className="ui my-5 overflow-x-auto rounded-[8px] border border-hair bg-panel">
      <table className={`w-full border-collapse text-left font-display ${compact ? "text-[13px]" : "text-[14px]"} leading-snug`}>
        <thead>
          <tr className="border-b border-hair bg-sunk/70">
            {head.map((h, i) => (
              <th key={i} className="px-4 py-2.5 text-[12.5px] font-semibold whitespace-nowrap text-ink-2">
                <InlineNodes nodes={h} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-hair align-top transition-colors last:border-b-0 hover:bg-sunk/50">
              {r.map((c, j) => (
                <td
                  key={j}
                  className={`px-4 py-2 ${j === 0 ? "font-medium text-ink" : "text-ink-2"} ${monoCols[j] || (numeric && j === 0) ? "font-mono text-[13px]" : ""}`}
                >
                  <InlineNodes nodes={c} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export interface BlockHooks {
  /** Wrap list items of a given list (used for errata callouts). */
  listItem?: (item: Block[], index: number) => ReactNode | null;
  table?: (b: Extract<Block, { t: "table" }>, index: number) => ReactNode | null;
}

export function Blocks({ blocks, hooks, compact = false }: { blocks: Block[]; hooks?: BlockHooks; compact?: boolean }) {
  let tableIndex = 0;
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.t) {
          case "h": {
            const Tag = (`h${Math.min(b.depth + 1, 6)}`) as "h3";
            return (
              <Tag key={i} id={b.id} className="mt-8 mb-2 font-display text-[17px] font-semibold text-ink">
                <InlineNodes nodes={b.c} />
              </Tag>
            );
          }
          case "p":
            return (
              <p key={i} className={compact ? "my-1.5" : "my-3"}>
                <InlineNodes nodes={b.c} />
              </p>
            );
          case "inline":
            return (
              <span key={i}>
                <InlineNodes nodes={b.c} />
              </span>
            );
          case "code":
            return <CodeBlock key={i} code={b.v} lang={b.lang} />;
          case "table": {
            const idx = tableIndex++;
            const custom = hooks?.table?.(b, idx);
            return custom ? <Fragment key={i}>{custom}</Fragment> : <Table key={i} head={b.head} rows={b.rows} compact={compact} />;
          }
          case "list": {
            const Tag = b.ordered ? "ol" : "ul";
            const custom = hooks?.listItem ? b.items.map((it, j) => hooks.listItem!(it, j)) : null;
            if (custom && custom.every(Boolean))
              return (
                <div key={i} className="my-4 space-y-3">
                  {custom.map((c, j) => (
                    <Fragment key={j}>{c}</Fragment>
                  ))}
                </div>
              );
            return (
              <Tag
                key={i}
                start={b.ordered ? b.start : undefined}
                className={`${compact ? "my-1.5" : "my-3"} space-y-1 pl-5 ${b.ordered ? "list-decimal marker:font-mono marker:text-[0.8em] marker:text-ink-3" : "list-[square] marker:text-hair-strong"}`}
              >
                {b.items.map((it, j) => (
                  <li key={j} className="pl-1">
                    <Blocks blocks={it} compact />
                  </li>
                ))}
              </Tag>
            );
          }
          case "quote":
            return (
              <blockquote key={i} className="my-4 border-l-2 border-teal pl-4 text-ink-2">
                <Blocks blocks={b.c} />
              </blockquote>
            );
          case "hr":
            return <hr key={i} className="my-6 border-hair" />;
        }
      })}
    </>
  );
}
