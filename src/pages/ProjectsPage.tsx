import {useMemo, useState} from 'react';
import {Link, useSearchParams} from 'react-router-dom';
import {motion} from 'motion/react';
import {ArrowLeft, Search, X} from 'lucide-react';
import {projectService} from '../data/projectService';
import {ProjectRecord} from '../types/project';
import {ProjectCard} from '../components/ProjectCard';
import {SeoHead} from '../components/SeoHead';

type ShowcaseSectionFilter = 'all' | 'featured' | 'recent';
type PlatformFilter = 'all' | 'mobile' | 'desktop' | 'backend' | 'hardware';

const PLATFORM_OPTIONS: {id: PlatformFilter; label: string; keywords: string[]}[] = [
  {id: 'all', label: 'All Platforms', keywords: []},
  {
    id: 'mobile',
    label: 'Mobile / Android',
    keywords: ['kotlin', 'jetpack compose', 'android', 'flutter', 'swift', 'ios'],
  },
  {
    id: 'desktop',
    label: 'Desktop / Host',
    keywords: ['python', 'opencv', 'customtkinter', 'electron', 'qt', 'c++'],
  },
  {
    id: 'backend',
    label: 'Backend / Network',
    keywords: ['node.js', 'express', 'websockets', 'webrtc', 'rest', 'typescript', 'fastapi'],
  },
  {
    id: 'hardware',
    label: 'Hardware / Embedded',
    keywords: ['grbl', 'serial', 'embedded', 'arduino', 'stm32', 'esp32', 'pcb', 'fpga'],
  },
];

function matchesPlatform(project: ProjectRecord, platform: PlatformFilter): boolean {
  if (platform === 'all') return true;
  const option = PLATFORM_OPTIONS.find((opt) => opt.id === platform);
  if (!option) return true;
  const techHaystack = [
    ...project.technologies,
    project.tagline,
    project.shortDescription,
  ]
    .join(' ')
    .toLowerCase();
  return option.keywords.some((kw) => techHaystack.includes(kw));
}

export function ProjectsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSection = (searchParams.get('section') as ShowcaseSectionFilter) || 'all';
  const initialTech = searchParams.get('tech') || 'ALL';

  const [searchQuery, setSearchQuery] = useState('');
  const [sectionFilter, setSectionFilter] = useState<ShowcaseSectionFilter>(
    initialSection === 'featured' || initialSection === 'recent' ? initialSection : 'all'
  );
  const [platformFilter, setPlatformFilter] = useState<PlatformFilter>('all');
  const [selectedTech, setSelectedTech] = useState<string>(initialTech);

  const allProjects = useMemo(() => projectService.getAllProjects(), []);
  const allTechnologies = useMemo(() => projectService.getAllTechnologies(), []);

  const availablePlatforms = useMemo(() => {
    return PLATFORM_OPTIONS.filter(
      (opt) => opt.id === 'all' || allProjects.some((p) => matchesPlatform(p, opt.id))
    );
  }, [allProjects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = allProjects.filter((project) => {
      if (sectionFilter === 'featured' && project.featured === false) {
        return false;
      }
      if (!matchesPlatform(project, platformFilter)) {
        return false;
      }
      if (selectedTech !== 'ALL' && !project.technologies.includes(selectedTech)) {
        return false;
      }
      if (!q) return true;

      const haystack = [
        project.title,
        project.tagline,
        project.shortDescription,
        ...project.technologies,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    if (sectionFilter === 'recent') {
      return [...list].sort(
        (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      );
    }

    return list;
  }, [allProjects, searchQuery, sectionFilter, platformFilter, selectedTech]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    sectionFilter !== 'all' ||
    platformFilter !== 'all' ||
    selectedTech !== 'ALL';

  const handleResetFilters = () => {
    setSearchQuery('');
    setSectionFilter('all');
    setPlatformFilter('all');
    setSelectedTech('ALL');
    setSearchParams({});
  };

  const handleSectionChange = (next: ShowcaseSectionFilter) => {
    setSectionFilter(next);
    const nextParams = new URLSearchParams(searchParams);
    if (next === 'all') {
      nextParams.delete('section');
    } else {
      nextParams.set('section', next);
    }
    setSearchParams(nextParams, {replace: true});
  };

  const handleTechChange = (tech: string) => {
    const nextTech = selectedTech === tech ? 'ALL' : tech;
    setSelectedTech(nextTech);
    const nextParams = new URLSearchParams(searchParams);
    if (nextTech === 'ALL') {
      nextParams.delete('tech');
    } else {
      nextParams.set('tech', nextTech);
    }
    setSearchParams(nextParams, {replace: true});
  };

  return (
    <main className="bg-[#FBFBFD] text-[#1D1D1F] min-h-[75vh]">
      <SeoHead
        title="Explore Projects — ProjectHub"
        description="Browse published engineering projects, filter by technology stack or platform, and open technical documentation."
      />

      {/* Editorial Dark Header Banner */}
      <section className="bg-[#06070A] text-white border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-12 lg:pt-14 lg:pb-16">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-[#93C5FD] hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>Back to Home</span>
            </Link>

            <span className="text-xs font-mono text-[#A1A1AA] tabular-nums">
              {allProjects.length} {allProjects.length === 1 ? 'Published Project' : 'Published Projects'}
            </span>
          </div>

          <motion.div
            initial={{opacity: 0, y: 12}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.35, ease: [0.16, 1, 0.3, 1]}}
            className="mt-6 max-w-3xl"
          >
            <p className="text-xs font-mono tracking-wide text-[#93C5FD]">
              ProjectHub · vnitrnd Directory
            </p>
            <h1 className="mt-3 font-display text-[clamp(2rem,4vw,3.25rem)] font-semibold tracking-tight leading-[1.1] text-white text-balance">
              Explore Projects
            </h1>
            <p className="mt-4 text-base lg:text-lg leading-relaxed text-[#A1A1AA]">
              Browse published systems, filter by technology stack, platform, or showcase
              category, and open complete technical documentation.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Search & Multi-Axis Filters */}
      <section className="border-b border-black/[0.06] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
          {/* Row 1: Search Input + Showcase Section Segmented Control */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="relative w-full lg:max-w-md">
              <label htmlFor="projects-page-search" className="sr-only">
                Search projects by name, description, or technology
              </label>
              <Search className="w-4 h-4 text-[#6E6E73] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="projects-page-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects or technologies..."
                className="w-full h-11 pl-10 pr-10 rounded-xl bg-[#F5F5F7] border border-black/[0.08] text-sm text-[#1D1D1F] placeholder:text-[#6E6E73] focus:outline-none focus:border-[#2563EB] focus:bg-white transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear project search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 inline-flex items-center justify-center text-[#6E6E73] hover:text-[#1D1D1F] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div
                role="group"
                aria-label="Showcase section filter"
                className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#F5F5F7] border border-black/[0.06]"
              >
                {(
                  [
                    {id: 'all', label: 'All Projects'},
                    {id: 'featured', label: 'Featured'},
                    {id: 'recent', label: 'Recently Added'},
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSectionChange(item.id)}
                    className={`min-h-[36px] px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      sectionFilter === item.id
                        ? 'bg-white text-[#1D1D1F] shadow-sm'
                        : 'text-[#515154] hover:text-[#1D1D1F]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="min-h-[38px] px-3 py-1.5 text-xs font-medium text-[#2563EB] hover:text-[#1D4ED8] hover:underline cursor-pointer whitespace-nowrap shrink-0"
                >
                  Reset filters
                </button>
              )}
            </div>
          </div>

          {/* Row 2: Platform Filter */}
          {availablePlatforms.length > 1 && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-2 border-t border-black/[0.05]">
              <span className="text-xs font-mono text-[#6E6E73] shrink-0 sm:w-28">
                Platform
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {availablePlatforms.map((platform) => (
                  <button
                    key={platform.id}
                    type="button"
                    onClick={() => setPlatformFilter(platform.id)}
                    className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      platformFilter === platform.id
                        ? 'bg-[#1D1D1F] border-[#1D1D1F] text-white'
                        : 'bg-[#FBFBFD] border-black/[0.08] text-[#515154] hover:border-black/20 hover:text-[#1D1D1F]'
                    }`}
                  >
                    {platform.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Row 3: Technology Filter */}
          {allTechnologies.length > 0 && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 pt-2 border-t border-black/[0.05]">
              <span className="text-xs font-mono text-[#6E6E73] shrink-0 sm:w-28">
                Technology
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleTechChange('ALL')}
                  className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    selectedTech === 'ALL'
                      ? 'bg-[#2563EB] border-[#2563EB] text-white'
                      : 'bg-[#FBFBFD] border-black/[0.08] text-[#515154] hover:border-black/20 hover:text-[#1D1D1F]'
                  }`}
                >
                  All
                </button>
                {allTechnologies.map((tech) => (
                  <button
                    key={tech}
                    type="button"
                    onClick={() => handleTechChange(tech)}
                    className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      selectedTech === tech
                        ? 'bg-[#2563EB] border-[#2563EB] text-white'
                        : 'bg-[#FBFBFD] border-black/[0.08] text-[#515154] hover:border-black/20 hover:text-[#1D1D1F]'
                    }`}
                  >
                    {tech}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Responsive Project Cards Directory */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
        <div className="flex items-center justify-between gap-4 mb-8">
          <p className="text-sm text-[#515154] tabular-nums">
            Showing <span className="font-semibold text-[#1D1D1F]">{filteredProjects.length}</span>{' '}
            of {allProjects.length} published{' '}
            {allProjects.length === 1 ? 'project' : 'projects'}
          </p>
        </div>

        {filteredProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredProjects.map((project, index) => (
              <ProjectCard key={project.id} project={project} index={index} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-black/[0.08] bg-white p-10 text-center max-w-lg mx-auto">
            <h2 className="font-display text-lg font-semibold text-[#1D1D1F]">
              No matching projects found
            </h2>
            <p className="mt-2 text-sm text-[#515154]">
              Try clearing your search term or selecting a different technology or platform filter.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-5 inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors cursor-pointer"
            >
              Reset all filters
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
