import React, { Children, isValidElement, ReactNode } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { AlertTriangle } from 'lucide-react';

interface EcoBotMessageProps {
  content: string;
}

function normalizeMarkdownText(raw: string): string {
  return raw
    // Ensure a space after Markdown heading hashes (e.g., "###Disposal" -> "### Disposal")
    .replace(/^(\s{0,3}#{1,6})([^\s#])/gm, '$1 $2')
    // Convert stray unicode bullet dots into standard Markdown list items
    .replace(/^(\s*)[•●▪]\s+/gm, '$1- ')
    .trim();
}

function extractPlainText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractPlainText).join('');
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractPlainText(node.props.children);
  }
  return '';
}

function isSafetyWarningText(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed || trimmed.length > 340) return false;
  if (
    /^(?:⚠️\s*)?(?:safety\s+warning|warning|caution|critical\s+(?:safety|rule|note)|safety\s+note|hazard\s+alert)\s*:/i.test(
      trimmed
    )
  ) {
    return true;
  }
  if (
    /\b(?:never\s+(?:place|put|throw|toss|dispose|mix|crush|puncture)|do\s+not\s+(?:place|put|throw|dispose|mix)|fire\s+(?:hazard|risk)|short-circuit|toxic\s+fumes)\b/i.test(
      trimmed
    )
  ) {
    return true;
  }
  return false;
}

const markdownComponents: Components = {
  h1: ({ children }) => (
    <h2 className="font-heading text-[18px] font-bold text-[#174D38] mt-4 first:mt-0 mb-2 leading-snug">
      {children}
    </h2>
  ),
  h2: ({ children }) => (
    <h2 className="font-heading text-[17px] font-bold text-[#174D38] mt-4 first:mt-0 mb-2 leading-snug">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="font-heading text-[16px] font-bold text-[#174D38] mt-3.5 first:mt-0 mb-1.5 leading-snug">
      {children}
    </h3>
  ),
  h4: ({ children }) => (
    <h4 className="font-heading text-[15px] font-bold text-[#174D38] mt-3 first:mt-0 mb-1.5 leading-snug">
      {children}
    </h4>
  ),
  p: ({ children }) => {
    const plain = extractPlainText(children);
    if (isSafetyWarningText(plain)) {
      return (
        <div
          role="note"
          className="my-3 last:mb-0 rounded-xl bg-[#FDF8E2] border border-[#F5DC73] px-3.5 py-2.5 flex items-start gap-2.5 text-[14.5px] leading-[1.6] text-[#1E3028]"
        >
          <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0 mt-1" />
          <div className="min-w-0 flex-1">{children}</div>
        </div>
      );
    }
    return (
      <p className="mb-3 last:mb-0 text-[15px] leading-[1.65] text-[#1E3028]">
        {children}
      </p>
    );
  },
  strong: ({ children }) => (
    <strong className="font-semibold text-[#1E3028]">{children}</strong>
  ),
  em: ({ children }) => (
    <em className="italic text-[#1E3028]/90">{children}</em>
  ),
  ul: ({ children }) => (
    <ul className="pl-5 mb-3 last:mb-0 space-y-1.5 list-none [&>li]:relative [&>li]:before:content-[''] [&>li]:before:absolute [&>li]:before:-left-3.5 [&>li]:before:top-[0.6em] [&>li]:before:w-1.5 [&>li]:before:h-1.5 [&>li]:before:rounded-full [&>li]:before:bg-[#27845A]">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="pl-5 mb-3 last:mb-0 space-y-1.5 list-decimal marker:text-[#174D38] marker:font-semibold">
      {children}
    </ol>
  ),
  li: ({ children }) => {
    const directChildren = Children.toArray(children).filter(
      (child) =>
        !(
          isValidElement(child) &&
          child.props &&
          typeof child.props === 'object' &&
          'node' in child.props &&
          (child.props as { node?: { tagName?: string } }).node?.tagName &&
          ['ul', 'ol', 'blockquote'].includes(
            (child.props as { node?: { tagName?: string } }).node!.tagName!
          )
        )
    );
    const plain = extractPlainText(directChildren);
    if (directChildren.length === Children.count(children) && isSafetyWarningText(plain)) {
      return (
        <li className="text-[15px] leading-[1.65] text-[#1E3028]">
          <span className="inline-flex items-start gap-2 rounded-lg bg-[#FDF8E2] border border-[#F5DC73] px-2.5 py-1 my-0.5 text-[#1E3028]">
            <AlertTriangle className="w-3.5 h-3.5 text-[#B45309] shrink-0 mt-1" />
            <span>{children}</span>
          </span>
        </li>
      );
    }
    return (
      <li className="text-[15px] leading-[1.65] text-[#1E3028] [&>p]:mb-1.5 [&>p:last-child]:mb-0">
        {children}
      </li>
    );
  },
  blockquote: ({ children }) => (
    <blockquote className="my-3 last:mb-0 rounded-xl bg-[#FDF8E2] border border-[#F5DC73] border-l-4 border-l-[#D97706] px-3.5 py-2.5 flex items-start gap-2.5 text-[14.5px] leading-[1.6] text-[#1E3028]">
      <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0 mt-1" />
      <div className="min-w-0 flex-1 [&>p]:mb-1 [&>p:last-child]:mb-0">
        {children}
      </div>
    </blockquote>
  ),
  code: ({ children, className }) => {
    const isBlock = Boolean(className);
    if (isBlock) {
      return (
        <code className="block w-full overflow-x-auto rounded-xl bg-[#F7F8F1] border border-[#A9C8A5]/50 p-3 my-3 text-xs font-mono text-[#174D38]">
          {children}
        </code>
      );
    }
    return (
      <code className="px-1.5 py-0.5 rounded-md bg-[#F7F8F1] border border-[#A9C8A5]/45 text-[13px] font-mono text-[#174D38]">
        {children}
      </code>
    );
  },
  hr: () => <hr className="my-3 border-[#A9C8A5]/40" />,
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="font-semibold text-[#27845A] underline underline-offset-2 hover:text-[#174D38]"
    >
      {children}
    </a>
  ),
  table: ({ children }) => (
    <div className="my-3 overflow-x-auto rounded-xl border border-[#A9C8A5]/45">
      <table className="w-full text-left text-sm border-collapse">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-[#F7F8F1] text-[#174D38] font-semibold">
      {children}
    </thead>
  ),
  th: ({ children }) => (
    <th className="px-3 py-2 border-b border-[#A9C8A5]/40 text-xs font-bold uppercase tracking-wide">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="px-3 py-2 border-b border-[#A9C8A5]/25 text-sm text-[#1E3028]">
      {children}
    </td>
  ),
};

export function EcoBotMessage({ content }: EcoBotMessageProps) {
  const normalized = normalizeMarkdownText(content);

  return (
    <div className="ecobot-markdown text-[15px] leading-[1.65] text-[#1E3028] break-words">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
        {normalized}
      </ReactMarkdown>
    </div>
  );
}
