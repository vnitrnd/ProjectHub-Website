import {Link, useLocation, useNavigate} from 'react-router-dom';
import {ArrowUpRight} from 'lucide-react';
import {useProjectsMenu} from '../context/MenuContext';

export function Footer() {
  const location = useLocation();
  const navigate = useNavigate();
  const {openProjectsMenu} = useProjectsMenu();

  const handleNav = (sectionId: string) => {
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

  const handleOpenMenu = () => {
    window.scrollTo({top: 0, behavior: 'smooth'});
    openProjectsMenu();
  };

  return (
    <footer className="bg-[#F5F5F7] border-t border-black/[0.06] text-[#515154]">
      <div className="max-w-7xl mx-auto px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-black/[0.06]">
          <div className="md:col-span-6 max-w-md">
            <Link
              to="/"
              onClick={() => handleNav('top')}
              className="font-display text-lg font-semibold tracking-tight text-[#1D1D1F]"
            >
              ProjectHub
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-[#6E6E73]">
              Public engineering portfolio and technical documentation showcase for software,
              wireless systems, and power hardware projects developed under vnitrnd.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-display text-xs font-semibold text-[#1D1D1F] mb-3">Navigation</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('top')}
                  className="hover:text-[#1D1D1F] transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={handleOpenMenu}
                  className="hover:text-[#1D1D1F] transition-colors cursor-pointer"
                >
                  Explore Projects
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNav('about')}
                  className="hover:text-[#1D1D1F] transition-colors cursor-pointer"
                >
                  About ProjectHub
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-display text-xs font-semibold text-[#1D1D1F] mb-3">Source</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="https://github.com/vnitrnd"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#1D1D1F] hover:text-[#2563EB] transition-colors font-medium"
                >
                  <span>github.com/vnitrnd</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6E6E73]">
          <p>© {new Date().getFullYear()} ProjectHub · vnitrnd Engineering Showcase</p>
          <p>Structured public documentation &amp; open repository index</p>
        </div>
      </div>
    </footer>
  );
}
