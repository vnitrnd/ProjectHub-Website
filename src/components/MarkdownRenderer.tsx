import {isValidElement, ReactNode, useState} from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeHighlight from 'rehype-highlight';
import {ArrowUpRight, Check, Copy, FileDown, FileText, ImageOff} from 'lucide-react';
import {createHeadingIdGenerator, resolveProjectAsset} from '../utils/markdown';
import {MermaidDiagram} from './MermaidDiagram';

interface MarkdownRendererProps {
  content: string;
  assetMap?: Record<string, string>;
  onSelectDoc?: (docTarget: string) => void;
  onImageClick?: (media: {src: string; alt: string; caption?: string}) => void;
  className?: string;
}

function extractTextFromNode(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractTextFromNode).join('');
  }
  if (isValidElement<{children?: ReactNode}>(node)) {
    return extractTextFromNode(node.props.children);
  }
  return '';
}

function CodeBlock({
  language,
  rawCode,
  children,
}: {
  language: string;
  rawCode: string;
  children: ReactNode;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(rawCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  return (
    <div className="my-5 rounded-xl border border-black/[0.08] bg-[#0B0E14] text-[#E4E4E7] overflow-hidden">
      <div className="flex items-center justify-between gap-4 px-4 py-2 border-b border-white/[0.08] bg-white/[0.03]">
        <span className="text-[11px] font-mono text-[#94A3B8] uppercase tracking-wider">
          {language || 'code'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#CBD5E1] hover:text-white transition-colors cursor-pointer"
          aria-label="Copy code snippet"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#34D399]" />
              <span className="text-[#34D399]">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="doc-code-pre p-4 overflow-x-auto text-[13px] font-mono leading-relaxed">
        {children}
      </pre>
    </div>
  );
}

function MarkdownImage({
  resolvedSrc,
  originalSrc,
  alt,
  onImageClick,
}: {
  resolvedSrc: string | null;
  originalSrc: string;
  alt: string;
  onImageClick?: (media: {src: string; alt: string; caption?: string}) => void;
}) {
  const [failed, setFailed] = useState(false);

  if (!resolvedSrc || failed) {
    return (
      <span className="my-5 flex items-center gap-3 rounded-xl border border-dashed border-black/15 bg-[#F5F5F7] px-4 py-3 text-xs text-[#515154]">
        <ImageOff className="w-4 h-4 text-[#6E6E73] shrink-0" />
        <span>
          <strong className="font-medium text-[#1D1D1F]">Media file not bundled yet:</strong>{' '}
          <code className="font-mono text-[11px] bg-black/[0.05] px-1.5 py-0.5 rounded">
            {originalSrc}
          </code>
          {alt ? ` (${alt})` : ''}
        </span>
      </span>
    );
  }

  return (
    <span className="my-7 block rounded-2xl border border-black/[0.08] bg-[#F5F5F7] p-3 sm:p-5">
      <span className="flex justify-center">
        <img
          src={resolvedSrc}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          onClick={() => onImageClick?.({src: resolvedSrc, alt, caption: alt})}
          className={`mx-auto max-h-[540px] w-auto max-w-full h-auto object-contain rounded-xl border border-black/[0.08] bg-white shadow-sm ${
            onImageClick ? 'cursor-zoom-in hover:opacity-95 transition-opacity' : ''
          }`}
        />
      </span>
      {alt && (
        <span className="mt-3 block text-center text-xs sm:text-[13px] text-[#515154] leading-relaxed max-w-xl mx-auto">
          {alt}
        </span>
      )}
    </span>
  );
}

export function MarkdownRenderer({
  content,
  assetMap = {},
  onSelectDoc,
  onImageClick,
  className = '',
}: MarkdownRendererProps) {
  const nextHeadingId = createHeadingIdGenerator();

  return (
    <div className={`text-[#2C2C2E] leading-relaxed ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex, rehypeHighlight]}
        components={{
          h1: ({children}) => (
            <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#1D1D1F] mt-2 mb-5 text-balance">
              {children}
            </h1>
          ),
          h2: ({children}) => {
            const text = extractTextFromNode(children);
            const id = nextHeadingId(text);
            return (
              <h2
                id={id}
                className="scroll-mt-32 font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#1D1D1F] mt-10 mb-4 pt-6 border-t border-black/[0.06] first:mt-2 first:pt-0 first:border-t-0"
              >
                {children}
              </h2>
            );
          },
          h3: ({children}) => {
            const text = extractTextFromNode(children);
            const id = nextHeadingId(text);
            return (
              <h3
                id={id}
                className="scroll-mt-32 font-display text-lg font-semibold tracking-tight text-[#1D1D1F] mt-7 mb-2.5"
              >
                {children}
              </h3>
            );
          },
          h4: ({children}) => (
            <h4 className="font-display text-base font-semibold text-[#1D1D1F] mt-5 mb-2">
              {children}
            </h4>
          ),
          p: ({children}) => (
            <p className="my-4 text-[15px] sm:text-base leading-relaxed text-[#424245]">
              {children}
            </p>
          ),
          ul: ({children}) => (
            <ul className="my-4 pl-5 list-disc space-y-2 text-[15px] sm:text-base text-[#424245] marker:text-[#2563EB]">
              {children}
            </ul>
          ),
          ol: ({children}) => (
            <ol className="my-4 pl-5 list-decimal space-y-2 text-[15px] sm:text-base text-[#424245] marker:font-mono marker:text-xs marker:text-[#2563EB]">
              {children}
            </ol>
          ),
          li: ({children}) => <li className="leading-relaxed pl-1">{children}</li>,
          blockquote: ({children}) => (
            <blockquote className="my-5 rounded-xl border border-black/[0.08] bg-[#F5F5F7] px-5 py-4 text-sm text-[#424245] [&>p]:my-1.5">
              {children}
            </blockquote>
          ),
          hr: () => <hr className="my-8 border-black/[0.08]" />,
          strong: ({children}) => (
            <strong className="font-semibold text-[#1D1D1F]">{children}</strong>
          ),
          table: ({children}) => (
            <div className="my-6 rounded-xl border border-black/[0.08] bg-white overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">{children}</table>
            </div>
          ),
          thead: ({children}) => (
            <thead className="border-b border-black/[0.08] bg-[#F5F5F7] text-xs font-semibold text-[#1D1D1F]">
              {children}
            </thead>
          ),
          tbody: ({children}) => (
            <tbody className="divide-y divide-black/[0.06]">{children}</tbody>
          ),
          th: ({children}) => <th className="py-3 px-4 whitespace-nowrap">{children}</th>,
          td: ({children}) => (
            <td className="py-3 px-4 text-[#424245] align-top leading-relaxed">{children}</td>
          ),
          pre: ({children}) => {
            if (isValidElement<{className?: string; children?: ReactNode}>(children)) {
              const codeClass = children.props.className ?? '';
              const match = /language-([^\s]+)/.exec(codeClass);
              const language = match ? match[1] : '';
              const rawCode = extractTextFromNode(children.props.children).replace(/\n$/, '');

              if (language.toLowerCase() === 'mermaid') {
                return <MermaidDiagram chart={rawCode} />;
              }

              return (
                <CodeBlock language={language} rawCode={rawCode}>
                  {children}
                </CodeBlock>
              );
            }
            return (
              <pre className="my-5 rounded-xl border border-black/[0.08] bg-[#0B0E14] text-[#E4E4E7] p-4 overflow-x-auto text-[13px] font-mono">
                {children}
              </pre>
            );
          },
          code: ({className: codeClass, children, ...props}) => {
            const isHighlightedOrBlock = Boolean(codeClass && /language-|hljs/.test(codeClass));
            if (isHighlightedOrBlock) {
              return (
                <code className={codeClass} {...props}>
                  {children}
                </code>
              );
            }
            return (
              <code
                className="px-1.5 py-0.5 rounded bg-black/[0.06] text-[#1D1D1F] font-mono text-[0.875em]"
                {...props}
              >
                {children}
              </code>
            );
          },
          img: ({src, alt}) => {
            const rawSrc = src ?? '';
            const resolved = resolveProjectAsset(rawSrc, assetMap);
            return (
              <MarkdownImage
                resolvedSrc={resolved}
                originalSrc={rawSrc}
                alt={alt ?? ''}
                onImageClick={onImageClick}
              />
            );
          },
          a: ({href, children}) => {
            const target = href ?? '';
            const resolvedAsset = resolveProjectAsset(target, assetMap);
            const lower = target.toLowerCase();

            // Embedded video link
            if (/\.(mp4|webm|ogg)(\?|#|$)/i.test(lower)) {
              const videoUrl = resolvedAsset ?? target;
              return (
                <span className="my-5 block rounded-xl overflow-hidden border border-black/[0.08] bg-black">
                  <video controls className="w-full max-h-[480px]">
                    <source src={videoUrl} />
                  </video>
                </span>
              );
            }

            // Downloadable PDF link
            if (/\.pdf(\?|#|$)/i.test(lower)) {
              const pdfUrl = resolvedAsset ?? target;
              return (
                <a
                  href={pdfUrl}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 my-1 px-3.5 py-2 rounded-lg border border-black/[0.1] bg-white hover:bg-[#F5F5F7] text-xs font-medium text-[#1D1D1F] transition-colors"
                >
                  <FileDown className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>{children}</span>
                </a>
              );
            }

            // Internal cross-doc markdown link (e.g., 08-system-architecture.md)
            const mdLinkMatch = /^([^#?]+?\.md)(?:#(.*))?$/i.exec(target);
            if (
              mdLinkMatch &&
              !target.startsWith('http://') &&
              !target.startsWith('https://') &&
              onSelectDoc
            ) {
              return (
                <button
                  type="button"
                  onClick={() => onSelectDoc(target)}
                  className="inline-flex items-center gap-1 font-medium text-[#2563EB] hover:text-[#1D4ED8] hover:underline cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 shrink-0" />
                  <span>{children}</span>
                </button>
              );
            }

            // In-page anchor link
            if (target.startsWith('#')) {
              return (
                <a href={target} className="font-medium text-[#2563EB] hover:underline">
                  {children}
                </a>
              );
            }

            // External link
            return (
              <a
                href={resolvedAsset ?? target}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 font-medium text-[#2563EB] hover:text-[#1D4ED8] underline underline-offset-2"
              >
                <span>{children}</span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
              </a>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
