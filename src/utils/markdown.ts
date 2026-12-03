import {DocHeading} from '../types/project';

function stripInlineMarkdown(raw: string): string {
  return raw
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[*_~]/g, '')
    .trim();
}

export function slugifyHeading(raw: string): string {
  const cleaned = stripInlineMarkdown(raw)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  return cleaned || 'section';
}

export function createHeadingIdGenerator() {
  const counts = new Map<string, number>();
  return (rawText: string): string => {
    const base = slugifyHeading(rawText);
    const current = counts.get(base) ?? 0;
    counts.set(base, current + 1);
    return current === 0 ? base : `${base}-${current + 1}`;
  };
}

export function formatTitleFromFilename(fileName: string): string {
  const withoutExt = fileName.replace(/\.md$/i, '').replace(/^\d+[-_.\s]*/, '');
  return withoutExt
    .split(/[-_]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function extractMarkdownStructure(
  markdown: string,
  fallbackFileName = ''
): {title: string; headings: DocHeading[]} {
  const lines = markdown.split(/\r?\n/);
  let inFence = false;
  let title = '';
  const headings: DocHeading[] = [];
  const nextId = createHeadingIdGenerator();

  for (const line of lines) {
    const trimmed = line.trim();
    if (/^(```|~~~)/.test(trimmed)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    const h1Match = /^#\s+(.+)$/.exec(trimmed);
    if (h1Match && !title) {
      title = stripInlineMarkdown(h1Match[1]);
      continue;
    }

    const h2Match = /^##\s+(.+)$/.exec(trimmed);
    if (h2Match) {
      const text = stripInlineMarkdown(h2Match[1]);
      headings.push({id: nextId(text), text, level: 2});
      continue;
    }

    const h3Match = /^###\s+(.+)$/.exec(trimmed);
    if (h3Match) {
      const text = stripInlineMarkdown(h3Match[1]);
      headings.push({id: nextId(text), text, level: 3});
    }
  }

  return {
    title: title || formatTitleFromFilename(fallbackFileName) || 'Documentation',
    headings,
  };
}

export function resolveProjectAsset(
  pathOrUrl: string | undefined,
  assetMap: Record<string, string>
): string | null {
  if (!pathOrUrl) return null;
  const trimmed = pathOrUrl.trim();
  if (!trimmed) return null;

  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('/src/') ||
    trimmed.startsWith('/assets/')
  ) {
    return trimmed;
  }

  const normalized = trimmed.replace(/^\.\//, '').replace(/^\/+/, '');
  if (assetMap[normalized]) {
    return assetMap[normalized];
  }

  const withoutDocsPrefix = normalized.replace(/^docs\//, '');
  if (assetMap[withoutDocsPrefix]) {
    return assetMap[withoutDocsPrefix];
  }

  const withAssetsPrefix = normalized.startsWith('assets/')
    ? normalized
    : `assets/${normalized}`;
  if (assetMap[withAssetsPrefix]) {
    return assetMap[withAssetsPrefix];
  }

  const fileNameOnly = normalized.split('/').pop() ?? '';
  if (fileNameOnly && assetMap[fileNameOnly]) {
    return assetMap[fileNameOnly];
  }

  return null;
}
