import {Link} from 'react-router-dom';
import {motion} from 'motion/react';
import {ArrowRight} from 'lucide-react';
import {ProjectRecord} from '../types/project';
import {resolveProjectAsset} from '../utils/markdown';
import {ProjectImage} from './ProjectImage';

interface FeaturedProjectCardProps {
  project: ProjectRecord;
  index: number;
  spanFull?: boolean;
}

export function FeaturedProjectCard({
  project,
  index,
  spanFull = false,
}: FeaturedProjectCardProps) {
  const isLead = spanFull && index === 0;
  const heroSrc = resolveProjectAsset(project.heroImage, project.assetMap) ?? '';
  const heroAlt = project.heroAlt ?? project.title;

  if (isLead) {
    return (
      <motion.article
        initial={{opacity: 0, y: 18}}
        whileInView={{opacity: 1, y: 0}}
        viewport={{once: true, margin: '-40px'}}
        transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
        whileHover={{y: -4, transition: {duration: 0.2, ease: [0.16, 1, 0.3, 1]}}}
        className="group lg:col-span-2 bg-white rounded-2xl border border-black/[0.07] overflow-hidden shadow-[0_12px_40px_-24px_rgba(0,0,0,0.18)]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 aspect-[4/3] lg:aspect-auto lg:min-h-[420px] overflow-hidden bg-[#14161B]">
            <ProjectImage
              src={heroSrc}
              alt={heroAlt}
              title={project.title}
              loading="eager"
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          </div>

          <div className="lg:col-span-5 p-5 sm:p-8 lg:p-10 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#6E6E73] tabular-nums">
                <span>Featured Project</span>
                <span aria-hidden="true">·</span>
                <time dateTime={project.publishedAt}>{project.publishedAt}</time>
              </div>

              <h3 className="mt-4 font-display text-xl sm:text-2xl lg:text-3xl font-semibold tracking-tight text-[#1D1D1F] text-balance">
                {project.title}
              </h3>

              <p className="mt-4 text-[15px] leading-relaxed text-[#515154]">
                {project.shortDescription}
              </p>

              <p className="mt-6 text-xs font-mono text-[#6E6E73] leading-relaxed">
                {project.technologies.join(' · ')}
              </p>
            </div>

            <div className="mt-8 pt-5 border-t border-black/[0.06] flex items-center justify-between gap-4">
              <Link
                to={`/projects/${project.slug}`}
                className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-[#2563EB] hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-sm"
              >
                <span>View Project</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </motion.article>
    );
  }

  return (
    <motion.article
      initial={{opacity: 0, y: 18}}
      whileInView={{opacity: 1, y: 0}}
      viewport={{once: true, margin: '-40px'}}
      transition={{duration: 0.45, delay: index * 0.06, ease: [0.16, 1, 0.3, 1]}}
      whileHover={{y: -4, transition: {duration: 0.2, ease: [0.16, 1, 0.3, 1]}}}
      className="group bg-white rounded-2xl border border-black/[0.07] overflow-hidden shadow-[0_12px_36px_-24px_rgba(0,0,0,0.16)] flex flex-col"
    >
      <div className="aspect-[4/3] overflow-hidden bg-[#14161B]">
        <ProjectImage
          src={heroSrc}
          alt={heroAlt}
          title={project.title}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>

      <div className="p-5 sm:p-8 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#6E6E73] tabular-nums">
            <span>Featured Project</span>
            <span aria-hidden="true">·</span>
            <time dateTime={project.publishedAt}>{project.publishedAt}</time>
          </div>

          <h3 className="mt-3 font-display text-xl lg:text-2xl font-semibold tracking-tight text-[#1D1D1F] text-balance">
            {project.title}
          </h3>

          <p className="mt-3 text-[15px] leading-relaxed text-[#515154]">
            {project.shortDescription}
          </p>

          <p className="mt-5 text-xs font-mono text-[#6E6E73] leading-relaxed">
            {project.technologies.join(' · ')}
          </p>
        </div>

        <div className="mt-6 pt-4 border-t border-black/[0.06] flex items-center justify-between gap-4">
          <Link
            to={`/projects/${project.slug}`}
            className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-[#2563EB] hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-sm"
          >
            <span>View Project</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
