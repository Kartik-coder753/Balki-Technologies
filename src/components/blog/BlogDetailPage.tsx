import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Bookmark,
  Share2,
  ThumbsUp,
  Check
} from 'lucide-react';
import { BlogArticle } from '../../types';
import { BlogImage } from './BlogImage';
import { BlogCard } from './BlogCard';

interface BlogDetailPageProps {
  article: BlogArticle;
  allArticles?: BlogArticle[];
  onSelectArticle?: (article: BlogArticle) => void;
  onBack: () => void;
  onToggleBookmark: (id: string) => void;
  onLike: (id: string) => void;
}

export const BlogDetailPage: React.FC<BlogDetailPageProps> = ({
  article,
  allArticles = [],
  onSelectArticle,
  onBack,
  onToggleBookmark,
  onLike
}) => {
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    setLiked(false);
    setCopied(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [article.id]);

  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      if (total <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(100, Math.max(0, (window.scrollY / total) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: article.title,
          text: article.excerpt,
          url: window.location.href
        });
        return;
      }
    } catch {
      // Fall back to clipboard copy
    }
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleLike = () => {
    if (!liked) {
      setLiked(true);
      onLike(article.id);
    }
  };

  const relatedArticles = useMemo(() => {
    return allArticles
      .filter((a) => a.id !== article.id)
      .sort((a, b) => {
        const aScore =
          (a.category === article.category ? 3 : 0) +
          a.tags.filter((t) => article.tags.includes(t)).length;
        const bScore =
          (b.category === article.category ? 3 : 0) +
          b.tags.filter((t) => article.tags.includes(t)).length;
        return bScore - aScore;
      })
      .slice(0, 3);
  }, [allArticles, article]);

  return (
    <div className="relative bg-[#080F20] text-[#F8FAFC] balki-blog-fade-in">
      {/* Subtle top reading progress track */}
      <div
        aria-hidden="true"
        className="sticky top-0 z-20 h-1 w-full bg-[#101B32]"
      >
        <div
          className="h-full bg-gradient-to-r from-[#00D4FF] via-[#397BFF] to-[#A855F7] transition-[width] duration-150"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Centered Optimal Reading Container */}
      <div className="max-w-[840px] mx-auto py-8 sm:py-12 px-5 sm:px-8 space-y-8">
        {/* Back button */}
        <div>
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] inline-flex items-center gap-2.5 px-4 py-2 rounded-xl bg-[#101B32] border border-[#1E2E52] text-sm font-semibold text-[#CBD5E1] hover:text-[#00D4FF] hover:border-[#00D4FF]/40 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00D4FF]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Insights & Stories</span>
          </button>
        </div>

        {/* Article Header */}
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-sm text-[#A8B6CC]">
            <span className="text-[#00D4FF] font-bold uppercase tracking-wider">
              {article.category}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#397BFF]" />
              {article.publishDate}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#A855F7]" />
              {article.readTime}
            </span>
          </div>

          <h1
            style={{ fontSize: 'clamp(2rem, 4.5vw, 3.25rem)', textWrap: 'balance' }}
            className="font-black text-[#F8FAFC] tracking-tight leading-[1.12]"
          >
            {article.title}
          </h1>

          <p className="text-base sm:text-lg text-[#CBD5E1] leading-relaxed">
            {article.excerpt}
          </p>
        </header>

        {/* Author & Reader Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-4 px-5 rounded-2xl bg-[#101B32] border border-[#1E2E52]">
          <div className="flex items-center gap-3.5">
            <div className="w-16 h-11 rounded-xl overflow-hidden border border-[#00D4FF]/40 bg-white p-1 shrink-0 flex items-center justify-center">
              <BlogImage
                src="/assets/aistudio/WhatsApp_Image_2026-12-11_at_1.14.05_PM_4a08a210.jpeg"
                alt={article.author}
                className="w-full h-full object-contain"
                fallbackLabel={article.author}
              />
            </div>
            <div>
              <div className="text-sm font-bold text-[#F8FAFC]">{article.author}</div>
              <div className="text-xs text-[#A8B6CC]">{article.authorRole}</div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onToggleBookmark(article.id)}
              aria-label={article.bookmarked ? 'Remove bookmark' : 'Bookmark article'}
              className={`min-h-[42px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00D4FF] ${
                article.bookmarked
                  ? 'bg-[#00D4FF]/15 border-[#00D4FF]/50 text-[#00D4FF]'
                  : 'bg-[#080F20] border-[#1E2E52] text-[#CBD5E1] hover:text-[#F8FAFC] hover:border-[#397BFF]/50'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${article.bookmarked ? 'fill-[#00D4FF]' : ''}`} />
              <span className="hidden sm:inline">{article.bookmarked ? 'Saved' : 'Save'}</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              aria-label="Share article link"
              className="min-h-[42px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#080F20] border border-[#1E2E52] text-xs font-semibold text-[#CBD5E1] hover:text-[#F8FAFC] hover:border-[#397BFF]/50 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00D4FF]"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#34D399]" />
                  <span className="text-[#34D399]">Link Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4" />
                  <span className="hidden sm:inline">Share</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleLike}
              aria-pressed={liked}
              className={`min-h-[42px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00D4FF] ${
                liked
                  ? 'bg-[#10B981]/15 border-[#10B981]/45 text-[#34D399]'
                  : 'bg-[#080F20] border-[#1E2E52] text-[#CBD5E1] hover:text-[#F8FAFC] hover:border-[#397BFF]/50'
              }`}
            >
              <ThumbsUp className={`w-3.5 h-3.5 ${liked ? 'fill-[#34D399]' : ''}`} />
              <span className="tabular-nums">{article.likes}</span>
            </button>
          </div>
        </div>

        {/* Hero Visual Container */}
        <figure className="space-y-2.5">
          <div className="relative aspect-video rounded-2xl overflow-hidden border border-[#1E2E52] bg-[#050A17] shadow-2xl">
            <BlogImage
              src={article.imageUrl}
              alt={article.title}
              className="w-full h-full object-cover"
              fallbackLabel={article.title}
            />
          </div>
          <figcaption className="text-xs text-[#A8B6CC] text-center">
            {article.category} · Balki Technologies Engineering & STEM Knowledge Hub
          </figcaption>
        </figure>

        {/* High-Contrast Scoped Prose Body */}
        <div
          className="balki-blog-prose max-w-none pt-2"
          dangerouslySetInnerHTML={{ __html: article.content }}
        />

        {/* Topic Tags */}
        <div className="pt-8 border-t border-[#1E2E52] flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-bold uppercase tracking-wider text-[#A8B6CC] mr-1">
            Topics:
          </span>
          {article.tags.map((tag, idx) => (
            <span
              key={idx}
              className="px-3 py-1.5 rounded-lg bg-[#101B32] border border-[#1E2E52] text-xs font-medium text-[#CBD5E1]"
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>

      {/* Related Articles Section */}
      {relatedArticles.length > 0 && onSelectArticle && (
        <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-12 pt-8 border-t border-[#1E2E52] space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#00D4FF]">
                Continue Reading
              </div>
              <h2 className="text-2xl font-black text-[#F8FAFC] mt-1">
                Related Engineering & STEM Articles
              </h2>
            </div>
            <button
              type="button"
              onClick={onBack}
              className="text-xs font-bold text-[#00D4FF] hover:text-[#7CE8FF] transition cursor-pointer whitespace-nowrap"
            >
              View All Insights →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedArticles.map((rel, idx) => (
              <BlogCard
                key={rel.id}
                article={rel}
                index={idx}
                onRead={(art) => onSelectArticle(art)}
                onToggleBookmark={onToggleBookmark}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
