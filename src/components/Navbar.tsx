import {useEffect, useMemo, useRef, useState} from 'react';
import {Link, useLocation, useNavigate} from 'react-router-dom';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowRight, ChevronDown, Menu, Search, X} from 'lucide-react';
import {projectService} from '../data/projectService';
import {useProjectsMenu} from '../context/MenuContext';
import {resolveProjectAsset} from '../utils/markdown';
import {ProjectImage} from './ProjectImage';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileProjectsOpen, setMobileProjectsOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTech, setSelectedTech] = useState<string>('ALL');
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  const {isProjectsMenuOpen, closeProjectsMenu, toggleProjectsMenu} = useProjectsMenu();
  const headerRef = useRef<HTMLElement | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const allProjects = useMemo(() => projectService.getAllProjects(), []);
  const featuredProjects = useMemo(() => projectService.getFeaturedProjects(), []);
  const allTechnologies = useMemo(() => projectService.getAllTechnologies(), []);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allProjects.filter((project) => {
      if (selectedTech !== 'ALL' && !project.technologies.includes(selectedTech)) {
        return false;
      }
      if (!q) return true;
      const haystack = [project.title, project.shortDescription, ...project.technologies]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [allProjects, searchQuery, selectedTech]);

  const spotlightProject = useMemo(() => {
    if (hoveredSlug) {
      const match = allProjects.find((p) => p.slug === hoveredSlug);
      if (match) return match;
    }
    return filteredProjects[0] ?? featuredProjects[0] ?? allProjects[0];
  }, [hoveredSlug, allProjects, filteredProjects, featuredProjects]);

  useEffect(() => {
    closeProjectsMenu();
    setMobileOpen(false);
  }, [location.pathname, closeProjectsMenu]);

  useEffect(() => {
    if (!isProjectsMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeProjectsMenu();
      }
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        closeProjectsMenu();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isProjectsMenuOpen, closeProjectsMenu]);

  const handleSectionNavigation = (sectionId: string) => {
    setMobileOpen(false);
    closeProjectsMenu();
    if (location.pathname !== '/') {
      navigate('/');
      window.setTimeout(() => {
        if (sectionId === 'top') {
          window.scrollTo({top: 0, behavior: 'smooth'});
        } else {
          document.getElementById(sectionId)?.scrollIntoView({behavior: 'smooth'});
        }
      }, 120);
      return;
    }
    if (sectionId === 'top') {
      window.scrollTo({top: 0, behavior: 'smooth'});
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({behavior: 'smooth'});
  };

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 w-full bg-[#FBFBFD]/90 backdrop-blur-md border-b border-black/[0.06]"
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          onClick={() => handleSectionNavigation('top')}
          className="font-display text-lg font-semibold tracking-tight text-[#1D1D1F] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-sm"
        >
          ProjectHub
        </Link>

        {/* Zone 2: Minimal Single-Line Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#515154]"
        >
          <button
            type="button"
            onClick={() => handleSectionNavigation('top')}
            className="hover:text-[#1D1D1F] transition-colors cursor-pointer whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#1D1D1F]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-sm"
          >
            Home
          </button>

          <button
            type="button"
            onClick={() => handleSectionNavigation('featured')}
            className="hover:text-[#1D1D1F] transition-colors cursor-pointer whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#1D1D1F]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-sm"
          >
            Featured
          </button>

          <button
            type="button"
            onClick={() => handleSectionNavigation('about')}
            className="hover:text-[#1D1D1F] transition-colors cursor-pointer whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#1D1D1F]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-sm"
          >
            About
          </button>
        </nav>

        {/* Zone 3: Single Primary Action (Projects Menu Toggle) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={toggleProjectsMenu}
            aria-expanded={isProjectsMenuOpen}
            aria-controls="explore-projects-dropdown"
            className={`hidden md:inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
              isProjectsMenuOpen
                ? 'bg-[#2563EB] text-white'
                : 'bg-[#1D1D1F] hover:bg-[#333336] text-white'
            }`}
          >
            <span>Explore Projects</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                isProjectsMenuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#1D1D1F] hover:bg-black/5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Full-Width Desktop Mega-Dropdown Menu */}
      <AnimatePresence>
        {isProjectsMenuOpen && (
          <motion.div
            id="explore-projects-dropdown"
            initial={{opacity: 0, y: -6}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: -6}}
            transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
            className="hidden md:block absolute left-0 right-0 top-full bg-[#090B10] text-white border-t-2 border-[#2563EB] shadow-[0_28px_60px_-15px_rgba(0,0,0,0.65)]"
          >
            <div className="max-w-7xl mx-auto px-6 py-10">
              {/* Top Bar of Dropdown: Title + Search + Close */}
              <div className="flex items-center justify-between gap-6 mb-8">
                <div className="flex items-center gap-8 flex-1">
                  <h2 className="font-display text-2xl font-semibold tracking-tight text-white whitespace-nowrap">
                    Explore Projects
                  </h2>

                  <div className="relative w-full max-w-sm">
                    <label htmlFor="dropdown-project-search" className="sr-only">
                      Search projects by name or technology
                    </label>
                    <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="dropdown-project-search"
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Filter projects or technologies..."
                      className="w-full h-9 pl-9 pr-8 rounded-lg bg-white/[0.06] border border-white/15 text-xs text-white placeholder:text-[#94A3B8] focus:outline-none focus:border-[#3B82F6]"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Clear filter"
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-white cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closeProjectsMenu}
                  aria-label="Close projects dropdown"
                  className="w-9 h-9 inline-flex items-center justify-center rounded-md border border-[#3B82F6]/60 text-[#60A5FA] hover:bg-[#2563EB]/20 hover:text-white transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* 4-Column Structured Dropdown Body */}
              <div className="grid grid-cols-12 gap-10 items-start">
                {/* Column 1: All Matching Projects */}
                <div className="col-span-4">
                  <h3 className="font-display text-xs font-semibold text-white pb-2.5 border-b-2 border-white/80">
                    All Projects ({filteredProjects.length})
                  </h3>

                  {filteredProjects.length > 0 ? (
                    <ul className="divide-y divide-white/10">
                      {filteredProjects.map((project) => (
                        <li key={project.id}>
                          <Link
                            to={`/projects/${project.slug}`}
                            onMouseEnter={() => setHoveredSlug(project.slug)}
                            onFocus={() => setHoveredSlug(project.slug)}
                            onClick={closeProjectsMenu}
                            className="group py-3 flex items-center justify-between gap-3 text-sm text-[#E4E4E7] hover:text-[#60A5FA] transition-colors"
                          >
                            <div className="min-w-0">
                              <span className="block font-medium truncate">{project.title}</span>
                              <span className="block text-[11px] font-mono text-[#94A3B8] truncate mt-0.5">
                                {project.technologies.slice(0, 3).join(' · ')}
                              </span>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-[#64748B] group-hover:text-[#60A5FA] shrink-0 transition-transform group-hover:translate-x-0.5" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="py-6 text-xs text-[#94A3B8] space-y-3">
                      <p>No projects matched your filter.</p>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setSelectedTech('ALL');
                        }}
                        className="text-[#60A5FA] hover:underline cursor-pointer"
                      >
                        Reset project filters
                      </button>
                    </div>
                  )}
                </div>

                {/* Column 2: Filter by Technology & Quick Sections */}
                <div className="col-span-3 space-y-7">
                  <div>
                    <h3 className="font-display text-xs font-semibold text-white pb-2.5 border-b-2 border-white/80">
                      Filter by Technology
                    </h3>
                    <div className="pt-3 flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedTech('ALL')}
                        className={`px-2.5 py-1 text-xs rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          selectedTech === 'ALL'
                            ? 'bg-[#2563EB] text-white'
                            : 'bg-white/[0.06] text-[#CBD5E1] hover:bg-white/[0.12]'
                        }`}
                      >
                        All
                      </button>
                      {allTechnologies.map((tech) => (
                        <button
                          key={tech}
                          type="button"
                          onClick={() => setSelectedTech(selectedTech === tech ? 'ALL' : tech)}
                          className={`px-2.5 py-1 text-xs rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            selectedTech === tech
                              ? 'bg-[#2563EB] text-white'
                              : 'bg-white/[0.06] text-[#CBD5E1] hover:bg-white/[0.12]'
                          }`}
                        >
                          {tech}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-display text-xs font-semibold text-white pb-2.5 border-b-2 border-white/80">
                      Showcase Sections
                    </h3>
                    <ul className="divide-y divide-white/10">
                      <li>
                        <button
                          type="button"
                          onClick={() => handleSectionNavigation('featured')}
                          className="w-full text-left py-2.5 text-sm text-[#E4E4E7] hover:text-[#60A5FA] transition-colors cursor-pointer"
                        >
                          Featured Projects
                        </button>
                      </li>
                      <li>
                        <button
                          type="button"
                          onClick={() => handleSectionNavigation('recent')}
                          className="w-full text-left py-2.5 text-sm text-[#E4E4E7] hover:text-[#60A5FA] transition-colors cursor-pointer"
                        >
                          Recently Added Projects
                        </button>
                      </li>
                    </ul>
                  </div>
                </div>

                {/* Column 3: Platform Info */}
                <div className="col-span-2">
                  <h3 className="font-display text-xs font-semibold text-white pb-2.5 border-b-2 border-white/80">
                    Platform
                  </h3>
                  <ul className="divide-y divide-white/10">
                    <li>
                      <button
                        type="button"
                        onClick={() => handleSectionNavigation('top')}
                        className="w-full text-left py-2.5 text-sm text-[#E4E4E7] hover:text-[#60A5FA] transition-colors cursor-pointer"
                      >
                        Overview
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => handleSectionNavigation('about')}
                        className="w-full text-left py-2.5 text-sm text-[#E4E4E7] hover:text-[#60A5FA] transition-colors cursor-pointer"
                      >
                        About ProjectHub
                      </button>
                    </li>
                  </ul>
                </div>

                {/* Column 4: Dynamic Project Spotlight Card */}
                {spotlightProject && (
                  <div className="col-span-3">
                    <div className="rounded-xl overflow-hidden border border-white/10 bg-[#121620] aspect-[16/10]">
                      <ProjectImage
                        src={
                          resolveProjectAsset(
                            spotlightProject.heroImage,
                            spotlightProject.assetMap
                          ) ?? ''
                        }
                        alt={spotlightProject.heroAlt ?? spotlightProject.title}
                        title={spotlightProject.title}
                        loading="eager"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h4 className="mt-4 font-display text-lg font-semibold text-white leading-snug">
                      {spotlightProject.title}
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA] line-clamp-3">
                      {spotlightProject.shortDescription}
                    </p>
                    <div className="mt-4">
                      <Link
                        to={`/projects/${spotlightProject.slug}`}
                        onClick={closeProjectsMenu}
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap"
                      >
                        <span>View Project</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Drawer with Expandable Projects Dropdown */}
      {mobileOpen && (
        <div className="md:hidden border-t border-black/[0.06] bg-[#FBFBFD] px-6 py-4 space-y-2 max-h-[82vh] overflow-y-auto">
          <button
            type="button"
            onClick={() => handleSectionNavigation('top')}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#1D1D1F] hover:text-[#2563EB] cursor-pointer"
          >
            Home
          </button>

          <div>
            <button
              type="button"
              onClick={() => setMobileProjectsOpen((prev) => !prev)}
              className="w-full flex items-center justify-between py-2.5 text-sm font-medium text-[#1D1D1F] hover:text-[#2563EB] cursor-pointer"
            >
              <span>Explore Projects</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${mobileProjectsOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {mobileProjectsOpen && (
              <div className="pl-3 pb-2 space-y-1 border-l border-black/10 ml-1">
                {allProjects.map((project) => (
                  <Link
                    key={project.id}
                    to={`/projects/${project.slug}`}
                    onClick={() => setMobileOpen(false)}
                    className="block py-2 text-sm text-[#515154] hover:text-[#2563EB]"
                  >
                    {project.title}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleSectionNavigation('about')}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#1D1D1F] hover:text-[#2563EB] cursor-pointer"
          >
            About
          </button>
        </div>
      )}
    </header>
  );
}
