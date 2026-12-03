import {discoverPublishedProjects} from './projectLoader';
import {DocumentationChapter, ProjectRecord} from '../types/project';
import {extractMarkdownStructure} from '../utils/markdown';

const PUBLISHED_PROJECTS: ProjectRecord[] = discoverPublishedProjects();

/**
 * Central project data service backed by automatic folder discovery (/projects/*).
 * Only projects with `published: true` in project.json are exposed.
 */
export const projectService = {
  getAllProjects(): ProjectRecord[] {
    return PUBLISHED_PROJECTS;
  },

  getFeaturedProjects(): ProjectRecord[] {
    return PUBLISHED_PROJECTS.filter((project) => project.featured !== false);
  },

  getRecentProjects(limit = 3): ProjectRecord[] {
    return PUBLISHED_PROJECTS.slice(0, limit);
  },

  getProjectBySlug(slug: string): ProjectRecord | undefined {
    return PUBLISHED_PROJECTS.find((project) => project.slug === slug);
  },

  getAllTechnologies(): string[] {
    const set = new Set<string>();
    for (const project of PUBLISHED_PROJECTS) {
      for (const tech of project.technologies) {
        set.add(tech);
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  },

  /**
   * Optional runtime loader for projects configuring `externalDocs` (e.g. raw GitHub Markdown).
   */
  async loadExternalChapters(
    project: ProjectRecord
  ): Promise<DocumentationChapter[]> {
    const ext = project.externalDocs;
    if (!ext?.rawBaseUrl || !ext.files?.length) return [];

    const base = ext.rawBaseUrl.replace(/\/+$/, '');
    const results = await Promise.allSettled(
      ext.files.map(async (file): Promise<DocumentationChapter> => {
        const cleanPath = file.path.replace(/^\/+/, '');
        const url = `${base}/${cleanPath}`;
        const res = await fetch(url);
        if (!res.ok) {
          throw new Error(`HTTP ${res.status} loading ${cleanPath}`);
        }
        const markdown = await res.text();
        const {title, headings} = extractMarkdownStructure(markdown, cleanPath);
        return {
          slug: file.slug,
          fileName: cleanPath.split('/').pop() ?? file.slug,
          title: file.title || title,
          content: markdown,
          headings,
          isExternal: true,
          externalUrl: url,
        };
      })
    );

    return results
      .filter(
        (result): result is PromiseFulfilledResult<DocumentationChapter> =>
          result.status === 'fulfilled'
      )
      .map((result) => result.value);
  },
};
