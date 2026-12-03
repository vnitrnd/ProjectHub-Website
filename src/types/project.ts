export type DiagramKey =
  | 'doc-sign-arch'
  | 'doc-sign-flow'
  | 'face-5g-arch'
  | 'face-5g-flow'
  | 'power-conv-arch'
  | 'power-conv-control';

export interface ProjectFeature {
  title: string;
  description: string;
}

export interface ProjectRequirement {
  item: string;
  role: string;
}

export interface TechnologyLayer {
  layer: string;
  tools: string[];
  rationale: string;
}

export interface ArchitectureComponent {
  name: string;
  responsibility: string;
}

export interface BlockDiagramItem {
  id: string;
  title: string;
  caption: string;
  diagramKey: DiagramKey;
}

export interface MethodologyPhase {
  phase: string;
  summary: string;
}

export interface TestingScenario {
  testCase: string;
  verificationMethod: string;
  observation: string;
}

export interface ProjectGalleryItem {
  src: string;
  alt: string;
  caption: string;
  isRepresentative?: boolean;
}

export interface ProjectVideoItem {
  title: string;
  description: string;
  embedUrl?: string;
  videoUrl?: string;
}

export interface ProjectReference {
  title: string;
  source: string;
  url?: string;
}

export interface ProjectRecord {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  introduction: string;
  overview: string;
  coverImage: string;
  coverAlt: string;
  coverIsRepresentative?: boolean;
  technologies: string[];
  featured: boolean;
  publishedAt: string;
  githubUrl: string;
  githubLabel: string;
  documentationStatus: 'demonstration' | 'verified';
  documentationNote: string;
  problemStatement?: string;
  objectives?: string[];
  keyFeatures?: ProjectFeature[];
  hardwareRequirements?: ProjectRequirement[];
  softwareRequirements?: ProjectRequirement[];
  technologyStack?: TechnologyLayer[];
  systemArchitecture?: {
    summary: string;
    components: ArchitectureComponent[];
  };
  blockDiagrams?: BlockDiagramItem[];
  workingPrinciple?: string;
  methodology?: MethodologyPhase[];
  hardwareImplementation?: string;
  softwareImplementation?: string;
  resultsAndTesting?: {
    summary: string;
    scenarios: TestingScenario[];
  };
  gallery?: ProjectGalleryItem[];
  demonstrationVideos?: ProjectVideoItem[];
  futureScope?: string[];
  references?: ProjectReference[];
}
