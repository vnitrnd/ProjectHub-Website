import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Link, useNavigate, useParams, useSearchParams} from 'react-router-dom';
import {AnimatePresence, motion} from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileDown,
  FileText,
  Home,
  Maximize2,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  X,
} from 'lucide-react';
import {projectService} from '../data/projectService';
import {DocHeading, DocumentationChapter, ProjectMediaItem} from '../types/project';
import {resolveProjectAsset} from '../utils/markdown';
import {ProjectImage} from '../components/ProjectImage';
import {MarkdownRenderer} from '../components/MarkdownRenderer';
import {SeoHead} from '../components/SeoHead';
import {NotFoundPage} from './NotFoundPage';

// Side-by-side sidebar on desktop (>=1024px) and landscape tablets/phones (>=768px landscape);
// Slide-in viewport overlay drawer on mobile & portrait viewports (e.g. 360x800, 390x844, 768x1024).
const SIDE_BY_SIDE_MEDIA_QUERY =
  '(min-width: 1024px), (min-width: 768px) and (orientation: landscape)';

function getMatchesSideBySide(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return true;
  }
  return window.matchMedia(SIDE_BY_SIDE_MEDIA_QUERY).matches;
}

export function ProjectDetailPage() {
  const {slug} = useParams<{slug: string}>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const project = useMemo(
    () => (slug ? projectService.getProjectBySlug(slug) : undefined),
    [slug]
  );

  const [isSideBySide, setIsSideBySide] = useState<boolean>(getMatchesSideBySide);
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState<boolean>(true);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState<boolean>(false);

  const [docSearch, setDocSearch] = useState('');
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>({});
  const [externalChapters, setExternalChapters] = useState<DocumentationChapter[]>([]);
  const [pendingScrollId, setPendingScrollId] = useState<string | null>(null);
  const [activeHeadingId, setActiveHeadingId] = useState<string>('');
  const [lightboxItem, setLightboxItem] = useState<{
    src: string;
    alt: string;
    caption?: string;
  } | null>(null);

  const prevViewKeyRef = useRef<string | null>(null);

  // Sync layout mode with CSS media query across desktop, tablet portrait, mobile portrait & mobile landscape
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia(SIDE_BY_SIDE_MEDIA_QUERY);
    const updateMode = () => {
      const matches = mql.matches;
      setIsSideBySide(matches);
      if (matches) {
        setIsMobileDrawerOpen(false);
      }
    };
    updateMode();
    mql.addEventListener('change', updateMode);
    return () => mql.removeEventListener('change', updateMode);
  }, []);

  // Fetch optional remote GitHub documentation sources if configured
  useEffect(() => {
    let cancelled = false;
    setExternalChapters([]);

    if (project?.externalDocs?.files?.length) {
      projectService.loadExternalChapters(project).then((loaded) => {
        if (!cancelled) {
          setExternalChapters(loaded);
        }
      });
    }

    return () => {
      cancelled = true;
    };
  }, [project]);

  const allChapters = useMemo(() => {
    if (!project) return [];
    const seen = new Set<string>();
    const combined: DocumentationChapter[] = [];
    for (const ch of [...project.chapters, ...externalChapters]) {
      if (!seen.has(ch.slug)) {
        seen.add(ch.slug);
        combined.push(ch);
      }
    }
    return combined;
  }, [project, externalChapters]);

  const requestedDocParam = searchParams.get('doc');
  const activeChapter = useMemo(() => {
    if (!requestedDocParam || requestedDocParam === 'overview') return null;
    return allChapters.find((ch) => ch.slug === requestedDocParam) ?? null;
  }, [allChapters, requestedDocParam]);

  const activeChapterIndex = useMemo(() => {
    if (!activeChapter) return -1;
    return allChapters.findIndex((ch) => ch.slug === activeChapter.slug);
  }, [allChapters, activeChapter]);

  const prevChapter = activeChapterIndex > 0 ? allChapters[activeChapterIndex - 1] : null;
  const nextChapter =
    activeChapterIndex !== -1 && activeChapterIndex < allChapters.length - 1
      ? allChapters[activeChapterIndex + 1]
      : null;

  const otherProjects = useMemo(() => {
    if (!project) return [];
    return projectService.getAllProjects().filter((item) => item.id !== project.id);
  }, [project]);

  // Resolved gallery items for lightbox navigation
  const resolvedGalleryItems = useMemo(() => {
    if (!project?.gallery?.length) return [];
    return project.gallery
      .map((item) => {
        const resolved = resolveProjectAsset(item.src, project.assetMap);
        if (!resolved) return null;
        return {
          src: resolved,
          alt: item.alt,
          caption: item.caption,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [project]);

  const activeLightboxIndex = useMemo(() => {
    if (!lightboxItem) return -1;
    return resolvedGalleryItems.findIndex((item) => item.src === lightboxItem.src);
  }, [lightboxItem, resolvedGalleryItems]);

  // Reset search/state when changing project slug
  useEffect(() => {
    setDocSearch('');
    setExpandedChapters({});
    setPendingScrollId(null);
    setIsMobileDrawerOpen(false);
    prevViewKeyRef.current = null;
    window.scrollTo({top: 0, behavior: 'auto'});
  }, [slug]);

  // Auto-expand active chapter subsections in sidebar
  useEffect(() => {
    if (activeChapter) {
      setExpandedChapters((prev) => ({
        ...prev,
        [activeChapter.slug]: true,
      }));
    }
  }, [activeChapter]);

  // Scroll to target subsection or top ONLY when the active chapter/overview actually changes
  useEffect(() => {
    if (pendingScrollId) {
      const targetId = pendingScrollId;
      const timer = window.setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({behavior: 'smooth', block: 'start'});
          setActiveHeadingId(targetId);
        }
        setPendingScrollId(null);
      }, 80);
      return () => window.clearTimeout(timer);
    }

    const currentViewKey = `${slug ?? ''}::${activeChapter?.slug ?? 'overview'}`;
    if (prevViewKeyRef.current !== null && prevViewKeyRef.current !== currentViewKey) {
      window.scrollTo({top: 0, behavior: 'auto'});
    }
    prevViewKeyRef.current = currentViewKey;
  }, [slug, activeChapter?.slug, pendingScrollId]);

  // Close mobile drawer on Escape without altering page scroll
  useEffect(() => {
    if (!isMobileDrawerOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMobileDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileDrawerOpen]);

  // Keyboard navigation & Escape in lightbox
  useEffect(() => {
    if (!lightboxItem) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightboxItem(null);
      } else if (
        event.key === 'ArrowRight' &&
        activeLightboxIndex !== -1 &&
        activeLightboxIndex < resolvedGalleryItems.length - 1
      ) {
        setLightboxItem(resolvedGalleryItems[activeLightboxIndex + 1]);
      } else if (event.key === 'ArrowLeft' && activeLightboxIndex > 0) {
        setLightboxItem(resolvedGalleryItems[activeLightboxIndex - 1]);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxItem, activeLightboxIndex, resolvedGalleryItems]);

  // Right-sidebar Table of Contents headings for the current active view
  const rightTocHeadings = useMemo<DocHeading[]>(() => {
    if (!project) return [];
    if (activeChapter) {
      return activeChapter.headings;
    }

    const headings: DocHeading[] = [...project.overviewHeadings];
    if (project.keyFeatures?.length) {
      headings.push({id: 'showcase-features', text: 'Key Features', level: 2});
    }
    if (project.technologies.length) {
      headings.push({id: 'showcase-stack', text: 'Technology Stack', level: 2});
    }
    if (project.architectureSummary || project.architectureDiagram) {
      headings.push({id: 'showcase-architecture', text: 'System Architecture', level: 2});
    }
    if (project.gallery?.length) {
      headings.push({id: 'showcase-gallery', text: 'Screenshots & Visuals', level: 2});
    }
    if (project.videos?.length) {
      headings.push({id: 'showcase-videos', text: 'Demonstration Videos', level: 2});
    }
    if (project.downloads?.length) {
      headings.push({id: 'showcase-downloads', text: 'Downloadable Documents', level: 2});
    }
    return headings;
  }, [project, activeChapter]);

  // Highlight active heading on scroll
  useEffect(() => {
    if (!rightTocHeadings.length) {
      setActiveHeadingId('');
      return;
    }
    setActiveHeadingId(rightTocHeadings[0].id);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible?.target.id) {
          setActiveHeadingId(visible.target.id);
        }
      },
      {rootMargin: '-18% 0px -70% 0px', threshold: 0}
    );

    rightTocHeadings.forEach((heading) => {
      const el = document.getElementById(heading.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [rightTocHeadings]);

  // Filter chapters & subsections in left sidebar
  const filteredSidebarChapters = useMemo(() => {
    const q = docSearch.trim().toLowerCase();
    if (!q) {
      return allChapters.map((ch) => ({
        chapter: ch,
        matchingHeadings: ch.headings,
        forceExpanded: false,
      }));
    }

    return allChapters
      .map((ch) => {
        const titleMatches = ch.title.toLowerCase().includes(q);
        const headingMatches = ch.headings.filter((h) => h.text.toLowerCase().includes(q));
        if (!titleMatches && headingMatches.length === 0) return null;
        return {
          chapter: ch,
          matchingHeadings:
            titleMatches && headingMatches.length === 0 ? ch.headings : headingMatches,
          forceExpanded: headingMatches.length > 0,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [allChapters, docSearch]);

  const selectOverview = useCallback(() => {
    setSearchParams({});
    setPendingScrollId(null);
    setIsMobileDrawerOpen(false);
  }, [setSearchParams]);

  const selectChapter = useCallback(
    (chapterSlug: string, headingId?: string) => {
      setSearchParams({doc: chapterSlug});
      setPendingScrollId(headingId ?? null);
      if (headingId && activeChapter?.slug === chapterSlug) {
        const el = document.getElementById(headingId);
        if (el) {
          el.scrollIntoView({behavior: 'smooth', block: 'start'});
          setActiveHeadingId(headingId);
          setPendingScrollId(null);
        }
      }
      setIsMobileDrawerOpen(false);
    },
    [activeChapter?.slug, setSearchParams]
  );

  const handleMarkdownDocLink = useCallback(
    (rawTarget: string) => {
      const [filePart, hashPart] = rawTarget.split('#');
      const normalizedFile = filePart.split('/').pop()?.toLowerCase() ?? '';
      const matched = allChapters.find(
        (ch) =>
          ch.fileName.toLowerCase() === normalizedFile ||
          ch.slug.toLowerCase() === normalizedFile.replace(/\.md$/i, '')
      );
      if (matched) {
        selectChapter(matched.slug, hashPart || undefined);
      }
    },
    [allChapters, selectChapter]
  );

  const toggleChapterExpanded = (chapterSlug: string) => {
    setExpandedChapters((prev) => ({
      ...prev,
      [chapterSlug]: !prev[chapterSlug],
    }));
  };

  const handleToggleSidebar = () => {
    if (isSideBySide) {
      setIsDesktopSidebarOpen((prev) => !prev);
    } else {
      setIsMobileDrawerOpen((prev) => !prev);
    }
  };

  if (!project) {
    return <NotFoundPage requestedSlug={slug} />;
  }

  const isSidebarCurrentlyOpen = isSideBySide ? isDesktopSidebarOpen : isMobileDrawerOpen;
  const resolvedHeroImage = resolveProjectAsset(project.heroImage, project.assetMap);
  const resolvedArchDiagram = resolveProjectAsset(
    project.architectureDiagram?.src,
    project.assetMap
  );
  const resolvedHeroVideo = resolveProjectAsset(project.heroVideo?.src, project.assetMap);

  const openMediaLightbox = (item: ProjectMediaItem) => {
    const resolved = resolveProjectAsset(item.src, project.assetMap);
    if (!resolved) return;
    setLightboxItem({
      src: resolved,
      alt: item.alt,
      caption: item.caption,
    });
  };

  const renderLeftSidebarBody = (showMobileCloseHeader: boolean) => (
    <div className="flex flex-col h-full">
      {showMobileCloseHeader && (
        <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-white/[0.08]">
          <span className="text-xs font-mono text-[#93C5FD]">Documentation Menu</span>
          <button
            type="button"
            onClick={() => setIsMobileDrawerOpen(false)}
            aria-label="Close documentation sidebar"
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-lg text-[#CBD5E1] hover:text-white hover:bg-white/[0.08] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Project Title & Repo Link */}
      <div className="px-2 pb-4 border-b border-white/[0.08]">
        <p className="font-display text-sm font-semibold text-white leading-snug">
          {project.title}
        </p>
        <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] font-mono text-[#94A3B8]">
          <span>{allChapters.length} Doc Chapters</span>
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-0.5 text-[#93C5FD] hover:text-white transition-colors py-1"
          >
            <span>GitHub</span>
            <ArrowUpRight className="w-3 h-3" />
          </a>
        </div>

        {/* Documentation Search Input */}
        <div className="relative mt-3.5">
          <label htmlFor={`project-doc-search-${showMobileCloseHeader ? 'drawer' : 'side'}`} className="sr-only">
            Search project documentation
          </label>
          <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id={`project-doc-search-${showMobileCloseHeader ? 'drawer' : 'side'}`}
            type="search"
            value={docSearch}
            onChange={(e) => setDocSearch(e.target.value)}
            placeholder="Search sections..."
            className="w-full h-10 sm:h-8 pl-8 pr-8 rounded-lg bg-white/[0.06] border border-white/10 text-xs text-white placeholder:text-[#94A3B8] focus:outline-none focus:border-[#3B82F6]"
          />
          {docSearch && (
            <button
              type="button"
              onClick={() => setDocSearch('')}
              aria-label="Clear documentation search"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 inline-flex items-center justify-center text-[#94A3B8] hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Overview Entry + Dynamic Chapter Index */}
      <nav aria-label="Project documentation chapters" className="py-3 space-y-1">
        <button
          type="button"
          onClick={selectOverview}
          className={`w-full flex items-center gap-2.5 min-h-[40px] px-2.5 py-2 rounded-lg text-left text-[13px] transition-colors cursor-pointer ${
            activeChapter === null
              ? 'bg-[#2563EB]/20 text-[#93C5FD] font-medium'
              : 'text-[#D4D4D8] hover:text-white hover:bg-white/[0.05]'
          }`}
        >
          <Home className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Showcase Overview</span>
        </button>

        <div className="pt-2 mt-2 border-t border-white/[0.08] space-y-0.5">
          {filteredSidebarChapters.length > 0 ? (
            filteredSidebarChapters.map(({chapter, matchingHeadings, forceExpanded}) => {
              const isActive = activeChapter?.slug === chapter.slug;
              const isExpanded = forceExpanded || Boolean(expandedChapters[chapter.slug]);
              const hasSubsections = matchingHeadings.length > 0;

              return (
                <div key={chapter.slug} className="space-y-0.5">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => selectChapter(chapter.slug)}
                      className={`flex-1 min-w-0 flex items-center gap-2 min-h-[38px] px-2.5 py-1.5 rounded-lg text-left text-[13px] transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#2563EB]/20 text-[#93C5FD] font-medium'
                          : 'text-[#A1A1AA] hover:text-white hover:bg-white/[0.05]'
                      }`}
                    >
                      <FileText
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isActive ? 'text-[#60A5FA]' : 'text-[#64748B]'
                        }`}
                      />
                      <span className="truncate">{chapter.title}</span>
                    </button>

                    {hasSubsections && (
                      <button
                        type="button"
                        onClick={() => toggleChapterExpanded(chapter.slug)}
                        aria-label={
                          isExpanded
                            ? `Collapse subsections for ${chapter.title}`
                            : `Expand subsections for ${chapter.title}`
                        }
                        aria-expanded={isExpanded}
                        className="w-9 h-9 sm:w-7 sm:h-7 inline-flex items-center justify-center rounded-md text-[#94A3B8] hover:text-white hover:bg-white/[0.06] cursor-pointer shrink-0"
                      >
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-150 ${
                            isExpanded ? '' : '-rotate-90'
                          }`}
                        />
                      </button>
                    )}
                  </div>

                  {hasSubsections && isExpanded && (
                    <ul className="ml-4 pl-2.5 border-l border-white/[0.1] space-y-0.5 py-1">
                      {matchingHeadings.map((heading) => {
                        const isHeadingActive = isActive && activeHeadingId === heading.id;
                        return (
                          <li key={heading.id}>
                            <button
                              type="button"
                              onClick={() => selectChapter(chapter.slug, heading.id)}
                              className={`w-full text-left py-1.5 sm:py-1 px-2 rounded text-xs transition-colors cursor-pointer truncate ${
                                heading.level === 3 ? 'pl-4' : ''
                              } ${
                                isHeadingActive
                                  ? 'text-[#93C5FD] bg-white/[0.05] font-medium'
                                  : 'text-[#94A3B8] hover:text-white hover:bg-white/[0.04]'
                              }`}
                            >
                              {heading.text}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })
          ) : (
            <p className="px-2.5 py-3 text-xs text-[#94A3B8]">
              No matching chapters or subsections.
            </p>
          )}
        </div>
      </nav>
    </div>
  );

  return (
    <main className="bg-[#FBFBFD] text-[#1D1D1F] overflow-x-clip">
      <SeoHead
        title={
          activeChapter
            ? `${activeChapter.title} · ${project.title} — ProjectHub`
            : `${project.title} — ProjectHub`
        }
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

      {/* Sticky Sub-Header with Sidebar Toggle, Breadcrumb, and Quick Mode Switch */}
      <div className="docs-subheader-sticky sticky top-16 z-30 w-full bg-[#090B10] border-b border-white/[0.08] text-[#E4E4E7]">
        <div className="px-3 sm:px-6 h-11 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={handleToggleSidebar}
              aria-label={
                isSidebarCurrentlyOpen
                  ? 'Collapse documentation sidebar'
                  : 'Open documentation sidebar'
              }
              aria-expanded={isSidebarCurrentlyOpen}
              aria-controls="left-docs-sidebar"
              className="inline-flex h-9 px-2 sm:w-8 sm:h-8 sm:px-0 items-center justify-center gap-1.5 rounded-md text-[#CBD5E1] hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
            >
              {isSidebarCurrentlyOpen ? (
                <PanelLeftClose className="w-4 h-4" />
              ) : (
                <PanelLeftOpen className="w-4 h-4" />
              )}
              {!isSideBySide && <span className="text-xs font-medium">Docs</span>}
            </button>

            <span className="h-4 w-px bg-white/15 shrink-0" aria-hidden="true" />

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 sm:gap-2 text-xs min-w-0">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="text-[#A1A1AA] hover:text-white transition-colors cursor-pointer shrink-0"
              >
                Home
              </button>
              <span className="text-[#52525B] shrink-0" aria-hidden="true">
                /
              </span>
              <button
                type="button"
                onClick={selectOverview}
                className={`truncate cursor-pointer transition-colors ${
                  activeChapter ? 'text-[#A1A1AA] hover:text-white' : 'text-white font-medium'
                }`}
              >
                {project.title}
              </button>
              {activeChapter && (
                <>
                  <span className="text-[#52525B] shrink-0 hidden sm:inline" aria-hidden="true">
                    /
                  </span>
                  <span className="text-white font-medium truncate hidden sm:inline">
                    {activeChapter.title}
                  </span>
                </>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 text-xs shrink-0">
            {activeChapter ? (
              <button
                type="button"
                onClick={selectOverview}
                className="hidden sm:inline text-[#93C5FD] hover:text-white transition-colors cursor-pointer"
              >
                Showcase Overview
              </button>
            ) : (
              allChapters.length > 0 && (
                <button
                  type="button"
                  onClick={() => selectChapter(allChapters[0].slug)}
                  className="hidden sm:inline text-[#93C5FD] hover:text-white transition-colors cursor-pointer"
                >
                  Explore Docs
                </button>
              )
            )}
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#CBD5E1] hover:text-white transition-colors py-1"
            >
              <span className="hidden xs:inline sm:inline">Repository</span>
              <span className="sm:hidden">Repo</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Mobile & Portrait Slide-In Overlay Drawer (Anchored to visible viewport, never pushes docs down) */}
      <AnimatePresence>
        {!isSideBySide && isMobileDrawerOpen && (
          <>
            <motion.div
              initial={{opacity: 0}}
              animate={{opacity: 1}}
              exit={{opacity: 0}}
              transition={{duration: 0.18}}
              onClick={() => setIsMobileDrawerOpen(false)}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px]"
              aria-hidden="true"
            />
            <motion.aside
              id="left-docs-sidebar"
              role="dialog"
              aria-modal="true"
              aria-label="Documentation chapters"
              initial={{x: '-100%'}}
              animate={{x: 0}}
              exit={{x: '-100%'}}
              transition={{duration: 0.22, ease: [0.16, 1, 0.3, 1]}}
              className="fixed inset-y-0 left-0 z-50 w-[min(86vw,320px)] bg-[#090B10] border-r border-white/[0.12] shadow-2xl flex flex-col"
            >
              <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4">
                {renderLeftSidebarBody(true)}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Responsive Shell: Side-by-Side on Desktop & Landscape, Single-Column + Overlay Drawer on Mobile & Portrait */}
      <div className="flex w-full min-h-[calc(100vh-6.75rem)]">
        {/* Desktop & Landscape Tablet Side-by-Side Sidebar */}
        {isSideBySide && isDesktopSidebarOpen && (
          <aside
            id="left-docs-sidebar"
            className="w-60 lg:w-72 shrink-0 bg-[#090B10] border-r border-white/[0.08]"
          >
            <div className="sticky top-[6.75rem] h-[calc(100vh-6.75rem)] overflow-y-auto overscroll-contain px-3.5 py-5">
              {renderLeftSidebarBody(false)}
            </div>
          </aside>
        )}

        {/* Centre + Right Content Area */}
        <div className="flex-1 min-w-0">
          {activeChapter === null ? (
            <>
              {/* Project Showcase Hero Header */}
              <section className="bg-[#06070A] text-white border-b border-white/[0.08]">
                <div className="max-w-5xl mx-auto px-4 sm:px-8 lg:px-12 pt-8 pb-12 sm:pt-10 sm:pb-14 lg:pt-12 lg:pb-16">
                  <motion.div
                    initial={{opacity: 0, y: 12}}
                    animate={{opacity: 1, y: 0}}
                    transition={{duration: 0.4, ease: [0.16, 1, 0.3, 1]}}
                    className="max-w-4xl"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#A1A1AA] tabular-nums">
                      <time dateTime={project.publishedAt}>Published {project.publishedAt}</time>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#93C5FD]">
                        {allChapters.length} Documentation Chapters
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{project.technologies.join(' · ')}</span>
                    </div>

                    <h1 className="mt-4 font-display text-[clamp(1.85rem,4vw,3.25rem)] font-semibold tracking-tight leading-[1.12] text-white text-balance">
                      {project.title}
                    </h1>

                    <p className="mt-4 sm:mt-5 text-base lg:text-lg leading-relaxed text-[#D4D4D8] max-w-3xl">
                      {project.tagline || project.shortDescription}
                    </p>

                    <div className="mt-7 sm:mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
                      {allChapters.length > 0 && (
                        <button
                          type="button"
                          onClick={() => selectChapter(allChapters[0].slug)}
                          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <BookOpen className="w-4 h-4" />
                          <span>Explore Documentation</span>
                        </button>
                      )}

                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-medium text-[#E4E4E7] hover:text-white border border-white/15 hover:border-white/30 rounded-xl transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>
                          GitHub ({project.githubLabel || project.githubUrl.replace('https://', '')})
                        </span>
                        <ArrowUpRight className="w-4 h-4" />
                      </a>
                    </div>
                  </motion.div>

                  {/* Hero Video or Hero Image */}
                  {resolvedHeroVideo || project.heroVideo?.embedUrl ? (
                    <div className="mt-9 sm:mt-10 rounded-2xl overflow-hidden border border-white/[0.1] bg-[#111318]">
                      {resolvedHeroVideo ? (
                        <video controls className="w-full max-h-[520px] bg-black">
                          <source src={resolvedHeroVideo} />
                        </video>
                      ) : (
                        <iframe
                          src={project.heroVideo?.embedUrl}
                          title={project.heroVideo?.title ?? project.title}
                          className="w-full aspect-[16/9]"
                          allowFullScreen
                        />
                      )}
                    </div>
                  ) : resolvedHeroImage ? (
                    <figure className="mt-9 sm:mt-10">
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxItem({
                            src: resolvedHeroImage,
                            alt: project.heroAlt ?? project.title,
                            caption: project.heroAlt,
                          })
                        }
                        className="group relative block w-full rounded-2xl overflow-hidden border border-white/[0.1] bg-[#111318] aspect-[16/9] max-h-[500px] cursor-zoom-in"
                      >
                        <ProjectImage
                          src={resolvedHeroImage}
                          alt={project.heroAlt ?? project.title}
                          title={project.title}
                          loading="eager"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                        />
                        <span className="absolute right-3 bottom-3 inline-flex items-center justify-center w-9 h-9 rounded-lg bg-black/65 text-white">
                          <Maximize2 className="w-4 h-4" />
                        </span>
                      </button>
                      {project.heroAlt && (
                        <figcaption className="mt-3 text-xs text-[#A1A1AA]">
                          {project.heroAlt}
                        </figcaption>
                      )}
                    </figure>
                  ) : null}
                </div>
              </section>

              {/* Showcase Body + Optional Right Table of Contents */}
              <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-10 sm:py-12 lg:py-16 flex items-start gap-12">
                <div className="flex-1 min-w-0 max-w-4xl space-y-12 sm:space-y-14">
                  {/* Overview Markdown */}
                  {project.overviewMarkdown && (
                    <section aria-label="Project overview">
                      <MarkdownRenderer
                        content={project.overviewMarkdown}
                        assetMap={project.assetMap}
                        onSelectDoc={handleMarkdownDocLink}
                        onImageClick={setLightboxItem}
                      />
                    </section>
                  )}

                  {/* Key Features */}
                  {project.keyFeatures && project.keyFeatures.length > 0 && (
                    <section
                      id="showcase-features"
                      className="scroll-mt-32 pt-10 border-t border-black/[0.06]"
                    >
                      <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                        Key Features
                      </h2>
                      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                        {project.keyFeatures.map((feature) => (
                          <div
                            key={feature.title}
                            className="rounded-xl border border-black/[0.07] bg-white p-5 sm:p-6"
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
                    </section>
                  )}

                  {/* Technology Stack */}
                  {project.technologies.length > 0 && (
                    <section
                      id="showcase-stack"
                      className="scroll-mt-32 pt-10 border-t border-black/[0.06]"
                    >
                      <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                        Technology Stack
                      </h2>
                      <p className="mt-4 font-mono text-sm text-[#2563EB] leading-relaxed">
                        {project.technologies.join(' · ')}
                      </p>
                    </section>
                  )}

                  {/* System Architecture Preview */}
                  {(project.architectureSummary || resolvedArchDiagram) && (
                    <section
                      id="showcase-architecture"
                      className="scroll-mt-32 pt-10 border-t border-black/[0.06]"
                    >
                      <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                        System Architecture Preview
                      </h2>
                      {project.architectureSummary && (
                        <p className="mt-4 text-base leading-relaxed text-[#424245]">
                          {project.architectureSummary}
                        </p>
                      )}
                      {resolvedArchDiagram && project.architectureDiagram && (
                        <figure className="mt-6 rounded-2xl border border-black/[0.08] bg-white p-3 sm:p-6">
                          <button
                            type="button"
                            onClick={() => openMediaLightbox(project.architectureDiagram!)}
                            className="group relative block w-full overflow-hidden rounded-xl border border-black/[0.06] bg-white cursor-zoom-in"
                          >
                            <img
                              src={resolvedArchDiagram}
                              alt={project.architectureDiagram.alt}
                              referrerPolicy="no-referrer"
                              className="w-full h-auto"
                            />
                            <span className="absolute right-3 bottom-3 inline-flex items-center justify-center w-9 h-9 rounded-lg bg-black/65 text-white">
                              <Maximize2 className="w-4 h-4" />
                            </span>
                          </button>
                          {project.architectureDiagram.caption && (
                            <figcaption className="mt-3 text-xs text-[#6E6E73] leading-relaxed">
                              {project.architectureDiagram.caption}
                            </figcaption>
                          )}
                        </figure>
                      )}
                    </section>
                  )}

                  {/* Screenshots & Visuals (Aspect-Ratio Preserved Gallery) */}
                  {resolvedGalleryItems.length > 0 && (
                    <section
                      id="showcase-gallery"
                      className="scroll-mt-32 pt-10 border-t border-black/[0.06]"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                          Screenshots &amp; Visuals
                        </h2>
                        <span className="text-xs font-mono text-[#6E6E73] tabular-nums">
                          {resolvedGalleryItems.length} screenshots · Tap to enlarge
                        </span>
                      </div>

                      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {resolvedGalleryItems.map((item) => (
                          <figure
                            key={item.src}
                            className="group rounded-2xl border border-black/[0.07] bg-white overflow-hidden flex flex-col"
                          >
                            <button
                              type="button"
                              onClick={() => setLightboxItem(item)}
                              className="relative w-full h-80 sm:h-88 bg-[#0E1117] p-3 flex items-center justify-center overflow-hidden cursor-zoom-in"
                              aria-label={`Inspect ${item.alt}`}
                            >
                              <img
                                src={item.src}
                                alt={item.alt}
                                referrerPolicy="no-referrer"
                                className="max-h-full max-w-full w-auto h-auto object-contain rounded-lg transition-transform duration-300 group-hover:scale-[1.02]"
                              />
                              <span className="absolute right-3 bottom-3 inline-flex items-center justify-center w-9 h-9 rounded-lg bg-black/70 text-white">
                                <Maximize2 className="w-4 h-4" />
                              </span>
                            </button>
                            {item.caption && (
                              <figcaption className="p-4 text-xs sm:text-[13px] text-[#515154] leading-relaxed border-t border-black/[0.05]">
                                {item.caption}
                              </figcaption>
                            )}
                          </figure>
                        ))}
                      </div>
                    </section>
                  )}

                  {/* Demonstration Videos */}
                  {project.videos && project.videos.length > 0 && (
                    <section
                      id="showcase-videos"
                      className="scroll-mt-32 pt-10 border-t border-black/[0.06]"
                    >
                      <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                        Demonstration Videos
                      </h2>
                      <div className="mt-6 space-y-6">
                        {project.videos.map((video) => {
                          const resolvedVideo = resolveProjectAsset(video.src, project.assetMap);
                          return (
                            <div
                              key={video.title}
                              className="rounded-2xl border border-black/[0.07] bg-white p-5 sm:p-6"
                            >
                              <h3 className="font-display text-base font-semibold text-[#1D1D1F]">
                                {video.title}
                              </h3>
                              {video.description && (
                                <p className="mt-1.5 text-sm text-[#515154]">{video.description}</p>
                              )}
                              {resolvedVideo ? (
                                <video controls className="mt-4 w-full rounded-xl bg-black">
                                  <source src={resolvedVideo} />
                                </video>
                              ) : video.embedUrl ? (
                                <iframe
                                  src={video.embedUrl}
                                  title={video.title}
                                  className="mt-4 w-full aspect-[16/9] rounded-xl"
                                  allowFullScreen
                                />
                              ) : null}
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  )}

                  {/* Downloadable PDFs */}
                  {project.downloads && project.downloads.length > 0 && (
                    <section
                      id="showcase-downloads"
                      className="scroll-mt-32 pt-10 border-t border-black/[0.06]"
                    >
                      <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#1D1D1F]">
                        Downloadable Documents
                      </h2>
                      <div className="mt-5 divide-y divide-black/[0.06] rounded-xl border border-black/[0.07] bg-white">
                        {project.downloads.map((doc) => {
                          const resolvedPdf = resolveProjectAsset(doc.file, project.assetMap);
                          if (!resolvedPdf) return null;
                          return (
                            <div
                              key={doc.title}
                              className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                            >
                              <div>
                                <p className="text-sm font-medium text-[#1D1D1F]">{doc.title}</p>
                                {doc.description && (
                                  <p className="text-xs text-[#6E6E73] mt-0.5">{doc.description}</p>
                                )}
                              </div>
                              <a
                                href={resolvedPdf}
                                download
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
                              >
                                <FileDown className="w-3.5 h-3.5" />
                                <span>Download PDF</span>
                              </a>
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  )}

                  {/* Bottom Explore Documentation Banner */}
                  {allChapters.length > 0 && (
                    <section className="pt-10 border-t border-black/[0.06]">
                      <div className="rounded-2xl bg-[#090B10] text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                        <div>
                          <p className="text-xs font-mono text-[#93C5FD]">
                            Complete Technical Manual · {allChapters.length} Chapters
                          </p>
                          <h2 className="mt-2 font-display text-xl sm:text-2xl font-semibold tracking-tight">
                            Ready to read the full documentation?
                          </h2>
                          <p className="mt-1.5 text-sm text-[#A1A1AA]">
                            Browse hardware specs, setup instructions, architecture flowcharts, and
                            application walkthrough screenshots.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => selectChapter(allChapters[0].slug)}
                          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 text-sm font-medium text-[#090B10] bg-white hover:bg-[#E4E4E7] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <span>Start Reading</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </section>
                  )}

                  {/* Other Published Projects */}
                  {otherProjects.length > 0 && (
                    <section className="pt-10 border-t border-black/[0.06]">
                      <h2 className="font-display text-lg font-semibold text-[#1D1D1F] mb-5">
                        More Published Projects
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
                            <ArrowRight className="w-4 h-4 text-[#6E6E73] group-hover:text-[#2563EB] shrink-0" />
                          </Link>
                        ))}
                      </div>
                    </section>
                  )}
                </div>

                {/* Right Sidebar: Optional Table of Contents */}
                {rightTocHeadings.length > 0 && (
                  <aside className="hidden xl:block w-60 shrink-0 sticky top-[8.25rem]">
                    <p className="text-xs font-mono font-semibold text-[#1D1D1F] mb-3">
                      On this page
                    </p>
                    <ul className="space-y-1.5 border-l border-black/[0.08]">
                      {rightTocHeadings.map((heading) => {
                        const isActive = activeHeadingId === heading.id;
                        return (
                          <li key={heading.id}>
                            <a
                              href={`#${heading.id}`}
                              onClick={() => setActiveHeadingId(heading.id)}
                              className={`block py-1 pr-2 text-xs leading-snug transition-colors ${
                                heading.level === 3 ? 'pl-6' : 'pl-3.5'
                              } ${
                                isActive
                                  ? 'text-[#2563EB] font-medium border-l-2 border-[#2563EB] -ml-[1.5px]'
                                  : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                              }`}
                            >
                              {heading.text}
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  </aside>
                )}
              </div>
            </>
          ) : (
            /* Active Documentation Chapter View + Optional Right ToC */
            <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-10 lg:py-14 flex items-start gap-12">
              <article className="flex-1 min-w-0 max-w-4xl">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-5 sm:pb-6 mb-7 sm:mb-8 border-b border-black/[0.08]">
                  <button
                    type="button"
                    onClick={selectOverview}
                    className="inline-flex items-center gap-1.5 min-h-[40px] text-xs font-medium text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Showcase Overview</span>
                  </button>

                  <div className="flex items-center gap-3 text-xs font-mono text-[#6E6E73] tabular-nums">
                    <span>
                      Chapter {activeChapterIndex + 1} of {allChapters.length}
                    </span>
                    {activeChapter.isExternal && activeChapter.externalUrl && (
                      <>
                        <span aria-hidden="true">·</span>
                        <a
                          href={activeChapter.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#2563EB] hover:underline"
                        >
                          <span>Source File</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </a>
                      </>
                    )}
                  </div>
                </div>

                <MarkdownRenderer
                  content={activeChapter.content}
                  assetMap={project.assetMap}
                  onSelectDoc={handleMarkdownDocLink}
                  onImageClick={setLightboxItem}
                />

                {/* Previous / Next Chapter Footer Navigation */}
                <nav
                  aria-label="Chapter pagination"
                  className="mt-12 sm:mt-14 pt-8 border-t border-black/[0.08] grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                  {prevChapter ? (
                    <button
                      type="button"
                      onClick={() => selectChapter(prevChapter.slug)}
                      className="group text-left rounded-xl border border-black/[0.08] bg-white p-4 sm:p-5 hover:border-[#2563EB]/40 transition-colors cursor-pointer min-h-[68px]"
                    >
                      <span className="text-[11px] font-mono text-[#6E6E73]">Previous Chapter</span>
                      <span className="mt-1.5 flex items-center gap-2 font-display text-sm font-semibold text-[#1D1D1F] group-hover:text-[#2563EB]">
                        <ArrowLeft className="w-4 h-4 shrink-0" />
                        <span className="truncate">{prevChapter.title}</span>
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={selectOverview}
                      className="group text-left rounded-xl border border-black/[0.08] bg-white p-4 sm:p-5 hover:border-[#2563EB]/40 transition-colors cursor-pointer min-h-[68px]"
                    >
                      <span className="text-[11px] font-mono text-[#6E6E73]">Previous</span>
                      <span className="mt-1.5 flex items-center gap-2 font-display text-sm font-semibold text-[#1D1D1F] group-hover:text-[#2563EB]">
                        <ArrowLeft className="w-4 h-4 shrink-0" />
                        <span>Showcase Overview</span>
                      </span>
                    </button>
                  )}

                  {nextChapter && (
                    <button
                      type="button"
                      onClick={() => selectChapter(nextChapter.slug)}
                      className="group text-right rounded-xl border border-black/[0.08] bg-white p-4 sm:p-5 hover:border-[#2563EB]/40 transition-colors cursor-pointer sm:col-start-2 min-h-[68px]"
                    >
                      <span className="text-[11px] font-mono text-[#6E6E73]">Next Chapter</span>
                      <span className="mt-1.5 flex items-center justify-end gap-2 font-display text-sm font-semibold text-[#1D1D1F] group-hover:text-[#2563EB]">
                        <span className="truncate">{nextChapter.title}</span>
                        <ArrowRight className="w-4 h-4 shrink-0" />
                      </span>
                    </button>
                  )}
                </nav>
              </article>

              {/* Right Sidebar: Chapter Table of Contents */}
              {rightTocHeadings.length > 0 && (
                <aside className="hidden xl:block w-60 shrink-0 sticky top-[8.25rem]">
                  <p className="text-xs font-mono font-semibold text-[#1D1D1F] mb-3">
                    On this page
                  </p>
                  <ul className="space-y-1.5 border-l border-black/[0.08]">
                    {rightTocHeadings.map((heading) => {
                      const isActive = activeHeadingId === heading.id;
                      return (
                        <li key={heading.id}>
                          <a
                            href={`#${heading.id}`}
                            onClick={() => setActiveHeadingId(heading.id)}
                            className={`block py-1 pr-2 text-xs leading-snug transition-colors ${
                              heading.level === 3 ? 'pl-6' : 'pl-3.5'
                            } ${
                              isActive
                                ? 'text-[#2563EB] font-medium border-l-2 border-[#2563EB] -ml-[1.5px]'
                                : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                            }`}
                          >
                            {heading.text}
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </aside>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Fullscreen Image Lightbox with Sequential Navigation */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.16}}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={lightboxItem.caption || lightboxItem.alt}
            onClick={() => setLightboxItem(null)}
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              aria-label="Close image preview"
              className="absolute top-4 right-4 sm:top-6 sm:right-6 w-11 h-11 rounded-xl bg-white/10 hover:bg-white/20 text-white inline-flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {activeLightboxIndex > 0 && (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  setLightboxItem(resolvedGalleryItems[activeLightboxIndex - 1]);
                }}
                aria-label="Previous screenshot"
                className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-xl bg-white/15 hover:bg-white/25 text-white inline-flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            {activeLightboxIndex !== -1 &&
              activeLightboxIndex < resolvedGalleryItems.length - 1 && (
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    setLightboxItem(resolvedGalleryItems[activeLightboxIndex + 1]);
                  }}
                  aria-label="Next screenshot"
                  className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-xl bg-white/15 hover:bg-white/25 text-white inline-flex items-center justify-center cursor-pointer transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}

            <div
              className="max-w-5xl w-full flex flex-col items-center"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="rounded-2xl overflow-hidden bg-[#111318] border border-white/10 max-h-[78vh] flex items-center justify-center p-2 sm:p-4">
                <img
                  src={lightboxItem.src}
                  alt={lightboxItem.alt}
                  referrerPolicy="no-referrer"
                  className="max-w-full max-h-[72vh] w-auto h-auto object-contain rounded-lg"
                />
              </div>
              {(lightboxItem.caption || lightboxItem.alt) && (
                <p className="mt-4 text-xs sm:text-sm text-[#E4E4E7] text-center max-w-2xl px-4">
                  {lightboxItem.caption || lightboxItem.alt}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
