import {Link} from 'react-router-dom';
import {motion} from 'motion/react';
import {ArrowRight} from 'lucide-react';
import {ProjectRecord} from '../types/project';
import {resolveProjectAsset} from '../utils/markdown';
import {ProjectImage} from './ProjectImage';

interface ProjectCardProps {
  project: ProjectRecord;
  index?: number;
}

export function ProjectCard({project, index = 0}: ProjectCardProps) {
  const heroSrc = resolveProjectAsset(project.heroImage, project.assetMap) ?? '';
  const heroAlt = project.heroAlt ?? project.title;
  return (
    <motion.article
      initial={{opacity: 0, y: 14}}
      whileInView={{opacity: 1, y: 0}}
      viewport={{once: true, margin: '-30px'}}
      transition={{duration: 0.35, delay: Math.min(index * 0.05, 0.2), ease: [0.16, 1, 0.3, 1]}}
      whileHover={{y: -3, transition: {duration: 0.18, ease: [0.16, 1, 0.3, 1]}}}
      className="group bg-white rounded-2xl border border-black/[0.07] overflow-hidden flex flex-col transition-shadow duration-200 hover:shadow-[0_14px_32px_-20px_rgba(0,0,0,0.16)]"
    >
      <Link
        to={`/projects/${project.slug}`}
        className="block aspect-[4/3] overflow-hidden bg-[#14161B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
      >
        <ProjectImage
          src={heroSrc}
          alt={heroAlt}
          title={project.title}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </Link>

      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#6E6E73] tabular-nums">
            <time dateTime={project.publishedAt}>{project.publishedAt}</time>
            <span aria-hidden="true">·</span>
            <span>
              {project.chapters.length > 0
                ? `${project.chapters.length} Docs`
                : 'Overview'}
            </span>
          </div>

          <h3 className="mt-2.5 font-display text-lg font-semibold tracking-tight text-[#1D1D1F] text-balance">
            <Link
              to={`/projects/${project.slug}`}
              className="hover:text-[#2563EB] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-sm"
            >
              {project.title}
            </Link>
          </h3>

          <p className="mt-2.5 text-sm leading-relaxed text-[#515154]">
            {project.shortDescription}
          </p>
        </div>

        <div className="mt-6">
          <p className="text-xs font-mono text-[#6E6E73] leading-relaxed">
            {project.technologies.join(' · ')}
          </p>

          <div className="mt-4 pt-3 border-t border-black/[0.06] flex items-center justify-between gap-4">
            <Link
              to={`/projects/${project.slug}`}
              className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-medium text-[#2563EB] hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-sm"
            >
              <span>View Project</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
