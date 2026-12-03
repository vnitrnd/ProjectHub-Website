import {useState} from 'react';
import {Layers} from 'lucide-react';

interface ProjectImageProps {
  src: string;
  alt: string;
  title?: string;
  className?: string;
  loading?: 'eager' | 'lazy';
}

export function ProjectImage({
  src,
  alt,
  title,
  className = 'w-full h-full object-cover',
  loading = 'lazy',
}: ProjectImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const hasError = !src || failedSrc === src;

  if (hasError) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#14161B] to-[#1E222A] text-neutral-300 p-6 text-center"
        role="img"
        aria-label={alt}
      >
        <Layers className="w-7 h-7 text-neutral-400 mb-3" strokeWidth={1.5} />
        <span className="font-display text-sm font-medium text-neutral-200 max-w-xs">
          {title || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      key={src}
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={className}
    />
  );
}
