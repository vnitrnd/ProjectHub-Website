import {useEffect, useMemo, useState} from 'react';
import {Link, useNavigate, useParams} from 'react-router-dom';
import {motion, AnimatePresence} from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Maximize2,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import {projectService} from '../data/projectService';
import {ProjectGalleryItem} from '../types/project';
import {ProjectImage} from '../components/ProjectImage';
import {ProjectDiagram} from '../components/diagrams/ProjectDiagram';
import {SeoHead} from '../components/SeoHead';
import {NotFoundPage} from './NotFoundPage';

interface TocSection {
  id: string;
  label: string;
  group: string;
  indexNumber: number;
}

interface TocGroup {
  title: string;
  items: TocSection[];
}

export function ProjectDetailPage() {
  const {slug} = useParams<{slug: string}>();
  const navigate = useNavigate();
  const [lightboxItem, setLightboxItem] = useState<ProjectGalleryItem | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [activeSectionId, setActiveSectionId] = useState<string>('introduction');

  const project = useMemo(
    () => (slug ? projectService.getProjectBySlug(slug) : undefined),
    [slug]
  );

  const otherProjects = useMemo(() => {
    if (!project) return [];
    return projectService.getAllProjects().filter((item) => item.id !== project.id);
  }, [project]);

  useEffect(() => {
    window.scrollTo({top: 0, behavior: 'auto'});
  }, [slug]);

  useEffect(() => {
    if (!lightboxItem) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightboxItem(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxItem]);

  const {tocSections, tocGroups} = useMemo<{
    tocSections: TocSection[];
    tocGroups: TocGroup[];
  }>(() => {
    if (!project) return {tocSections: [], tocGroups: []};
    const raw: Omit<TocSection, 'indexNumber'>[] = [
      {id: 'introduction', label: 'Introduction', group: 'Overview & Context'},
      {id: 'overview', label: 'Project Overview', group: 'Overview & Context'},
    ];
    if (project.problemStatement) {
      raw.push({id: 'problem-statement', label: 'Problem Statement', group: 'Overview & Context'});
    }
    if (project.objectives?.length) {
      raw.push({id: 'objectives', label: 'Objectives', group: 'Overview & Context'});
    }
    if (project.keyFeatures?.length) {
      raw.push({id: 'key-features', label: 'Key Features', group: 'Overview & Context'});
    }
    if (project.hardwareRequirements?.length) {
      raw.push({
        id: 'hardware-requirements',
        label: 'Hardware Requirements',
        group: 'System & Requirements',
      });
    }
    if (project.softwareRequirements?.length) {
      raw.push({
        id: 'software-requirements',
        label: 'Software Requirements',
        group: 'System & Requirements',
      });
    }
    if (project.technologyStack?.length) {
      raw.push({id: 'technology-stack', label: 'Technology Stack', group: 'System & Requirements'});
    }
    if (project.systemArchitecture) {
      raw.push({
        id: 'system-architecture',
        label: 'System Architecture',
        group: 'System & Requirements',
      });
    }
    if (project.blockDiagrams?.length) {
      raw.push({id: 'block-diagrams', label: 'Block Diagrams', group: 'System & Requirements'});
    }
    if (project.workingPrinciple) {
      raw.push({
        id: 'working-principle',
        label: 'Working Principle',
        group: 'Engineering & Implementation',
      });
    }
    if (project.methodology?.length) {
      raw.push({id: 'methodology', label: 'Methodology', group: 'Engineering & Implementation'});
    }
    if (project.hardwareImplementation) {
      raw.push({
        id: 'hardware-implementation',
        label: 'Hardware Implementation',
        group: 'Engineering & Implementation',
      });
    }
    if (project.softwareImplementation) {
      raw.push({
        id: 'software-implementation',
        label: 'Software Implementation',
        group: 'Engineering & Implementation',
      });
    }
    if (project.resultsAndTesting) {
      raw.push({
        id: 'results-testing',
        label: 'Results and Testing',
        group: 'Engineering & Implementation',
      });
    }
    if (project.gallery?.length) {
      raw.push({id: 'photographs', label: 'Photographs & Visuals', group: 'Media & Resources'});
    }
    if (project.demonstrationVideos?.length) {
      raw.push({
        id: 'demonstration-videos',
        label: 'Demonstration Videos',
        group: 'Media & Resources',
      });
    }
    if (project.futureScope?.length) {
      raw.push({id: 'future-scope', label: 'Future Scope', group: 'Media & Resources'});
    }
    if (project.references?.length) {
      raw.push({id: 'references', label: 'References & Resources', group: 'Media & Resources'});
    }
    raw.push({id: 'repository', label: 'GitHub Repository', group: 'Media & Resources'});

    const numbered: TocSection[] = raw.map((item, idx) => ({
      ...item,
      indexNumber: idx + 1,
    }));

    const groupOrder = [
      'Overview & Context',
      'System & Requirements',
      'Engineering & Implementation',
      'Media & Resources',
    ];
    const groups: TocGroup[] = groupOrder
      .map((title) => ({
        title,
        items: numbered.filter((item) => item.group === title),
      }))
      .filter((group) => group.items.length > 0);

    return {tocSections: numbered, tocGroups: groups};
  }, [project]);

  useEffect(() => {
    if (!tocSections.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible?.target.id) {
          setActiveSectionId(visible.target.id);
        }
      },
      {rootMargin: '-18% 0px -70% 0px', threshold: 0}
    );

    tocSections.forEach((section) => {
      const el = document.getElementById(section.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [tocSections]);

  if (!project) {
    return <NotFoundPage requestedSlug={slug} />;
  }

  const toggleGroup = (groupTitle: string) => {
    setCollapsedGroups((prev) => ({
      ...prev,
      [groupTitle]: !prev[groupTitle],
    }));
  };

  const renderSidebarNavigation = (onLinkClick?: () => void) => (
    <div>
      <div className="px-2 pb-4 border-b border-white/[0.08]">
        <p className="font-display text-sm font-semibold text-white leading-snug">
          {project.title}
        </p>
        <p className="mt-1 text-[11px] font-mono text-[#94A3B8] tabular-nums">
          Complete Index · {tocSections.length} sections
        </p>
      </div>

      <nav aria-label="Documentation sections" className="divide-y divide-white/[0.08]">
        {tocGroups.map((group) => {
          const isGroupCollapsed = Boolean(collapsedGroups[group.title]);
          return (
            <div key={group.title} className="py-2.5">
              <button
                type="button"
                onClick={() => toggleGroup(group.title)}
                aria-expanded={!isGroupCollapsed}
                className="w-full px-2 py-1.5 flex items-center justify-between gap-2 text-left text-xs font-medium text-[#E4E4E7] hover:text-white rounded-md hover:bg-white/[0.04] transition-colors cursor-pointer"
              >
                <span>{group.title}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#94A3B8] transition-transform duration-150 ${
                    isGroupCollapsed ? '-rotate-90' : ''
                  }`}
                />
              </button>

              {!isGroupCollapsed && (
                <ol className="mt-1 space-y-0.5 pl-1">
                  {group.items.map((section) => {
                    const isActive = activeSectionId === section.id;
                    return (
                      <li key={section.id}>
                        <a
                          href={`#${section.id}`}
                          onClick={onLinkClick}
                          className={`flex items-baseline gap-2.5 px-2.5 py-1.5 rounded-md text-[13px] transition-colors ${
                            isActive
                              ? 'bg-[#2563EB]/20 text-[#93C5FD] font-medium'
                              : 'text-[#A1A1AA] hover:text-white hover:bg-white/[0.05]'
                          }`}
                        >
                          <span
                            className={`font-mono text-[11px] tabular-nums shrink-0 ${
                              isActive ? 'text-[#60A5FA]' : 'text-[#64748B]'
                            }`}
                          >
                            {String(section.indexNumber).padStart(2, '0')}
                          </span>
                          <span className="truncate">{section.label}</span>
                        </a>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          );
        })}
      </nav>
    </div>
  );

  return (
    <main className="bg-[#FBFBFD] text-[#1D1D1F]">
      <SeoHead
        title={`${project.title} — ProjectHub`}
        description={project.shortDescription}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'TechArticle',
          headline: project.title,
          description: project.shortDescription,
          datePublished: project.publishedAt,
          publisher: {
            '@type': 'Organization',
            name: 'vnitrnd',
            url: 'https://github.com/vnitrnd',
          },
        }}
      />

      {/* Full-Width Top Sub-Header with Far-Left Sidebar Toggle & Breadcrumbs */}
      <div className="sticky top-16 z-30 w-full bg-[#090B10] border-b border-white/[0.08] text-[#E4E4E7]">
        <div className="px-4 sm:px-6 h-11 flex items-center gap-3">
          {/* Sidebar Collapse / Expand Toggle */}
          <button
            type="button"
            onClick={() => setIsSidebarOpen((prev) => !prev)}
            aria-label={isSidebarOpen ? 'Collapse documentation sidebar' : 'Expand documentation sidebar'}
            aria-expanded={isSidebarOpen}
            aria-controls="left-docs-sidebar"
            className="inline-flex w-8 h-8 items-center justify-center rounded-md text-[#A1A1AA] hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            {isSidebarOpen ? (
              <PanelLeftClose className="w-4 h-4" />
            ) : (
              <PanelLeftOpen className="w-4 h-4" />
            )}
          </button>

          <span className="h-4 w-px bg-white/15" aria-hidden="true" />

          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs min-w-0">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="text-[#A1A1AA] hover:text-white transition-colors cursor-pointer shrink-0"
            >
              Home
            </button>
            <span className="text-[#52525B]" aria-hidden="true">
              /
            </span>
            <span className="text-white font-medium truncate">{project.title}</span>
          </nav>
        </div>
      </div>

      {/* Full-Width Edge-Docked Left Sidebar + Right Content Pane */}
      <div className="flex w-full min-h-[calc(100vh-6.75rem)]">
        {/* Far-Left Edge-Docked Sidebar (Always visible side-by-side unless closed) */}
        {isSidebarOpen && (
          <aside
            id="left-docs-sidebar"
            className="w-56 sm:w-64 lg:w-72 shrink-0 bg-[#090B10] border-r border-white/[0.08]"
          >
            <div className="sticky top-[6.75rem] max-h-[calc(100vh-6.75rem)] overflow-y-auto px-3 sm:px-4 py-6">
              {renderSidebarNavigation()}
            </div>
          </aside>
        )}

        {/* Right-Hand Main Documentation Column (Shares screen side-by-side with sidebar) */}
        <div className="flex-1 min-w-0">
          {/* Product Showcase Hero Header */}
          <section
            id="introduction"
            className="bg-[#06070A] text-white border-b border-white/[0.08] scroll-mt-32"
          >
            <div className="max-w-5xl mx-auto px-5 sm:px-8 lg:px-12 pt-10 pb-14 lg:pt-12 lg:pb-16">
              <motion.div
                initial={{opacity: 0, y: 14}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
                className="max-w-4xl"
              >
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#A1A1AA] tabular-nums">
              <time dateTime={project.publishedAt}>Published {project.publishedAt}</time>
              <span aria-hidden="true">·</span>
              <span className="text-[#93C5FD]">
                {project.documentationStatus === 'verified'
                  ? 'Verified Documentation'
                  : 'Demonstration Documentation'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{project.technologies.join(' · ')}</span>
            </div>

            <h1 className="mt-4 font-display text-[clamp(2.15rem,4vw,3.5rem)] font-semibold tracking-tight leading-[1.1] text-white text-balance">
              {project.title}
            </h1>

            <p className="mt-5 text-base lg:text-lg leading-relaxed text-[#D4D4D8] max-w-3xl">
              {project.introduction}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                <span>Open on GitHub ({project.githubLabel})</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>

              {project.blockDiagrams?.length ? (
                <a
                  href="#block-diagrams"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#E4E4E7] hover:text-white border border-white/15 hover:border-white/30 rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  <span>View Architecture Diagrams</span>
                </a>
              ) : null}
            </div>
          </motion.div>

          {/* Hero Cover Photograph */}
          <motion.figure
            initial={{opacity: 0, y: 16}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1]}}
            className="mt-12"
          >
            <div className="rounded-2xl overflow-hidden border border-white/[0.1] bg-[#111318] aspect-[16/9] max-h-[540px] w-full">
              <ProjectImage
                src={project.coverImage}
                alt={project.coverAlt}
                title={project.title}
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>
            {project.coverIsRepresentative && (
              <figcaption className="mt-3 text-xs text-[#A1A1AA]">
                Representative showcase visual. {project.documentationNote}
              </figcaption>
            )}
          </motion.figure>
        </div>
      </section>

          {/* Main Technical Documentation Content */}
          <section className="max-w-5xl mx-auto px-6 lg:px-12 py-12 lg:py-16">
            {/* Transparent Documentation Notice */}
            <div className="mb-12 rounded-2xl border border-black/[0.08] bg-white px-6 py-4">
              <div className="text-sm text-[#515154]">
                <span className="font-display font-semibold text-[#1D1D1F] mr-2">
                  {project.documentationStatus === 'verified'
                    ? 'Verified Repository Documentation:'
                    : 'Demonstration Content Notice:'}
                </span>
                <span>{project.documentationNote}</span>
              </div>
            </div>

            <div className="space-y-16">
              {/* 2. Project Overview */}
              <article id="overview" className="scroll-mt-32">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                Project Overview
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#424245] max-w-3xl">
                {project.overview}
              </p>
            </article>

            {/* 3. Problem Statement */}
            {project.problemStatement && (
              <article
                id="problem-statement"
                className="scroll-mt-32 pt-12 border-t border-black/[0.06]"
              >
                <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                  Problem Statement
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#424245] max-w-3xl">
                  {project.problemStatement}
                </p>
              </article>
            )}

            {/* 4. Objectives */}
            {project.objectives && project.objectives.length > 0 && (
              <article
                id="objectives"
                className="scroll-mt-32 pt-12 border-t border-black/[0.06]"
              >
                <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                  Objectives
                </h2>
                <ul className="mt-5 space-y-3 max-w-3xl">
                  {project.objectives.map((objective, idx) => (
                    <li key={objective} className="flex items-baseline gap-4 text-base text-[#424245]">
                      <span className="font-mono text-xs text-[#2563EB] tabular-nums shrink-0">
                        0{idx + 1}.
                      </span>
                      <span className="leading-relaxed">{objective}</span>
                    </li>
                  ))}
                </ul>
              </article>
            )}

            {/* 5. Key Features */}
            {project.keyFeatures && project.keyFeatures.length > 0 && (
              <article
                id="key-features"
                className="scroll-mt-32 pt-12 border-t border-black/[0.06]"
              >
                <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                  Key Features
                </h2>
                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                  {project.keyFeatures.map((feature) => (
                    <div
                      key={feature.title}
                      className="rounded-xl border border-black/[0.07] bg-white p-6"
                    >
                      <h3 className="font-display text-base font-semibold text-[#1D1D1F]">
                        {feature.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#515154]">
                        {feature.description}
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            )}

            {/* 6. Hardware Requirements */}
            {project.hardwareRequirements && project.hardwareRequirements.length > 0 && (
              <article
                id="hardware-requirements"
                className="scroll-mt-32 pt-12 border-t border-black/[0.06]"
              >
                <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                  Hardware Requirements
                </h2>
                <div className="mt-6 rounded-xl border border-black/[0.07] bg-white divide-y divide-black/[0.06]">
                  {project.hardwareRequirements.map((req) => (
                    <div key={req.item} className="p-5 grid grid-cols-1 md:grid-cols-12 gap-3">
                      <div className="md:col-span-5 font-display text-sm font-semibold text-[#1D1D1F]">
                        {req.item}
                      </div>
                      <div className="md:col-span-7 text-sm text-[#515154] leading-relaxed">
                        {req.role}
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            )}

            {/* 7. Software Requirements */}
            {project.softwareRequirements && project.softwareRequirements.length > 0 && (
              <article
                id="software-requirements"
                className="scroll-mt-32 pt-12 border-t border-black/[0.06]"
              >
                <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                  Software Requirements
                </h2>
                <div className="mt-6 rounded-xl border border-black/[0.07] bg-white divide-y divide-black/[0.06]">
                  {project.softwareRequirements.map((req) => (
                    <div key={req.item} className="p-5 grid grid-cols-1 md:grid-cols-12 gap-3">
                      <div className="md:col-span-5 font-display text-sm font-semibold text-[#1D1D1F]">
                        {req.item}
                      </div>
                      <div className="md:col-span-7 text-sm text-[#515154] leading-relaxed">
                        {req.role}
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            )}

            {/* 8. Technology Stack */}
            {project.technologyStack && project.technologyStack.length > 0 && (
              <article
                id="technology-stack"
                className="scroll-mt-32 pt-12 border-t border-black/[0.06]"
              >
                <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                  Technology Stack
                </h2>
                <div className="mt-6 space-y-4">
                  {project.technologyStack.map((layer) => (
                    <div
                      key={layer.layer}
                      className="rounded-xl border border-black/[0.07] bg-white p-6"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                        <h3 className="font-display text-base font-semibold text-[#1D1D1F]">
                          {layer.layer}
                        </h3>
                        <p className="font-mono text-xs text-[#2563EB]">
                          {layer.tools.join(' · ')}
                        </p>
                      </div>
                      <p className="mt-2.5 text-sm text-[#515154] leading-relaxed">
                        {layer.rationale}
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            )}

            {/* 9. System Architecture */}
            {project.systemArchitecture && (
              <article
                id="system-architecture"
                className="scroll-mt-32 pt-12 border-t border-black/[0.06]"
              >
                <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                  System Architecture
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#424245] max-w-3xl">
                  {project.systemArchitecture.summary}
                </p>
                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                  {project.systemArchitecture.components.map((comp) => (
                    <div
                      key={comp.name}
                      className="rounded-xl border border-black/[0.07] bg-white p-5"
                    >
                      <h3 className="font-display text-sm font-semibold text-[#1D1D1F]">
                        {comp.name}
                      </h3>
                      <p className="mt-2 text-sm text-[#515154] leading-relaxed">
                        {comp.responsibility}
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            )}

            {/* 10. Block Diagrams */}
            {project.blockDiagrams && project.blockDiagrams.length > 0 && (
              <article
                id="block-diagrams"
                className="scroll-mt-32 pt-12 border-t border-black/[0.06]"
              >
                <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                  Block Diagrams
                </h2>
                <div className="mt-6 space-y-8">
                  {project.blockDiagrams.map((diagram) => (
                    <figure
                      key={diagram.id}
                      className="rounded-2xl border border-black/[0.08] bg-white p-5 sm:p-6"
                    >
                      <h3 className="font-display text-base font-semibold text-[#1D1D1F] mb-4">
                        {diagram.title}
                      </h3>
                      <div className="rounded-xl overflow-hidden border border-black/[0.06]">
                        <ProjectDiagram diagramKey={diagram.diagramKey} />
                      </div>
                      <figcaption className="mt-3 text-xs text-[#6E6E73] leading-relaxed">
                        {diagram.caption}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </article>
            )}

            {/* 11. Working Principle */}
            {project.workingPrinciple && (
              <article
                id="working-principle"
                className="scroll-mt-32 pt-12 border-t border-black/[0.06]"
              >
                <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                  Working Principle
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#424245] max-w-3xl">
                  {project.workingPrinciple}
                </p>
              </article>
            )}

            {/* 12. Methodology */}
            {project.methodology && project.methodology.length > 0 && (
              <article
                id="methodology"
                className="scroll-mt-32 pt-12 border-t border-black/[0.06]"
              >
                <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                  Methodology
                </h2>
                <div className="mt-6 space-y-4">
                  {project.methodology.map((item) => (
                    <div
                      key={item.phase}
                      className="rounded-xl border border-black/[0.07] bg-white p-6"
                    >
                      <h3 className="font-display text-base font-semibold text-[#1D1D1F]">
                        {item.phase}
                      </h3>
                      <p className="mt-2 text-sm text-[#515154] leading-relaxed">
                        {item.summary}
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            )}

            {/* 13. Hardware Implementation */}
            {project.hardwareImplementation && (
              <article
                id="hardware-implementation"
                className="scroll-mt-32 pt-12 border-t border-black/[0.06]"
              >
                <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                  Hardware Implementation
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#424245] max-w-3xl">
                  {project.hardwareImplementation}
                </p>
              </article>
            )}

            {/* 14. Software Implementation */}
            {project.softwareImplementation && (
              <article
                id="software-implementation"
                className="scroll-mt-32 pt-12 border-t border-black/[0.06]"
              >
                <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                  Software Implementation
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#424245] max-w-3xl">
                  {project.softwareImplementation}
                </p>
              </article>
            )}

            {/* 15. Results and Testing */}
            {project.resultsAndTesting && (
              <article
                id="results-testing"
                className="scroll-mt-32 pt-12 border-t border-black/[0.06]"
              >
                <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                  Results and Testing
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#515154] max-w-3xl">
                  {project.resultsAndTesting.summary}
                </p>

                <div className="mt-6 rounded-xl border border-black/[0.07] bg-white overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-black/[0.07] bg-[#F5F5F7]/70 text-xs font-medium text-[#515154]">
                        <th className="py-3.5 px-5">Test Scenario</th>
                        <th className="py-3.5 px-5">Verification Method</th>
                        <th className="py-3.5 px-5">Observed Behavior</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/[0.06]">
                      {project.resultsAndTesting.scenarios.map((row) => (
                        <tr key={row.testCase}>
                          <td className="py-4 px-5 font-medium text-[#1D1D1F] align-top">
                            {row.testCase}
                          </td>
                          <td className="py-4 px-5 text-[#515154] align-top">
                            {row.verificationMethod}
                          </td>
                          <td className="py-4 px-5 text-[#424245] align-top">
                            {row.observation}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </article>
            )}

            {/* 16. Project Photographs & Screenshots */}
            {project.gallery && project.gallery.length > 0 && (
              <article
                id="photographs"
                className="scroll-mt-32 pt-12 border-t border-black/[0.06]"
              >
                <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                  Project Photographs and Screenshots
                </h2>
                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                  {project.gallery.map((item) => (
                    <figure
                      key={item.src}
                      className="group rounded-2xl border border-black/[0.07] bg-white overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setLightboxItem(item)}
                        className="relative block w-full aspect-[16/10] bg-[#14161B] overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                        aria-label={`Open full preview of ${item.caption}`}
                      >
                        <ProjectImage
                          src={item.src}
                          alt={item.alt}
                          title={project.title}
                          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />
                        <span className="absolute right-3 bottom-3 inline-flex items-center justify-center w-8 h-8 rounded-lg bg-black/65 text-white opacity-90 group-hover:opacity-100 transition-opacity">
                          <Maximize2 className="w-4 h-4" />
                        </span>
                      </button>
                      <figcaption className="p-4 text-xs text-[#515154] leading-relaxed">
                        {item.caption}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </article>
            )}

            {/* 17. Demonstration Videos (Rendered only when available) */}
            {project.demonstrationVideos && project.demonstrationVideos.length > 0 && (
              <article
                id="demonstration-videos"
                className="scroll-mt-32 pt-12 border-t border-black/[0.06]"
              >
                <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                  Demonstration Videos
                </h2>
                <div className="mt-6 space-y-6">
                  {project.demonstrationVideos.map((video) => (
                    <div
                      key={video.title}
                      className="rounded-2xl border border-black/[0.07] bg-white p-6"
                    >
                      <h3 className="font-display text-base font-semibold text-[#1D1D1F]">
                        {video.title}
                      </h3>
                      <p className="mt-2 text-sm text-[#515154]">{video.description}</p>
                      {video.videoUrl && (
                        <video controls className="mt-4 w-full rounded-xl">
                          <source src={video.videoUrl} />
                        </video>
                      )}
                    </div>
                  ))}
                </div>
              </article>
            )}

            {/* 18. Future Scope */}
            {project.futureScope && project.futureScope.length > 0 && (
              <article
                id="future-scope"
                className="scroll-mt-32 pt-12 border-t border-black/[0.06]"
              >
                <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                  Future Scope
                </h2>
                <ul className="mt-5 space-y-3 max-w-3xl">
                  {project.futureScope.map((item, idx) => (
                    <li key={item} className="flex items-baseline gap-4 text-base text-[#424245]">
                      <span className="font-mono text-xs text-[#6E6E73] tabular-nums shrink-0">
                        0{idx + 1}.
                      </span>
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            )}

            {/* 19. References and Resources */}
            {project.references && project.references.length > 0 && (
              <article
                id="references"
                className="scroll-mt-32 pt-12 border-t border-black/[0.06]"
              >
                <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                  References and Resources
                </h2>
                <ul className="mt-5 divide-y divide-black/[0.06] rounded-xl border border-black/[0.07] bg-white">
                  {project.references.map((ref) => (
                    <li
                      key={ref.title}
                      className="p-4 px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <p className="text-sm font-medium text-[#1D1D1F]">{ref.title}</p>
                        <p className="text-xs text-[#6E6E73] mt-0.5">{ref.source}</p>
                      </div>
                      {ref.url && (
                        <a
                          href={ref.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap shrink-0"
                        >
                          <span>Open resource</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </article>
            )}

            {/* 20. GitHub Repository Section */}
            <article
              id="repository"
              className="scroll-mt-32 pt-12 border-t border-black/[0.06]"
            >
              <div className="rounded-2xl bg-[#09090D] text-white p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                  <p className="text-xs font-mono text-[#93C5FD]">Source Code &amp; Releases</p>
                  <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight">
                    Access Repository on GitHub
                  </h2>
                  <p className="mt-2 text-sm text-[#A1A1AA] max-w-xl">
                    Inspect source files, commits, and documentation for {project.title} in its
                    dedicated repository.
                  </p>
                </div>

                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#09090D] bg-white hover:bg-[#E4E4E7] rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{project.githubLabel}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </article>

            {/* Explore Other Projects */}
            {otherProjects.length > 0 && (
              <div className="pt-12 border-t border-black/[0.06]">
                <h2 className="font-display text-lg font-semibold text-[#1D1D1F] mb-5">
                  More Projects in ProjectHub
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {otherProjects.map((other) => (
                    <Link
                      key={other.id}
                      to={`/projects/${other.slug}`}
                      className="group rounded-xl border border-black/[0.07] bg-white p-5 hover:border-[#2563EB]/40 transition-colors flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <p className="font-display text-base font-semibold text-[#1D1D1F] group-hover:text-[#2563EB] transition-colors truncate">
                          {other.title}
                        </p>
                        <p className="mt-1 text-xs font-mono text-[#6E6E73] truncate">
                          {other.technologies.slice(0, 3).join(' · ')}
                        </p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#6E6E73] group-hover:text-[#2563EB] shrink-0 transition-transform group-hover:translate-x-1" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
            </div>
          </section>
        </div>
      </div>

      {/* Fullscreen Image Lightbox */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.18}}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-6"
            role="dialog"
            aria-modal="true"
            aria-label={lightboxItem.caption}
            onClick={() => setLightboxItem(null)}
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              aria-label="Close image preview"
              className="absolute top-6 right-6 w-11 h-11 rounded-xl bg-white/10 hover:bg-white/20 text-white inline-flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div
              className="max-w-5xl w-full"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="rounded-2xl overflow-hidden bg-[#111318] border border-white/10 max-h-[78vh]">
                <ProjectImage
                  src={lightboxItem.src}
                  alt={lightboxItem.alt}
                  title={project.title}
                  className="w-full h-full max-h-[78vh] object-contain"
                />
              </div>
              <p className="mt-4 text-sm text-[#E4E4E7] text-center">{lightboxItem.caption}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
