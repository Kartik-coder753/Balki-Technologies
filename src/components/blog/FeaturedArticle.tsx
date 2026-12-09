import React from 'react';
import { Calendar, Clock, ArrowUpRight, Bookmark } from 'lucide-react';
import { BlogArticle } from '../../types';
import { BlogImage } from './BlogImage';

interface FeaturedArticleProps {
  article: BlogArticle;
  onRead: (article: BlogArticle) => void;
  onToggleBookmark: (id: string) => void;
}

export const FeaturedArticle: React.FC<FeaturedArticleProps> = ({
  article,
  onRead,
  onToggleBookmark
}) => {
  return (
    <article
      onClick={() => onRead(article)}
      className="group balki-blog-gradient-border relative rounded-3xl overflow-hidden border border-[#1E2E52] bg-[#101B32] cursor-pointer hover:-translate-y-1 transition-all duration-300 grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-2xl hover:shadow-[#00D4FF]/10"
    >
      {/* Visual Side */}
      <div className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:min-h-[360px] overflow-hidden bg-[#050A17]">
        <BlogImage
          src={article.imageUrl}
          alt={article.title}
          className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700 ease-out"
          fallbackLabel={article.title}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#080F20]/80 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#101B32]/40 pointer-events-none"
        />

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleBookmark(article.id);
          }}
          aria-label={article.bookmarked ? 'Remove bookmark' : 'Bookmark featured article'}
          className={`absolute top-4 right-4 min-w-[40px] min-h-[40px] p-2.5 rounded-xl backdrop-blur-md border transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00D4FF] ${
            article.bookmarked
              ? 'bg-[#00D4FF] border-[#00D4FF] text-[#080F20]'
              : 'bg-[#080F20]/75 border-[#1E2E52] text-[#F8FAFC] hover:bg-[#101B32]'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${article.bookmarked ? 'fill-[#080F20]' : ''}`} />
        </button>
      </div>

      {/* Editorial Panel */}
      <div className="lg:col-span-5 p-6 sm:p-9 lg:p-10 flex flex-col justify-between gap-6 bg-[#101B32]">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#A8B6CC]">
            <span className="text-[#00D4FF] font-bold uppercase tracking-wider">
              Featured · {article.category}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#397BFF]" />
              {article.publishDate}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#A855F7]" />
              {article.readTime}
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-[#F8FAFC] group-hover:text-[#00D4FF] transition-colors leading-tight">
            {article.title}
          </h2>

          <p className="text-[#CBD5E1] text-sm sm:text-base leading-relaxed line-clamp-3">
            {article.excerpt}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-[#1E2E52]">
          <div>
            <div className="text-xs font-bold text-[#F8FAFC]">{article.author}</div>
            <div className="text-[11px] text-[#A8B6CC]">{article.authorRole}</div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRead(article);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00D4FF] to-[#397BFF] text-[#080F20] font-extrabold text-xs hover:brightness-110 transition shadow-lg shadow-[#00D4FF]/20 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00D4FF]"
          >
            <span>Read Article</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
};
