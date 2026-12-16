import React, { useState } from 'react';
import { X, Calendar, Clock, Bookmark, Share2, ThumbsUp, Check, ArrowLeft } from 'lucide-react';
import { BlogArticle } from '../types';
import { BlogImage } from './blog/BlogImage';

interface BlogReaderModalProps {
  article: BlogArticle | null;
  onClose: () => void;
  onToggleBookmark: (id: string) => void;
  onLike: (id: string) => void;
}

export const BlogReaderModal: React.FC<BlogReaderModalProps> = ({
  article,
  onClose,
  onToggleBookmark,
  onLike
}) => {
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState(false);

  if (!article) return null;

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleLikeClick = () => {
    if (!liked) {
      setLiked(true);
      onLike(article.id);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#040814]/85 backdrop-blur-md overflow-y-auto balki-blog-fade-in">
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-[#080F20] text-[#F8FAFC] border border-[#1E2E52] rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Sticky Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 bg-[#080F20]/95 backdrop-blur border-b border-[#1E2E52]">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-2 text-sm text-[#CBD5E1] hover:text-[#00D4FF] transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Insights</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onToggleBookmark(article.id)}
              className={`p-2 rounded-xl border transition cursor-pointer ${
                article.bookmarked
                  ? 'bg-[#00D4FF]/15 border-[#00D4FF]/40 text-[#00D4FF]'
                  : 'bg-[#101B32] border-[#1E2E52] text-[#CBD5E1] hover:text-[#F8FAFC]'
              }`}
              aria-label={article.bookmarked ? 'Bookmarked' : 'Bookmark article'}
            >
              <Bookmark className={`w-4 h-4 ${article.bookmarked ? 'fill-[#00D4FF]' : ''}`} />
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="p-2 rounded-xl bg-[#101B32] border border-[#1E2E52] text-[#CBD5E1] hover:text-[#F8FAFC] transition cursor-pointer"
              aria-label="Share article link"
            >
              {copied ? <Check className="w-4 h-4 text-[#34D399]" /> : <Share2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-[#101B32] border border-[#1E2E52] text-[#CBD5E1] hover:text-[#F8FAFC] transition cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="overflow-y-auto p-6 sm:p-10 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#A8B6CC]">
              <span className="text-[#00D4FF] font-bold uppercase tracking-wider">
                {article.category}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#397BFF]" /> {article.publishDate}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#A855F7]" /> {article.readTime}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-[#F8FAFC] tracking-tight leading-tight">
              {article.title}
            </h1>
          </div>

          <div className="flex items-center justify-between py-4 border-y border-[#1E2E52]">
            <div className="flex items-center gap-3">
              <div className="w-16 h-10 rounded-xl overflow-hidden border border-[#1E2E52] bg-white px-1.5 py-1 flex items-center justify-center">
                <BlogImage
                  src="/assets/aistudio/WhatsApp_Image_2026-12-11_at_1.14.05_PM_4a08a210.jpeg"
                  alt={article.author}
                  className="w-full h-full object-contain"
                  fallbackLabel={article.author}
                />
              </div>
              <div>
                <div className="text-sm font-semibold text-[#F8FAFC]">{article.author}</div>
                <div className="text-xs text-[#A8B6CC]">{article.authorRole}</div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLikeClick}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                liked
                  ? 'bg-[#10B981]/15 border-[#10B981]/40 text-[#34D399]'
                  : 'bg-[#101B32] border-[#1E2E52] text-[#CBD5E1] hover:bg-[#162442]'
              }`}
            >
              <ThumbsUp className={`w-3.5 h-3.5 ${liked ? 'fill-[#34D399]' : ''}`} />
              <span>{article.likes + (liked ? 1 : 0)} Likes</span>
            </button>
          </div>

          <div className="relative aspect-video rounded-2xl overflow-hidden border border-[#1E2E52] bg-[#050A17]">
            <BlogImage
              src={article.imageUrl}
              alt={article.title}
              className="w-full h-full object-cover"
              fallbackLabel={article.title}
            />
          </div>

          <div
            className="balki-blog-prose max-w-none"
            dangerouslySetInnerHTML={{ __html: article.content }}
          />

          <div className="pt-6 border-t border-[#1E2E52] flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#A8B6CC] mr-2">Topics:</span>
            {article.tags.map((tag, idx) => (
              <span
                key={idx}
                className="px-3 py-1 rounded-lg bg-[#101B32] border border-[#1E2E52] text-xs text-[#CBD5E1]"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
