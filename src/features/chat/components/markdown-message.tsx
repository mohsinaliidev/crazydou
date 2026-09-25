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
export function MarkdownMessage({ content, invert = false }: { content: string; invert?: boolean }) {
  return (
    <div
      className={`prose prose-sm max-w-none prose-p:leading-relaxed prose-pre:p-0 prose-pre:bg-transparent prose-img:my-0 prose-img:max-h-64 prose-img:rounded-lg ${
        invert ? "prose-invert" : "dark:prose-invert"
      }`}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code(props) {
            const { className, children } = props;
            const match = /language-(\w+)/.exec(className ?? "");
            const text = String(children).replace(/\n$/, "");

            if (!match) {
              return (
                <code className="rounded bg-black/[.06] px-1 py-0.5 font-mono text-[0.85em] dark:bg-white/[.08]">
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
    <div className="not-prose my-3 overflow-hidden rounded-lg border border-black/10 dark:border-white/10">
      <div className="flex items-center justify-between bg-black/[.04] px-3 py-1.5 text-xs text-black/60 dark:bg-white/[.06] dark:text-white/60">
        <span className="font-mono">{language}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 hover:text-black dark:hover:text-white"
        >
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <SyntaxHighlighter
        language={language}
        style={oneDark}
        customStyle={{ margin: 0, borderRadius: 0, fontSize: "0.85em" }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
}
