import {Link} from 'react-router-dom';
import {ArrowLeft} from 'lucide-react';
import {SeoHead} from '../components/SeoHead';

interface NotFoundPageProps {
  requestedSlug?: string;
}

export function NotFoundPage({requestedSlug}: NotFoundPageProps) {
  return (
    <main className="min-h-[72vh] bg-[#FBFBFD] flex items-center justify-center px-6 py-24">
      <SeoHead
        title="Project Not Found — ProjectHub"
        description="The requested ProjectHub page or project documentation slug could not be found."
      />
      <div className="max-w-lg w-full text-center">
        <p className="text-xs font-mono text-[#2563EB] tabular-nums">404</p>
        <h1 className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1D1D1F] text-balance">
          {requestedSlug ? 'Project documentation not found' : 'Page not found'}
        </h1>
        <p className="mt-4 text-base text-[#515154] leading-relaxed">
          {requestedSlug
            ? `No published project matches "${requestedSlug}". Browse the ProjectHub directory to open an available engineering showcase.`
            : 'The requested URL does not match a published ProjectHub route.'}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1D1D1F] hover:bg-[#333336] rounded-xl transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to ProjectHub</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
