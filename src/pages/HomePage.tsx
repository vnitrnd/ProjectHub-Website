import {useMemo, useState} from 'react';
import {Link} from 'react-router-dom';
import {motion, AnimatePresence} from 'motion/react';
import {ArrowRight, ChevronDown} from 'lucide-react';
import {projectService} from '../data/projectService';
import {useProjectsMenu} from '../context/MenuContext';
import {FeaturedProjectCard} from '../components/FeaturedProjectCard';
import {ProjectImage} from '../components/ProjectImage';
import {SeoHead} from '../components/SeoHead';

export function HomePage() {
  const allProjects = useMemo(() => projectService.getAllProjects(), []);
  // Show only a curated few projects on the main landing page;
  // full project discovery lives in the top-bar Explore Projects dropdown.
  const curatedFeatured = useMemo(() => projectService.getFeaturedProjects().slice(0, 2), []);
  const recentProjects = useMemo(() => projectService.getRecentProjects(2), []);
  const {openProjectsMenu} = useProjectsMenu();

  const [activeHeroIndex, setActiveHeroIndex] = useState(0);
  const activeHeroProject = curatedFeatured[activeHeroIndex] ?? allProjects[0];

  const handleOpenMenu = () => {
    window.scrollTo({top: 0, behavior: 'smooth'});
    openProjectsMenu();
  };

  return (
    <main id="top">
      <SeoHead
        title="ProjectHub — Engineering Showcase by vnitrnd"
        description="Explore engineering projects and structured technical documentation from the vnitrnd GitHub organization."
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'ProjectHub',
          description:
            'Engineering portfolio and dynamic technical documentation showcase for systems developed under vnitrnd.',
          publisher: {
            '@type': 'Organization',
            name: 'vnitrnd',
            url: 'https://github.com/vnitrnd',
          },
        }}
      />

      {/* Hero Section */}
      <section className="bg-[#06070A] text-white border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-6 pt-16 pb-20 lg:pt-24 lg:pb-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-stretch">
            <motion.div
              initial={{opacity: 0, y: 16}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.5, ease: [0.16, 1, 0.3, 1]}}
              className="lg:col-span-6 flex flex-col justify-between"
            >
              <div>
                <p className="text-xs font-mono tracking-wide text-[#93C5FD]">
                  ProjectHub · vnitrnd
                </p>

                <h1 className="mt-4 font-display text-[clamp(2.25rem,4.2vw,3.75rem)] font-semibold tracking-tight leading-[1.08] text-white text-balance">
                  Engineering projects, documented with precision.
                </h1>

                <p className="mt-6 text-base lg:text-lg leading-relaxed text-[#A1A1AA] max-w-xl">
                  ProjectHub presents technical systems built under the vnitrnd GitHub
                  organization—bringing architecture diagrams, implementation notes, and direct
                  repository access together in one curated showcase.
                </p>

                <div className="mt-9 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={handleOpenMenu}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
                  >
                    <span>Explore Projects</span>
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Interactive Featured Preview Switcher */}
              {curatedFeatured.length > 0 && activeHeroProject && (
                <div className="mt-12 pt-8 border-t border-white/[0.08]">
                  <div className="flex items-center justify-between gap-4 mb-3">
                    <span className="text-xs font-mono text-[#A1A1AA]">
                      Selected Project Preview
                    </span>
                    <div
                      className="flex items-center gap-1.5"
                      role="tablist"
                      aria-label="Selected project preview selector"
                    >
                      {curatedFeatured.map((proj, idx) => (
                        <button
                          key={proj.id}
                          type="button"
                          role="tab"
                          aria-selected={idx === activeHeroIndex}
                          onClick={() => setActiveHeroIndex(idx)}
                          className={`px-2.5 py-1 text-xs font-mono rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            idx === activeHeroIndex
                              ? 'bg-white text-[#06070A] font-medium'
                              : 'text-[#A1A1AA] hover:text-white bg-white/[0.05]'
                          }`}
                        >
                          0{idx + 1}
                        </button>
                      ))}
                    </div>
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeHeroProject.id}
                      initial={{opacity: 0, y: 6}}
                      animate={{opacity: 1, y: 0}}
                      exit={{opacity: 0, y: -6}}
                      transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
                      className="rounded-xl bg-white/[0.04] border border-white/[0.08] p-4 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <p className="font-display text-sm font-semibold text-white truncate">
                          {activeHeroProject.title}
                        </p>
                        <p className="mt-1 text-xs text-[#A1A1AA] truncate">
                          {activeHeroProject.technologies.slice(0, 4).join(' · ')}
                        </p>
                      </div>
                      <Link
                        to={`/projects/${activeHeroProject.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#93C5FD] hover:text-white whitespace-nowrap shrink-0"
                      >
                        <span>Open</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </motion.div>
                  </AnimatePresence>
                </div>
              )}
            </motion.div>

            {/* Hero Visual Showcase */}
            <motion.div
              initial={{opacity: 0, y: 18}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1]}}
              className="lg:col-span-6 flex"
            >
              <div className="relative w-full rounded-2xl overflow-hidden border border-white/[0.1] bg-[#111318] shadow-[0_24px_64px_-24px_rgba(0,0,0,0.8)] aspect-[16/10] lg:aspect-auto lg:min-h-[460px]">
                <ProjectImage
                  src="/src/assets/images/hero_engineering_studio_1796275871933.jpg"
                  alt="Minimalist engineering workbench showing laptop code, custom prototype PCB, and optical vision module"
                  title="ProjectHub Engineering Studio"
                  loading="eager"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent pointer-events-none" />
                <div className="absolute bottom-0 inset-x-0 p-6 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-mono text-[#D4D4D8]">
                      Software · Hardware · Embedded Control
                    </p>
                    <p className="mt-1 font-display text-sm font-medium text-white">
                      Structured technical documentation for every release
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Curated Featured Projects (Shows only selected highlights on the main page) */}
      <section id="featured" className="bg-[#F5F5F7] py-20 lg:py-24 border-b border-black/[0.06]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-mono text-[#2563EB]">Selected Showcase</p>
              <h2 className="mt-2 font-display text-3xl lg:text-4xl font-semibold tracking-tight text-[#1D1D1F] text-balance">
                Featured Projects
              </h2>
              <p className="mt-3 text-base text-[#515154] leading-relaxed">
                A curated selection from the vnitrnd engineering catalog. Open the Explore Projects
                menu in the top bar to search and browse{' '}
                {allProjects.length === 1
                  ? 'the published project documentation.'
                  : `all ${allProjects.length} documented projects.`}
              </p>
            </div>

            <button
              type="button"
              onClick={handleOpenMenu}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#1D1D1F] bg-white hover:bg-[#E8E8ED] border border-black/[0.08] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start md:self-auto"
            >
              <span>Browse All in Menu</span>
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-8">
            {curatedFeatured.map((project, index) => (
              <FeaturedProjectCard
                key={project.id}
                project={project}
                index={index}
                spanFull={curatedFeatured.length === 1}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Recently Added Projects (Compact Chronological Index) */}
      <section id="recent" className="bg-white py-20 border-b border-black/[0.06]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-mono text-[#2563EB]">Chronological Index</p>
              <h2 className="mt-2 font-display text-2xl lg:text-3xl font-semibold tracking-tight text-[#1D1D1F]">
                Recently Added
              </h2>
            </div>

            <button
              type="button"
              onClick={handleOpenMenu}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Open full project menu</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-[#FBFBFD] rounded-2xl border border-black/[0.07] divide-y divide-black/[0.06] overflow-hidden">
            {recentProjects.map((project) => (
              <div
                key={project.id}
                className="p-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 hover:bg-white transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-baseline gap-3 sm:gap-8 min-w-0">
                  <time
                    dateTime={project.publishedAt}
                    className="text-xs font-mono text-[#6E6E73] tabular-nums shrink-0"
                  >
                    {project.publishedAt}
                  </time>
                  <div className="min-w-0">
                    <h3 className="font-display text-lg font-semibold text-[#1D1D1F]">
                      <Link
                        to={`/projects/${project.slug}`}
                        className="hover:text-[#2563EB] transition-colors"
                      >
                        {project.title}
                      </Link>
                    </h3>
                    <p className="mt-1 text-sm text-[#515154] max-w-2xl">
                      {project.shortDescription}
                    </p>
                    <p className="mt-2 text-xs font-mono text-[#6E6E73]">
                      {project.technologies.join(' · ')}
                    </p>
                  </div>
                </div>

                <Link
                  to={`/projects/${project.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap shrink-0"
                >
                  <span>Read documentation</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About ProjectHub Section */}
      <section id="about" className="bg-[#09090D] text-white py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-mono text-[#93C5FD]">About ProjectHub</p>
              <h2 className="mt-3 font-display text-3xl lg:text-4xl font-semibold tracking-tight text-white text-balance">
                A unified showcase for vnitrnd engineering work.
              </h2>
            </div>

            <div className="lg:col-span-7 space-y-5 text-base leading-relaxed text-[#A1A1AA]">
              <p>
                ProjectHub provides a clean public window into software systems, embedded
                controllers, and hardware prototypes developed under the vnitrnd GitHub
                organization.
              </p>
              <p>
                Every published project includes a showcase overview alongside its own flexible
                Markdown documentation—spanning system architecture diagrams, mathematical equations,
                setup manuals, API references, and direct repository links.
              </p>
              <p>
                Content is driven by automatic folder discovery and selective publishing flags, so
                future projects can be added simply by creating a project folder without editing
                React routes or page templates.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
