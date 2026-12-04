import {useEffect, useMemo, useState} from 'react';
import {Link, useLocation, useNavigate} from 'react-router-dom';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowRight, ChevronDown, Menu, X} from 'lucide-react';
import {projectService} from '../data/projectService';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileProjectsOpen, setMobileProjectsOpen] = useState(true);

  const location = useLocation();
  const navigate = useNavigate();

  const allProjects = useMemo(() => projectService.getAllProjects(), []);
  const isProjectsRoute = location.pathname === '/projects';

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  const handleSectionNavigation = (sectionId: string) => {
    setMobileOpen(false);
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
    <header className="sticky top-0 z-40 w-full bg-[#FBFBFD]/90 backdrop-blur-md border-b border-black/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          onClick={() => handleSectionNavigation('top')}
          className="font-display text-lg font-semibold tracking-tight text-[#1D1D1F] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-sm"
        >
          ProjectHub
        </Link>

        {/* Zone 2: Minimal Single-Line Desktop Navigation */}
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

        {/* Zone 3: Primary Action (Dedicated Explore Projects Page) + Mobile Controls */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <Link
            to="/projects"
            onClick={() => setMobileOpen(false)}
            className={`inline-flex items-center gap-1.5 px-3.5 sm:px-4 min-h-[40px] md:min-h-[36px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
              isProjectsRoute
                ? 'bg-[#2563EB] text-white'
                : 'bg-[#1D1D1F] hover:bg-[#333336] text-white'
            }`}
          >
            <span>Explore Projects</span>
            <ArrowRight className="w-3.5 h-3.5 hidden sm:inline" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-panel"
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#1D1D1F] hover:bg-black/5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Full-Width Viewport-Anchored Mobile Navigation Panel + Tap-Outside Backdrop */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{opacity: 0}}
              animate={{opacity: 1}}
              exit={{opacity: 0}}
              transition={{duration: 0.16}}
              onClick={() => setMobileOpen(false)}
              className="md:hidden fixed inset-0 top-16 z-40 bg-black/50"
              aria-hidden="true"
            />

            <motion.nav
              id="mobile-nav-panel"
              aria-label="Mobile navigation"
              initial={{opacity: 0, y: -8}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -8}}
              transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
              className="md:hidden fixed inset-x-0 top-16 z-50 max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain bg-[#090B10] text-white border-t border-white/[0.08] shadow-2xl"
            >
              <div className="px-4 py-5 space-y-2">
                <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                  <span className="text-xs font-mono text-[#94A3B8]">Navigation</span>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close mobile menu"
                    className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-lg text-[#CBD5E1] hover:text-white hover:bg-white/[0.08] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleSectionNavigation('top')}
                  className="w-full flex items-center justify-between min-h-[44px] px-3 rounded-lg text-sm font-medium text-[#E4E4E7] hover:text-white hover:bg-white/[0.06] cursor-pointer"
                >
                  <span>Home</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSectionNavigation('featured')}
                  className="w-full flex items-center justify-between min-h-[44px] px-3 rounded-lg text-sm font-medium text-[#E4E4E7] hover:text-white hover:bg-white/[0.06] cursor-pointer"
                >
                  <span>Featured</span>
                </button>

                <div className="rounded-xl bg-white/[0.04] border border-white/[0.08] overflow-hidden">
                  <div className="flex items-center justify-between pr-2">
                    <Link
                      to="/projects"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 flex items-center min-h-[44px] px-3 text-sm font-medium text-[#93C5FD] hover:text-white"
                    >
                      <span>Explore All Projects ({allProjects.length})</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => setMobileProjectsOpen((prev) => !prev)}
                      aria-label="Toggle quick project links"
                      aria-expanded={mobileProjectsOpen}
                      className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] text-[#CBD5E1] hover:text-white cursor-pointer"
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-150 ${
                          mobileProjectsOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  </div>

                  {mobileProjectsOpen && allProjects.length > 0 && (
                    <div className="border-t border-white/[0.08] px-3 py-2 space-y-1">
                      {allProjects.map((project) => (
                        <Link
                          key={project.id}
                          to={`/projects/${project.slug}`}
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center justify-between gap-3 min-h-[44px] px-2.5 rounded-lg text-sm text-[#D4D4D8] hover:text-white hover:bg-white/[0.06]"
                        >
                          <span className="truncate">{project.title}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#93C5FD] shrink-0" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleSectionNavigation('about')}
                  className="w-full flex items-center justify-between min-h-[44px] px-3 rounded-lg text-sm font-medium text-[#E4E4E7] hover:text-white hover:bg-white/[0.06] cursor-pointer"
                >
                  <span>About</span>
                </button>
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
