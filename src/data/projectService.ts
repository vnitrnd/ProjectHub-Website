import {PROJECTS} from './projects';
import {ProjectRecord} from '../types/project';

/**
 * Central project data service.
 * Keeps React components decoupled from data persistence so a private CMS
 * or API backend can replace this layer without changing UI or routing logic.
 */
export const projectService = {
  getAllProjects(): ProjectRecord[] {
    return [...PROJECTS].sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );
  },

  getFeaturedProjects(): ProjectRecord[] {
    return this.getAllProjects().filter((project) => project.featured);
  },

  getRecentProjects(limit = 3): ProjectRecord[] {
    return this.getAllProjects().slice(0, limit);
  },

  getProjectBySlug(slug: string): ProjectRecord | undefined {
    return PROJECTS.find((project) => project.slug === slug);
  },

  getAllTechnologies(): string[] {
    const set = new Set<string>();
    for (const project of PROJECTS) {
      for (const tech of project.technologies) {
        set.add(tech);
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  },
};
