import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Bookmark,
  Clock,
  Calendar,
  ArrowRight,
  Building2,
  BookOpen
} from 'lucide-react';
import { BlogArticle, CaseStudyBlog } from '../types';
import { initialBlogArticles } from '../data/blogsData';
import { BlogHero } from './blog/BlogHero';
import { FeaturedArticle } from './blog/FeaturedArticle';
import { BlogCategoryFilter } from './blog/BlogCategoryFilter';
import { BlogCard } from './blog/BlogCard';
import { InstagramHighlights } from './blog/InstagramHighlights';
import { LinkedInUpdates } from './blog/LinkedInUpdates';
import { SocialChannelsHub } from './blog/SocialChannelsHub';
import { BlogDetailPage } from './blog/BlogDetailPage';
import { BlogImage } from './blog/BlogImage';

const BOOKMARKS_STORAGE_KEY = 'balki_blog_bookmarks_v1';

interface BlogFeedSectionProps {
  labGuides?: CaseStudyBlog[];
  caseStudies?: CaseStudyBlog[];
  onOpenCaseStudy?: (study: CaseStudyBlog) => void;
}

const getCaseStudyFallbackImage = (study: CaseStudyBlog): string => {
  if (study.productsUsed && study.productsUsed.length > 0 && study.productsUsed[0].image.startsWith('/')) {
    return study.productsUsed[0].image;
  }
  return '/products/lab_rental_fleet_3d_dso.png';
};

export const BlogFeedSection: React.FC<BlogFeedSectionProps> = ({
  labGuides = [],
  caseStudies = [],
  onOpenCaseStudy
}) => {
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(BOOKMARKS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [likedCounts, setLikedCounts] = useState<Record<string, number>>({});
  const [selectedPath, setSelectedPath] = useState<string>('All Insights');
  const [selectedTopic, setSelectedTopic] = useState<string>('All Topics');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeArticleId, setActiveArticleId] = useState<string | null>(null);
  const [showBookmarkedOnly, setShowBookmarkedOnly] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(bookmarkedIds));
    } catch {
      // ignore storage errors
    }
  }, [bookmarkedIds]);

  const articles: BlogArticle[] = useMemo(() => {
    return initialBlogArticles.map((art) => ({
      ...art,
      bookmarked: bookmarkedIds.includes(art.id),
      likes: art.likes + (likedCounts[art.id] || 0)
    }));
  }, [bookmarkedIds, likedCounts]);

  const activeArticle = useMemo(() => {
    if (!activeArticleId) return null;
    return articles.find((a) => a.id === activeArticleId) || null;
  }, [articles, activeArticleId]);

  const handleToggleBookmark = (id: string) => {
    setBookmarkedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleLike = (id: string) => {
    setLikedCounts((prev) => ({
      ...prev,
      [id]: (prev[id] || 0) + 1
    }));
  };

  const handleSelectPath = (path: string) => {
    setSelectedPath(path);
    if (path !== 'Articles & Blogs' && path !== 'All Insights') {
      setSelectedTopic('All Topics');
    }
  };

  const showTopicsBar =
    selectedPath === 'All Insights' || selectedPath === 'Articles & Blogs';

  const filteredArticles = useMemo(() => {
    return articles.filter((art) => {
      let matchesPath = true;
      if (selectedPath === 'Articles & Blogs') {
        matchesPath = [
          'Robotics & Automation',
          'Artificial Intelligence',
          'ATL Labs & STEM Education',
          'Clean Energy',
          'Innovation & Research',
          'Projects & Case Studies',
          'Events & Company Updates'
        ].includes(art.category);
      } else if (selectedPath === 'Lab Guides') {
        matchesPath =
          art.category === 'ATL Labs & STEM Education' || art.tags.includes('STEM');
      } else if (selectedPath === 'Case Studies') {
        matchesPath = art.category === 'Projects & Case Studies';
      } else if (selectedPath === 'Events & Achievements') {
        matchesPath = art.category === 'Events & Company Updates';
      }

      const matchesTopic =
        !showTopicsBar || selectedTopic === 'All Topics'
          ? true
          : art.category === selectedTopic;

      const q = searchQuery.trim().toLowerCase();
      const matchesSearch = !q
        ? true
        : art.title.toLowerCase().includes(q) ||
          art.excerpt.toLowerCase().includes(q) ||
          art.category.toLowerCase().includes(q) ||
          art.tags.some((t) => t.toLowerCase().includes(q));

      const matchesBookmark = showBookmarkedOnly ? Boolean(art.bookmarked) : true;

      return matchesPath && matchesTopic && matchesSearch && matchesBookmark;
    });
  }, [articles, selectedPath, selectedTopic, showTopicsBar, searchQuery, showBookmarkedOnly]);

  const filteredStudiesAndGuides = useMemo(() => {
    const sourceList =
      selectedPath === 'Lab Guides'
        ? labGuides
        : selectedPath === 'Case Studies'
          ? caseStudies
          : [...labGuides, ...caseStudies];

    const q = searchQuery.trim().toLowerCase();
    if (!q) return sourceList;
    return sourceList.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.clientOrCompany.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [selectedPath, labGuides, caseStudies, searchQuery]);

  const featuredArticle = useMemo(
    () => articles.find((art) => art.featured) || articles[0],
    [articles]
  );

  if (activeArticle) {
    return (
      <BlogDetailPage
        article={activeArticle}
        allArticles={articles}
        onSelectArticle={(art) => setActiveArticleId(art.id)}
        onBack={() => setActiveArticleId(null)}
        onToggleBookmark={handleToggleBookmark}
        onLike={handleLike}
      />
    );
  }

  const isSocialOnlyPath =
    selectedPath === 'Instagram Updates' || selectedPath === 'LinkedIn Updates';
  const showFeatured =
    selectedPath === 'All Insights' &&
    selectedTopic === 'All Topics' &&
    !searchQuery.trim() &&
    !showBookmarkedOnly &&
    Boolean(featuredArticle);

  const gridArticles = showFeatured
    ? filteredArticles.filter((a) => a.id !== featuredArticle.id)
    : filteredArticles;

  const showGuidesSection =
    !showBookmarkedOnly &&
    (selectedPath === 'Lab Guides' || selectedPath === 'Case Studies');

  return (
    <div className="py-6 sm:py-10 px-4 sm:px-8 lg:px-10 max-w-7xl mx-auto space-y-10 balki-blog-fade-in">
      {/* Immersive 3D Blog Hero */}
      <BlogHero
        onExplore={() => {
          const el = document.getElementById('blog-content-paths');
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
      />

      {/* Interactive Content Path & Topic Navigation */}
      <BlogCategoryFilter
        selectedPath={selectedPath}
        onSelectPath={handleSelectPath}
        selectedTopic={selectedTopic}
        onSelectTopic={setSelectedTopic}
        showTopicsBar={showTopicsBar}
      />

      {/* Section Title, Search & Bookmarks Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-[#F8FAFC]">
            {selectedPath === 'Instagram Updates'
              ? 'Instagram Showcase & Channel'
              : selectedPath === 'LinkedIn Updates'
                ? 'LinkedIn Company Channel'
                : showBookmarkedOnly
                  ? 'Saved Insights & Reading List'
                  : selectedTopic !== 'All Topics' && showTopicsBar
                    ? selectedTopic
                    : selectedPath}
          </h2>
          <p className="text-xs sm:text-sm text-[#A8B6CC] mt-0.5">
            {isSocialOnlyPath
              ? 'Official Balki Technologies social links and preview showcases'
              : 'Curated STEM engineering articles, lab setup guides, and verified field research'}
          </p>
        </div>

        {!isSocialOnlyPath && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:flex-initial min-w-[220px]">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8B6CC]" />
              <input
                type="text"
                placeholder="Search articles, robotics, ATL..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search blog insights"
                className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-xl bg-[#101B32] border border-[#1E2E52] text-[#F8FAFC] placeholder-[#A8B6CC]/70 text-xs sm:text-sm focus:outline-none focus:border-[#00D4FF] transition"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowBookmarkedOnly(!showBookmarkedOnly)}
              aria-pressed={showBookmarkedOnly}
              className={`min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00D4FF] ${
                showBookmarkedOnly
                  ? 'bg-[#00D4FF] text-[#080F20] border-[#00D4FF] shadow-lg shadow-[#00D4FF]/20'
                  : 'bg-[#101B32] border-[#1E2E52] text-[#CBD5E1] hover:text-[#F8FAFC] hover:border-[#00D4FF]/40'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${showBookmarkedOnly ? 'fill-[#080F20]' : ''}`} />
              <span>Saved ({bookmarkedIds.length})</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Content Switcher */}
      {selectedPath === 'Instagram Updates' ? (
        <InstagramHighlights />
      ) : selectedPath === 'LinkedIn Updates' ? (
        <LinkedInUpdates />
      ) : (
        <div className="space-y-12">
          {/* Featured Article */}
          {showFeatured && featuredArticle && (
            <FeaturedArticle
              article={featuredArticle}
              onRead={(art) => setActiveArticleId(art.id)}
              onToggleBookmark={handleToggleBookmark}
            />
          )}

          {/* Lab Guides & Case Studies Detailed Cards (when Lab Guides or Case Studies path selected) */}
          {showGuidesSection && filteredStudiesAndGuides.length > 0 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-[#1E2E52] pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#00D4FF]">
                  {selectedPath === 'Lab Guides'
                    ? 'Equipment & Curriculum Guides'
                    : 'Institutional Field Case Studies'}
                </span>
                <span className="text-xs text-[#A8B6CC]">
                  {filteredStudiesAndGuides.length} Reports
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredStudiesAndGuides.map((study) => (
                  <article
                    key={study.id}
                    onClick={() => onOpenCaseStudy?.(study)}
                    className="group balki-blog-gradient-border bg-[#101B32] border border-[#1E2E52] rounded-2xl overflow-hidden hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-[#00D4FF]/10 transition-all duration-300 flex flex-col justify-between cursor-pointer"
                  >
                    <div>
                      <div className="relative aspect-[16/10] overflow-hidden bg-[#050A17]">
                        <BlogImage
                          src={study.coverImage}
                          alt={study.title}
                          fallbackSrc={getCaseStudyFallbackImage(study)}
                          fallbackLabel={study.title}
                          className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-500"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#080F20]/80 via-transparent to-transparent pointer-events-none"
                        />
                      </div>

                      <div className="p-6 space-y-3">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#A8B6CC]">
                          <span className="text-[#00D4FF] font-semibold">{study.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-[#397BFF]" />
                            {study.readTimeMinutes} min read
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-[#A855F7]" />
                            {study.publishedDate}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 text-xs text-[#A8B6CC]">
                          <Building2 className="w-3.5 h-3.5 text-[#00D4FF] shrink-0" />
                          <span className="truncate">{study.clientOrCompany}</span>
                        </div>

                        <h3 className="text-lg font-bold text-[#F8FAFC] group-hover:text-[#00D4FF] transition-colors line-clamp-2 leading-snug">
                          {study.title}
                        </h3>

                        <p className="text-sm text-[#CBD5E1] line-clamp-2 leading-relaxed">
                          {study.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="px-6 pb-5 pt-4 border-t border-[#1E2E52] flex items-center justify-between text-xs">
                      <span className="text-[#00D4FF] font-bold inline-flex items-center gap-1.5 group-hover:translate-x-1 transition-transform">
                        <span>Read Full Report</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                      <span className="text-[#A8B6CC] tabular-nums">
                        {study.productsUsed?.length || 1} Hardware Kits
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* Editorial Articles Grid */}
          {gridArticles.length > 0 ? (
            <div className="space-y-5">
              {showGuidesSection && (
                <div className="border-b border-[#1E2E52] pb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#A855F7]">
                    Related Editorial Articles
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {gridArticles.map((article, idx) => (
                  <BlogCard
                    key={article.id}
                    article={article}
                    index={idx}
                    onRead={(art) => setActiveArticleId(art.id)}
                    onToggleBookmark={handleToggleBookmark}
                  />
                ))}
              </div>
            </div>
          ) : (
            !showGuidesSection && (
              <div className="text-center py-16 px-6 bg-[#101B32] rounded-2xl border border-[#1E2E52] space-y-4">
                <BookOpen className="w-10 h-10 text-[#00D4FF] mx-auto opacity-80" />
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-[#F8FAFC]">
                    No articles matched your filter
                  </h3>
                  <p className="text-sm text-[#CBD5E1]">
                    Try clearing your search query, toggling Saved off, or switching topics.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedTopic('All Topics');
                    setSelectedPath('All Insights');
                    setShowBookmarkedOnly(false);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00D4FF] to-[#397BFF] text-[#080F20] font-bold text-xs cursor-pointer hover:brightness-110 transition"
                >
                  Reset Filters
                </button>
              </div>
            )
          )}

          {/* Quick Case Studies Preview on All Insights */}
          {selectedPath === 'All Insights' &&
            selectedTopic === 'All Topics' &&
            !searchQuery.trim() &&
            !showBookmarkedOnly &&
            (labGuides.length > 0 || caseStudies.length > 0) && (
              <section className="pt-8 border-t border-[#1E2E52] space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#A855F7]">
                      Institutional Research & Equipment Guides
                    </div>
                    <h2 className="text-2xl font-black text-[#F8FAFC] mt-1">
                      Lab Guides & Field Case Studies
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedPath('Lab Guides')}
                      className="px-3.5 py-2 rounded-xl bg-[#101B32] border border-[#1E2E52] text-xs font-bold text-[#CBD5E1] hover:text-[#00D4FF] hover:border-[#00D4FF]/40 transition cursor-pointer"
                    >
                      All Lab Guides
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedPath('Case Studies')}
                      className="px-3.5 py-2 rounded-xl bg-[#101B32] border border-[#1E2E52] text-xs font-bold text-[#CBD5E1] hover:text-[#00D4FF] hover:border-[#00D4FF]/40 transition cursor-pointer"
                    >
                      All Case Studies
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[...labGuides.slice(0, 1), ...caseStudies.slice(0, 2)].map((study) => (
                    <article
                      key={study.id}
                      onClick={() => onOpenCaseStudy?.(study)}
                      className="group balki-blog-gradient-border bg-[#101B32] border border-[#1E2E52] rounded-2xl overflow-hidden hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between cursor-pointer"
                    >
                      <div>
                        <div className="relative aspect-[16/10] overflow-hidden bg-[#050A17]">
                          <BlogImage
                            src={study.coverImage}
                            alt={study.title}
                            fallbackSrc={getCaseStudyFallbackImage(study)}
                            fallbackLabel={study.title}
                            className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                          />
                        </div>
                        <div className="p-5 space-y-2.5">
                          <div className="text-xs text-[#00D4FF] font-semibold">
                            {study.category} · {study.readTimeMinutes} min read
                          </div>
                          <h3 className="text-base font-bold text-[#F8FAFC] group-hover:text-[#00D4FF] transition-colors line-clamp-2">
                            {study.title}
                          </h3>
                          <p className="text-xs text-[#CBD5E1] line-clamp-2 leading-relaxed">
                            {study.subtitle}
                          </p>
                        </div>
                      </div>
                      <div className="px-5 pb-4 pt-3 border-t border-[#1E2E52] flex items-center justify-between text-xs">
                        <span className="text-[#A8B6CC] truncate">{study.location}</span>
                        <span className="text-[#00D4FF] font-bold inline-flex items-center gap-1 shrink-0">
                          Read <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

          {/* Official Social Channels Strip */}
          {selectedPath === 'All Insights' && !showBookmarkedOnly && <SocialChannelsHub />}
        </div>
      )}
    </div>
  );
};
