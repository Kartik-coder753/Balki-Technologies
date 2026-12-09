import React, { useEffect, useState } from 'react';
import { Bookmark, ArrowUpRight, Clock } from 'lucide-react';
import { BlogArticle } from '../../types';
import { BlogImage } from './BlogImage';

interface BlogCardProps {
  article: BlogArticle;
  index?: number;
  onRead: (article: BlogArticle) => void;
  onToggleBookmark: (id: string) => void;
}

export const BlogCard: React.FC<BlogCardProps> = ({
  article,
  index = 0,
  onRead,
  onToggleBookmark
}) => {
  const [tilt, setTilt] = useState({ x: 0, y: 0, glowX: 50, glowY: 50, hovered: false });
  const [canTilt, setCanTilt] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setCanTilt(finePointer.matches && !reducedMotion.matches);
    sync();
    finePointer.addEventListener?.('change', sync);
    reducedMotion.addEventListener?.('change', sync);
    return () => {
      finePointer.removeEventListener?.('change', sync);
      reducedMotion.removeEventListener?.('change', sync);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!canTilt) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      x: (py - 0.5) * -9,
      y: (px - 0.5) * 9,
      glowX: px * 100,
      glowY: py * 100,
      hovered: true
    });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0, glowX: 50, glowY: 50, hovered: false });
  };

  return (
    <article
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={() => onRead(article)}
      style={{
        animationDelay: `${Math.min(index, 8) * 60}ms`,
        transform:
          canTilt && tilt.hovered
            ? `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translate3d(0, -6px, 0)`
            : 'perspective(1000px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)',
        transition: tilt.hovered
          ? 'transform 0.14s ease-out, box-shadow 0.25s ease-out'
          : 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.3s ease-out'
      }}
      className="group balki-blog-card-3d balki-blog-gradient-border balki-blog-fade-in relative bg-[#101B32] border border-[#1E2E52] rounded-2xl overflow-hidden hover:shadow-2xl hover:shadow-[#00D4FF]/15 active:scale-[0.985] flex flex-col justify-between cursor-pointer"
    >
      {/* Pointer-following specular radial highlight */}
      {canTilt && tilt.hovered && (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none z-10 opacity-70"
          style={{
            background: `radial-gradient(360px circle at ${tilt.glowX}% ${tilt.glowY}%, rgba(0, 212, 255, 0.11), transparent 65%)`
          }}
        />
      )}

      <div className="relative z-10">
        <div className="relative aspect-[16/10] overflow-hidden bg-[#050A17]">
          <BlogImage
            src={article.imageUrl}
            alt={article.title}
            className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-500 ease-out"
            fallbackLabel={article.title}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#080F20]/70 via-transparent to-transparent pointer-events-none"
          />

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleBookmark(article.id);
            }}
            aria-label={article.bookmarked ? 'Remove bookmark' : 'Bookmark article'}
            className={`absolute top-3 right-3 min-w-[40px] min-h-[40px] p-2 rounded-xl backdrop-blur-md border transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00D4FF] ${
              article.bookmarked
                ? 'bg-[#00D4FF] border-[#00D4FF] text-[#080F20]'
                : 'bg-[#080F20]/75 border-[#1E2E52] text-[#F8FAFC] hover:bg-[#101B32]'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${article.bookmarked ? 'fill-[#080F20]' : ''}`} />
          </button>
        </div>

        <div className="p-6 space-y-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#A8B6CC]">
            <span className="text-[#00D4FF] font-semibold">{article.category}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#397BFF]" />
              {article.readTime}
            </span>
          </div>

          <h3 className="text-lg font-bold text-[#F8FAFC] group-hover:text-[#00D4FF] transition-colors leading-snug line-clamp-2">
            {article.title}
          </h3>

          <p className="text-[#CBD5E1] text-sm leading-relaxed line-clamp-2">
            {article.excerpt}
          </p>
        </div>
      </div>

      <div className="relative z-10 px-6 pb-5 pt-4 border-t border-[#1E2E52] flex items-center justify-between gap-2 text-xs">
        <span className="text-[#A8B6CC] truncate">{article.author}</span>
        <span className="text-[#00D4FF] font-bold group-hover:translate-x-1 transition-transform inline-flex items-center gap-1 shrink-0">
          <span>Read Article</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </article>
  );
};
