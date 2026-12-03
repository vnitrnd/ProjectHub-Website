export interface DocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface DocumentationChapter {
  slug: string;
  fileName: string;
  title: string;
  content: string;
  headings: DocHeading[];
  isExternal?: boolean;
  externalUrl?: string;
}

export interface ProjectFeature {
  title: string;
  description: string;
}

export interface ProjectMediaItem {
  src: string;
  alt: string;
  caption?: string;
}

export interface ProjectVideoItem {
  title: string;
  description?: string;
  src?: string;
  embedUrl?: string;
}

export interface ProjectDownloadItem {
  title: string;
  description?: string;
  file: string;
}

export interface ExternalDocSource {
  slug: string;
  title: string;
  path: string;
}

export interface ExternalDocsConfig {
  rawBaseUrl: string;
  files: ExternalDocSource[];
}

export interface ProjectConfig {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  shortDescription: string;
  published: boolean;
  featured?: boolean;
  publishedAt: string;
  githubUrl: string;
  githubLabel?: string;
  heroImage?: string;
  heroAlt?: string;
  heroVideo?: ProjectVideoItem;
  technologies: string[];
  keyFeatures?: ProjectFeature[];
  architectureSummary?: string;
  architectureDiagram?: ProjectMediaItem;
  gallery?: ProjectMediaItem[];
  videos?: ProjectVideoItem[];
  downloads?: ProjectDownloadItem[];
  documentationOrder?: string[];
  externalDocs?: ExternalDocsConfig;
}

export interface ProjectRecord extends ProjectConfig {
  folderName: string;
  overviewMarkdown: string;
  overviewHeadings: DocHeading[];
  chapters: DocumentationChapter[];
  assetMap: Record<string, string>;
}
