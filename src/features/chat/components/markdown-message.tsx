"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Check, Copy } from "lucide-react";

/**
 * Renders assistant output as real markdown — bold/italic/lists/headings
 * become actual formatting instead of literal "**" characters, and fenced
 * code blocks render as distinct, syntax-highlighted, copyable blocks
 * instead of running into the surrounding prose.
 */
export function MarkdownMessage({ content }: { content: string }) {
  return (
    <div className="prose prose-invert max-w-none text-[15px] prose-p:leading-7 prose-p:my-3 prose-headings:font-semibold prose-headings:mt-5 prose-headings:mb-2 prose-li:my-1 prose-pre:p-0 prose-pre:bg-transparent prose-img:my-2 prose-img:max-h-72 prose-img:rounded-xl prose-a:text-accent-blue prose-a:no-underline hover:prose-a:underline prose-table:text-sm">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code(props) {
            const { className, children } = props;
            const match = /language-(\w+)/.exec(className ?? "");
            const text = String(children).replace(/\n$/, "");

            if (!match) {
              return (
                <code className="rounded-md bg-surface-hover px-1.5 py-0.5 font-mono text-[0.85em] before:content-none after:content-none">
                  {children}
                </code>
              );
            }

            return <CodeBlock language={match[1]} code={text} />;
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="not-prose my-4 overflow-hidden rounded-xl border border-border">
      <div className="flex items-center justify-between bg-surface-raised px-4 py-2 text-xs text-muted-foreground">
        <span className="font-mono">{language}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 hover:text-foreground"
        >
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <SyntaxHighlighter
        language={language}
        style={oneDark}
        customStyle={{ margin: 0, borderRadius: 0, fontSize: "0.85em", background: "oklch(0.16 0 0)" }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
}
