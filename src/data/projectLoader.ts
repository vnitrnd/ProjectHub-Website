import {
  DocumentationChapter,
  ProjectConfig,
  ProjectRecord,
} from '../types/project';
import {extractMarkdownStructure} from '../utils/markdown';

const configModules = import.meta.glob<{default: ProjectConfig}>(
  '/projects/*/project.json',
  {eager: true}
);

const overviewModules = import.meta.glob<string>('/projects/*/overview.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const docModules = import.meta.glob<string>('/projects/*/documentation/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const assetModules = import.meta.glob<string>('/projects/*/assets/**/*', {
  query: '?url',
  import: 'default',
  eager: true,
});

function isValidPublishedConfig(config: unknown): config is ProjectConfig {
  if (!config || typeof config !== 'object') return false;
  const candidate = config as Partial<ProjectConfig>;
  // Selective publishing: published must be explicitly boolean true
  if (candidate.published !== true) return false;
  if (
    typeof candidate.id !== 'string' ||
    typeof candidate.slug !== 'string' ||
    typeof candidate.title !== 'string' ||
    !candidate.slug.trim() ||
    !candidate.title.trim()
  ) {
    return false;
  }
  return true;
}

function buildAssetMapForFolder(folderName: string): Record<string, string> {
  const map: Record<string, string> = {};
  const prefix = `/projects/${folderName}/assets/`;

  for (const [fullPath, bundledUrl] of Object.entries(assetModules)) {
    if (!fullPath.startsWith(prefix)) continue;
    const relativeInsideAssets = fullPath.slice(prefix.length);
    if (!relativeInsideAssets || relativeInsideAssets === '.gitkeep') continue;

    map[`assets/${relativeInsideAssets}`] = bundledUrl;
    map[relativeInsideAssets] = bundledUrl;
    map[fullPath.replace(/^\//, '')] = bundledUrl;

    const fileName = relativeInsideAssets.split('/').pop();
    if (fileName && !map[fileName]) {
      map[fileName] = bundledUrl;
    }
  }

  return map;
}

function buildChaptersForFolder(
  folderName: string,
  documentationOrder?: string[]
): DocumentationChapter[] {
  const prefix = `/projects/${folderName}/documentation/`;
  const chapters: DocumentationChapter[] = [];

  for (const [fullPath, rawMarkdown] of Object.entries(docModules)) {
    if (!fullPath.startsWith(prefix)) continue;
    const relativePath = fullPath.slice(prefix.length);
    const fileName = relativePath.split('/').pop() ?? relativePath;
    const slug = relativePath.replace(/\.md$/i, '').replace(/\//g, '-');
    const {title, headings} = extractMarkdownStructure(rawMarkdown, fileName);

    chapters.push({
      slug,
      fileName,
      title,
      content: rawMarkdown,
      headings,
    });
  }

  const orderList = documentationOrder ?? [];
  chapters.sort((a, b) => {
    const idxA = orderList.findIndex(
      (entry) => entry === a.fileName || entry === a.slug
    );
    const idxB = orderList.findIndex(
      (entry) => entry === b.fileName || entry === b.slug
    );

    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;

    return a.fileName.localeCompare(b.fileName, undefined, {
      numeric: true,
      sensitivity: 'base',
    });
  });

  return chapters;
}

export function discoverPublishedProjects(): ProjectRecord[] {
  const discovered: ProjectRecord[] = [];

  for (const [configPath, moduleExport] of Object.entries(configModules)) {
    const match = /^\/projects\/([^/]+)\/project\.json$/.exec(configPath);
    if (!match) continue;

    const folderName = match[1];
    // Skip template/internal directories starting with _ or .
    if (folderName.startsWith('_') || folderName.startsWith('.')) continue;

    const rawConfig =
      moduleExport && typeof moduleExport === 'object' && 'default' in moduleExport
        ? moduleExport.default
        : (moduleExport as unknown);

    if (!isValidPublishedConfig(rawConfig)) continue;

    const overviewPath = `/projects/${folderName}/overview.md`;
    const overviewMarkdown =
      overviewModules[overviewPath] ?? rawConfig.shortDescription ?? '';
    const {headings: overviewHeadings} = extractMarkdownStructure(
      overviewMarkdown,
      'overview.md'
    );

    const assetMap = buildAssetMapForFolder(folderName);
    const chapters = buildChaptersForFolder(
      folderName,
      rawConfig.documentationOrder
    );

    discovered.push({
      ...rawConfig,
      technologies: Array.isArray(rawConfig.technologies)
        ? rawConfig.technologies
        : [],
      folderName,
      overviewMarkdown,
      overviewHeadings,
      chapters,
      assetMap,
    });
  }

  return discovered.sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}
