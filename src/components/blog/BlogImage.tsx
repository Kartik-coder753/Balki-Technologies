import React, { useState } from 'react';
import { Cpu } from 'lucide-react';

interface BlogImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackSrc?: string;
  fallbackLabel?: string;
}

export const BlogImage: React.FC<BlogImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackSrc = '/products/lab_rental_fleet_3d_dso.png',
  fallbackLabel = 'Balki Technologies Lab Hardware'
}) => {
  const [currentSrc, setCurrentSrc] = useState(src);
  const [failedCompletely, setFailedCompletely] = useState(false);

  const handleError = () => {
    if (currentSrc !== fallbackSrc && fallbackSrc) {
      setCurrentSrc(fallbackSrc);
    } else {
      setFailedCompletely(true);
    }
  };

  if (failedCompletely) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 text-center bg-gradient-to-br from-[#0B1630] via-[#101B32] to-[#162547] text-[#CBD5E1]"
      >
        <div className="w-12 h-12 rounded-2xl bg-[#00D4FF]/10 border border-[#00D4FF]/30 flex items-center justify-center text-[#00D4FF]">
          <Cpu className="w-6 h-6" />
        </div>
        <span className="text-xs font-semibold text-[#F8FAFC] max-w-[220px] line-clamp-2">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    <img
      src={currentSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={handleError}
      className={className}
    />
  );
};
