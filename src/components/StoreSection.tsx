import React, { useState, useMemo } from 'react';
import {
  Product,
  ProductCategory,
  GradeLevel,
  ClientReview,
  CaseStudyBlog,
  Course,
  RentalEquipment,
  NavTab
} from '../types';
import {
  CheckCircle2,
  Star,
  ShoppingCart,
  Eye,
  Filter,
  Sparkles,
  ShieldCheck,
  Truck,
  Building2,
  SlidersHorizontal,
  Zap,
  BookOpen,
  GraduationCap,
  Boxes,
  Search,
  X,
  AlertTriangle,
  Package,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { FeaturedProductSpotlight } from './FeaturedProductSpotlight';
import { ProductsCatalogueSection } from './ProductsCatalogueSection';
import { ClientReviewsHub } from './ClientReviewsHub';
import { CaseStudiesBlogSection } from './CaseStudiesBlogSection';
import { CaseStudyModal } from './CaseStudyModal';
import { LatestUpdatesCorner } from './LatestUpdatesCorner';
import { RobocupSpecialMentionSection } from './RobocupSpecialMentionSection';
import { initialClientReviews, initialCaseStudyBlogs } from '../data/blogAndReviewsData';
import { formatInr } from '../utils/formatCurrency';

interface StoreSectionProps {
  products: Product[];
  courses?: Course[];
  rentals?: RentalEquipment[];
  reviews?: ClientReview[];
  caseStudies?: CaseStudyBlog[];
  onAddToCart: (product: Product, quantity?: number) => void;
  onSelectProduct: (product: Product) => void;
  onBuyNow: (product: Product, quantity?: number) => void;
  searchQuery: string;
  setSearchQuery?: (query: string) => void;
  openB2BModal: () => void;
  onAddReview?: (review: ClientReview) => void;
  initialCategory?: ProductCategory;
  selectedCategory?: ProductCategory;
  setSelectedCategory?: (category: ProductCategory) => void;
  setActiveTab?: (tab: NavTab) => void;
  onNavigate?: (tab: NavTab) => void;
}

const ITEMS_PER_PAGE = 24;

export const StoreSection: React.FC<StoreSectionProps> = ({
  products,
  courses = [],
  rentals = [],
  reviews = initialClientReviews,
  caseStudies = initialCaseStudyBlogs,
  onAddToCart,
  onSelectProduct,
  onBuyNow,
  searchQuery,
  setSearchQuery,
  openB2BModal,
  initialCategory = 'all',
  selectedCategory: externalCategory,
  setSelectedCategory: setExternalCategory,
  setActiveTab,
  onNavigate
}) => {
  const [internalCategory, setInternalCategory] = useState<ProductCategory>(externalCategory ?? initialCategory);
  const [selectedGrade, setSelectedGrade] = useState<GradeLevel>('All Grades');
  const [selectedComponentType, setSelectedComponentType] = useState<'All' | 'Non-Consumable' | 'Consumable'>('All');
  const [sortBy, setSortBy] = useState<'featured' | 'price-low' | 'price-high' | 'rating'>('featured');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [showAllItems, setShowAllItems] = useState(false);
  const [activeStudyModal, setActiveStudyModal] = useState<CaseStudyBlog | null>(null);

  const activeCategory = externalCategory ?? internalCategory;
  const updateCategory = (cat: ProductCategory) => {
    setInternalCategory(cat);
    if (setExternalCategory) {
      setExternalCategory(cat);
    }
    setCurrentPage(1);
    setShowAllItems(false);
  };

  React.useEffect(() => {
    if (externalCategory !== undefined) {
      setInternalCategory(externalCategory);
      setCurrentPage(1);
    }
  }, [externalCategory]);

  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedGrade, selectedComponentType, inStockOnly, sortBy]);

  // Separate Complete Packages vs Individual Products (exclude internal benchmark test items from public UI)
  const completePackages = useMemo(() => {
    return products.filter(
      (p) => !p.isBenchmarkItem && (p.itemKind === 'package' || p.category === 'atl-packages')
    );
  }, [products]);

  const individualProducts = useMemo(() => {
    return products.filter(
      (p) => !p.isBenchmarkItem && p.itemKind !== 'package' && p.category !== 'atl-packages'
    );
  }, [products]);

  const flagshipProduct = useMemo(() => {
    return completePackages.find((p) => p.id === 'pkg-prod-e') || completePackages[0] || products[0];
  }, [completePackages, products]);

  // Genuine Shop Categories strictly for Individual Products
  const shopCategories = useMemo((): { id: ProductCategory; label: string }[] => {
    const countOf = (cat: ProductCategory) => individualProducts.filter((p) => p.category === cat).length;
    const raw: { id: ProductCategory; label: string }[] = [
      { id: 'all', label: `All Individual Products (${individualProducts.length})` },
      { id: 'microcontrollers', label: `Microcontrollers, SBC & AI (${countOf('microcontrollers')})` },
      { id: 'sensors', label: `Sensors, Displays & Comms (${countOf('sensors')})` },
      { id: 'robotics-mechanics', label: `Robotics, Motors & Actuators (${countOf('robotics-mechanics')})` },
      { id: 'drone-3d', label: `3D Printing, VR & Tools (${countOf('drone-3d')})` },
      { id: 'physics-lab', label: `Power, Electronics & Solar (${countOf('physics-lab')})` },
      { id: 'biology-anatomy', label: `Biotech, Agri & Sanitation (${countOf('biology-anatomy')})` },
      { id: 'grade-kits', label: `Grade-Progressive Kits (${countOf('grade-kits')})` },
      { id: 'chemistry-lab', label: `Chemistry Lab (${countOf('chemistry-lab')})` },
      { id: 'microscopes-optics', label: `Microscopes & Optics (${countOf('microscopes-optics')})` },
      { id: 'mathematics-lab', label: `Math & Geometry (${countOf('mathematics-lab')})` }
    ];
    return raw.filter((c) => c.id === 'all' || countOf(c.id) > 0);
  }, [individualProducts]);

  const grades: GradeLevel[] = ['All Grades', 'Class 3-5', 'Class 6-8', 'Class 9-10', 'Class 11-12'];

  const filteredIndividualProducts = useMemo(() => {
    const effectiveCategory = activeCategory === 'atl-packages' ? 'all' : activeCategory;
    return individualProducts
      .filter((product) => {
        if (effectiveCategory !== 'all' && product.category !== effectiveCategory) {
          return false;
        }
        if (
          selectedGrade !== 'All Grades' &&
          product.gradeLevel !== selectedGrade &&
          product.gradeLevel !== 'All Grades'
        ) {
          return false;
        }
        if (selectedComponentType !== 'All' && product.componentType !== selectedComponentType) {
          return false;
        }
        if (inStockOnly && product.stock <= 0) {
          return false;
        }
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = (product.name?.toLowerCase() || '').includes(q);
          const matchModel = (product.offeredMakeModel?.toLowerCase() || '').includes(q);
          const matchDesc = (product.shortDesc?.toLowerCase() || '').includes(q);
          const matchSku = (product.sku?.toLowerCase() || '').includes(q);
          if (!matchName && !matchModel && !matchDesc && !matchSku) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-low') {
          if (a.priceRequiresConfirmation && !b.priceRequiresConfirmation) return 1;
          if (!a.priceRequiresConfirmation && b.priceRequiresConfirmation) return -1;
          return a.price - b.price;
        }
        if (sortBy === 'price-high') return b.price - a.price;
        if (sortBy === 'rating') return b.rating - a.rating;
        return 0;
      });
  }, [
    individualProducts,
    activeCategory,
    selectedGrade,
    selectedComponentType,
    inStockOnly,
    searchQuery,
    sortBy
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredIndividualProducts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const visibleIndividualProducts = useMemo(() => {
    if (showAllItems) return filteredIndividualProducts;
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredIndividualProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredIndividualProducts, showAllItems, safePage]);

  const packageMatchedBySearch = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return completePackages.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.shortDesc.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (p.quotationNo?.toLowerCase() || '').includes(q)
    );
  }, [completePackages, searchQuery]);

  return (
    <div className="space-y-10 pb-16">
      {/* Hero Showcase Banner */}
      <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-slate-950 text-white shadow-xl border border-slate-800">
        <img
          src="https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&w=1600&q=80"
          alt="STEM Innovation Laboratory"
          referrerPolicy="no-referrer"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
          className="absolute inset-0 w-full h-full object-cover object-center opacity-30 mix-blend-overlay pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/85 to-amber-950/35 pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(245,158,11,0.15),transparent_50%)] pointer-events-none" />
        <div className="relative px-4 py-8 sm:px-8 sm:py-12 md:px-12 md:py-16 max-w-5xl">
          <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-[11px] sm:text-xs font-bold mb-3 sm:mb-4 max-w-full truncate">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Official ATL &amp; NEP 2020 Lab Hardware Partner</span>
          </div>

          <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
            India&apos;s Most Complete <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-400 to-amber-200">
              ATL Packages &amp; STEM Hardware Store
            </span>
          </h1>

          <p className="mt-3 sm:mt-4 text-xs sm:text-sm md:text-base text-slate-300 max-w-2xl leading-relaxed">
            Browse turnkey Complete Packages (Packages A–E) in our Products Catalogue or shop standalone microcontrollers, sensors, robotics hardware, and lab kits individually with exact quotation pricing and statutory 18% GST transparency.
          </p>

          <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <a
              href="#products-catalogue"
              className="w-full sm:w-auto px-5 sm:px-6 py-3 bg-amber-600 hover:bg-amber-700 text-white text-xs sm:text-sm font-bold rounded-xl shadow-lg hover:shadow-amber-600/30 transition-all flex items-center justify-center gap-2 min-h-[44px]"
            >
              <Boxes className="w-4 h-4 shrink-0" />
              <span>View Complete Packages (A–E)</span>
            </a>
            <a
              href="#individual-shop"
              className="w-full sm:w-auto px-5 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-semibold rounded-xl border border-slate-700 transition-all flex items-center justify-center gap-2 min-h-[44px]"
            >
              <ShoppingCart className="w-4 h-4 shrink-0" />
              <span>Shop Individual Products ({individualProducts.length})</span>
            </a>
          </div>

          <div className="mt-8 sm:mt-10 pt-4 sm:pt-6 border-t border-slate-800/80 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="text-[11px] sm:text-xs">12-Month Onsite Warranty</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="text-[11px] sm:text-xs">Pan-India Safe Dispatch</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="text-[11px] sm:text-xs">NEP 2020 &amp; AIM Aligned</span>
            </div>
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="text-[11px] sm:text-xs">GST B2B Tax Invoices</span>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Anchor Jump Bar */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-2.5 px-3 sm:px-4 bg-white rounded-2xl border border-slate-200/90 shadow-2xs scroll-smooth touch-pan-x">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider hidden sm:inline shrink-0">
          Sections:
        </span>
        <div className="flex items-center gap-2 text-xs shrink-0">
          <button
            type="button"
            onClick={() => document.getElementById('robocup-special-mention')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-black border border-amber-400 hover:bg-amber-400 active:scale-95 transition-all flex items-center gap-1.5 shadow-xs shrink-0 cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5 fill-slate-950 text-slate-950" />
            <span>ROBOCUP 2027 Hackathon</span>
          </button>

          <button
            type="button"
            onClick={() => document.getElementById('products-catalogue')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-bold hover:bg-slate-800 active:scale-95 transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Boxes className="w-3.5 h-3.5 text-amber-400" />
            <span>Products Catalogue · Packages ({completePackages.length})</span>
          </button>

          <button
            type="button"
            onClick={() => document.getElementById('individual-shop')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            className="px-3 py-1.5 rounded-lg bg-amber-50 text-amber-800 font-bold border border-amber-200/80 hover:bg-amber-100 active:scale-95 transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <ShoppingCart className="w-3.5 h-3.5 text-amber-600" />
            <span>Shop · Individual Products ({individualProducts.length})</span>
          </button>

          <button
            type="button"
            onClick={() => document.getElementById('flagship-spotlight')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-semibold hover:bg-slate-200 active:scale-95 transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Flagship Lab</span>
          </button>

          <button
            type="button"
            onClick={() => document.getElementById('client-reviews')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-semibold hover:bg-slate-200 active:scale-95 transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <GraduationCap className="w-3.5 h-3.5 text-amber-600" />
            <span>School Reviews</span>
          </button>

          <button
            type="button"
            onClick={() => document.getElementById('case-studies-blogs')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 font-semibold hover:bg-slate-200 active:scale-95 transition-all flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-600" />
            <span>Case Studies</span>
          </button>
        </div>
      </div>

      {/* Special Mention Section: National ROBOCUP Hackathon 2026-27 */}
      <RobocupSpecialMentionSection
        setActiveTab={setActiveTab || onNavigate}
        onExploreCategory={(cat) => {
          updateCategory(cat as ProductCategory);
          setTimeout(() => {
            document.getElementById('individual-shop')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 80);
        }}
        openB2BModal={openB2BModal}
      />

      {/* Latest Updates Corner */}
      <LatestUpdatesCorner
        products={products}
        courses={courses}
        rentals={rentals}
        onSelectProduct={onSelectProduct}
        onAddToCart={onAddToCart}
        onBuyNow={onBuyNow}
        setActiveTab={setActiveTab || onNavigate}
        openB2BModal={openB2BModal}
      />

      {/* Flagship Turnkey Package Spotlight */}
      {flagshipProduct && (
        <FeaturedProductSpotlight
          flagshipProduct={flagshipProduct}
          onAddToCart={onAddToCart}
          onBuyNow={onBuyNow}
          onSelectProduct={onSelectProduct}
          openB2BModal={openB2BModal}
        />
      )}

      {/* ============================================================
          SECTION 1: PRODUCTS CATALOGUE (COMPLETE PACKAGES ONLY)
          ============================================================ */}
      <ProductsCatalogueSection
        packages={packageMatchedBySearch.length > 0 && searchQuery.trim() ? packageMatchedBySearch : completePackages}
        onAddToCart={onAddToCart}
        onBuyNow={onBuyNow}
        onSelectProduct={onSelectProduct}
        openB2BModal={openB2BModal}
        onNavigate={setActiveTab || onNavigate}
      />

      {/* ============================================================
          SECTION 2: SHOP (INDIVIDUAL PRODUCTS & STANDALONE KITS)
          ============================================================ */}
      <section id="individual-shop" className="pt-6 space-y-5 scroll-mt-24">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="space-y-1.5 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 border border-amber-300/80 text-amber-900 text-[11px] font-bold tracking-wide">
              <Package className="w-3.5 h-3.5" />
              <span>INDIVIDUAL SHOP · STANDALONE PRODUCTS &amp; LAB KITS</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Shop Individual Hardware &amp; Curriculum Kits
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Every standalone component, sensor, motor, and STEM kit from our 169-item quotation and lab series—listed individually with exact quotation base rates + 18% GST.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery?.(e.target.value)}
                placeholder="Search boards, sensors, SKUs..."
                className="pl-9 pr-8 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-amber-500 w-full sm:w-64"
              />
              {searchQuery && setSearchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <span className="text-xs font-bold text-amber-800 bg-amber-50 px-3 py-2 rounded-xl border border-amber-200 shrink-0">
              {filteredIndividualProducts.length} Individual Items
            </span>
          </div>
        </div>

        {/* Category Filter Tabs (Individual Products Only) — Responsive Wrapping Layout */}
        <div
          role="tablist"
          aria-label="Individual Shop Categories"
          className="flex flex-wrap items-center gap-2 pb-1"
        >
          {shopCategories.map((cat) => {
            const effectiveCat = activeCategory === 'atl-packages' ? 'all' : activeCategory;
            const isActive = effectiveCat === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => updateCategory(cat.id)}
                className={`px-3 sm:px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all active:scale-95 min-h-[38px] flex items-center cursor-pointer ${
                  isActive
                    ? 'bg-amber-600 text-white shadow-md ring-2 ring-amber-500/25'
                    : 'bg-white text-slate-700 hover:bg-amber-50 hover:text-amber-900 hover:border-amber-300 border border-slate-200'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Real-time Active Category / Filter Summary Strip */}
        {(activeCategory !== 'all' && activeCategory !== 'atl-packages') ||
        selectedGrade !== 'All Grades' ||
        selectedComponentType !== 'All' ||
        inStockOnly ||
        searchQuery.trim() ? (
          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-amber-50/90 border border-amber-200/90 text-xs">
            <div className="flex flex-wrap items-center gap-2 text-amber-950 font-medium">
              <span>
                Active View:{' '}
                <strong className="font-bold">
                  {shopCategories.find((c) => c.id === activeCategory)?.label || 'All Individual Products'}
                </strong>
              </span>
              <span className="text-amber-700 font-bold">
                • {filteredIndividualProducts.length} matching item{filteredIndividualProducts.length === 1 ? '' : 's'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                updateCategory('all');
                setSelectedGrade('All Grades');
                setSelectedComponentType('All');
                setInStockOnly(false);
                setSearchQuery?.('');
              }}
              className="px-2.5 py-1 rounded-lg bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold text-[11px] transition-colors cursor-pointer"
            >
              Show All ({individualProducts.length})
            </button>
          </div>
        ) : null}

        {/* Sub-Filters: Grade Level, Component Type, Stock & Sort */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 bg-white p-3 sm:p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="w-full lg:w-auto flex flex-col sm:flex-row sm:items-center gap-2.5">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1 shrink-0">
              <Filter className="w-3.5 h-3.5 text-amber-600" />
              Grade:
            </span>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 touch-pan-x">
              {grades.map((grade) => (
                <button
                  key={grade}
                  type="button"
                  onClick={() => setSelectedGrade(grade)}
                  className={`px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium transition-colors shrink-0 cursor-pointer ${
                    selectedGrade === grade
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {grade}
                </button>
              ))}
            </div>
          </div>

          <div className="w-full lg:w-auto flex flex-wrap items-center justify-between lg:justify-end gap-3 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
            <select
              value={selectedComponentType}
              onChange={(e) => setSelectedComponentType(e.target.value as any)}
              className="bg-slate-100 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              <option value="All">All Types</option>
              <option value="Non-Consumable">Non-Consumable Equipment</option>
              <option value="Consumable">Consumables &amp; Parts</option>
            </select>

            <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 w-4 h-4 cursor-pointer"
              />
              <span className="font-medium">In Stock Only</span>
            </label>

            <div className="flex items-center gap-1.5 text-xs text-slate-600">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-slate-100 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-medium focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                <option value="featured">Featured Order</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </div>
        </div>

        {/* Individual Products Grid */}
        {filteredIndividualProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 text-center space-y-3">
            <p className="text-slate-500 text-sm sm:text-base font-semibold">
              No individual products match your current filters.
            </p>
            <button
              type="button"
              onClick={() => {
                updateCategory('all');
                setSelectedGrade('All Grades');
                setSelectedComponentType('All');
                setInStockOnly(false);
                setSearchQuery?.('');
              }}
              className="px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl cursor-pointer"
            >
              Reset Shop Filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 min-[500px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
              {visibleIndividualProducts.map((product) => {
                const requiresConfirm = Boolean(product.priceRequiresConfirmation) || product.price <= 0;
                return (
                  <div
                    key={product.id}
                    className="bg-white rounded-2xl border border-slate-200/90 hover:border-amber-500/40 shadow-xs hover:shadow-xl transition-all duration-200 flex flex-col justify-between overflow-hidden group w-full"
                  >
                    <div>
                      {/* Image Box */}
                      <div
                        onClick={() => onSelectProduct(product)}
                        className="relative aspect-4/3 overflow-hidden bg-slate-100 cursor-pointer"
                      >
                        <img
                          src={product.image}
                          alt={product.name}
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            if (!e.currentTarget.dataset.fallback) {
                              e.currentTarget.dataset.fallback = '1';
                              e.currentTarget.src = '/products/arduino_uno_r4_minima.png';
                            }
                          }}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {/* Badges */}
                        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">
                          <span className="bg-slate-900/90 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-xs">
                            {product.quotationSNo
                              ? `ATL Item #${product.quotationSNo}`
                              : product.gradeLevel}
                          </span>
                          {product.componentType && (
                            <span className="bg-white/90 text-slate-800 text-[10px] font-bold px-2 py-0.5 rounded-md shadow-xs">
                              {product.componentType}
                            </span>
                          )}
                        </div>

                        <div className="absolute top-2.5 right-2.5 z-10">
                          {requiresConfirm ? (
                            <span className="bg-amber-500 text-slate-950 text-[10px] font-extrabold px-2 py-0.5 rounded-md shadow-xs">
                              Confirm Price
                            </span>
                          ) : product.stock <= 5 && product.stock > 0 ? (
                            <span className="bg-amber-500 text-slate-950 text-[10px] font-extrabold px-2 py-0.5 rounded-md shadow-xs">
                              Only {product.stock} left
                            </span>
                          ) : product.stock === 0 ? (
                            <span className="bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-xs">
                              Out of Stock
                            </span>
                          ) : null}
                        </div>
                      </div>

                      {/* Body Content */}
                      <div className="p-3.5 sm:p-4 space-y-2">
                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span className="font-mono truncate max-w-[145px]">SKU: {product.sku}</span>
                          <div className="flex items-center text-amber-500 font-bold shrink-0">
                            <Star className="w-3 h-3 fill-amber-500 mr-0.5" />
                            <span>{product.rating}</span>
                            <span className="text-slate-400 font-normal ml-1">({product.reviewsCount})</span>
                          </div>
                        </div>

                        <h3
                          onClick={() => onSelectProduct(product)}
                          className="font-bold text-slate-900 text-sm leading-snug line-clamp-2 hover:text-amber-600 cursor-pointer transition-colors min-h-[2.5rem]"
                        >
                          {product.name}
                        </h3>

                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                          {product.shortDesc}
                        </p>
                      </div>
                    </div>

                    {/* Price & Actions */}
                    <div className="p-3.5 sm:p-4 pt-0 border-t border-slate-100 mt-2 space-y-3">
                      {requiresConfirm ? (
                        <div className="pt-2.5 space-y-1">
                          <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-800">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                            <span>Price Confirmation Required</span>
                          </div>
                          <p className="text-[10px] text-slate-500 line-clamp-2 leading-tight">
                            {product.priceConfirmationReason || 'Standalone price not listed in source quotation.'}
                          </p>
                        </div>
                      ) : (
                        <div className="pt-2 space-y-0.5">
                          <div className="flex flex-wrap items-baseline justify-between gap-1">
                            <span className="text-base sm:text-lg font-extrabold text-slate-900">
                              {formatInr(product.price)}
                            </span>
                            <span className="text-[10px] font-semibold text-slate-500">
                              Incl. 18% GST
                            </span>
                          </div>
                          {typeof product.basePriceExclGst === 'number' && product.basePriceExclGst > 0 && (
                            <div className="text-[10px] font-mono text-slate-500">
                              Quotation Base: {formatInr(product.basePriceExclGst, { forceDecimals: true })} + GST
                            </div>
                          )}
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="flex items-center justify-center gap-1 py-2.5 px-2 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-all min-h-[40px] cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          <span>Specs</span>
                        </button>

                        {requiresConfirm ? (
                          <button
                            type="button"
                            onClick={openB2BModal}
                            className="flex items-center justify-center gap-1 py-2.5 px-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-all min-h-[40px] cursor-pointer"
                          >
                            <Building2 className="w-3.5 h-3.5 shrink-0" />
                            <span>Confirm Quote</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onAddToCart(product, 1)}
                            disabled={product.stock === 0}
                            className="flex items-center justify-center gap-1 py-2.5 px-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold shadow-xs hover:shadow-md transition-all min-h-[40px] cursor-pointer"
                          >
                            <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
                            <span>Add</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination Controls */}
            {filteredIndividualProducts.length > ITEMS_PER_PAGE && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white px-4 py-3 rounded-2xl border border-slate-200 text-xs">
                <div className="text-slate-600">
                  Showing{' '}
                  <strong className="text-slate-900">
                    {showAllItems
                      ? `all ${filteredIndividualProducts.length}`
                      : `${(safePage - 1) * ITEMS_PER_PAGE + 1}–${Math.min(
                          safePage * ITEMS_PER_PAGE,
                          filteredIndividualProducts.length
                        )}`}
                  </strong>{' '}
                  of <strong className="text-slate-900">{filteredIndividualProducts.length}</strong> individual products
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {!showAllItems && totalPages > 1 && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                        disabled={safePage === 1}
                        className="p-2 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                        aria-label="Previous page"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <span className="px-2.5 font-semibold text-slate-700">
                        Page {safePage} / {totalPages}
                      </span>
                      <button
                        type="button"
                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                        disabled={safePage === totalPages}
                        className="p-2 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                        aria-label="Next page"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setShowAllItems((prev) => !prev)}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold cursor-pointer"
                  >
                    {showAllItems ? 'Paginate View (24/page)' : `View All ${filteredIndividualProducts.length} Items`}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* Verified Registered Client Reviews Section */}
      <ClientReviewsHub products={products} onSelectProduct={onSelectProduct} />

      {/* Field Studies & Corporate Innovation Blogs */}
      <CaseStudiesBlogSection
        caseStudies={caseStudies}
        products={products}
        onOpenStudy={(study) => setActiveStudyModal(study)}
        onSelectProduct={onSelectProduct}
      />

      {/* Reader Modal for Case Studies */}
      {activeStudyModal && (
        <CaseStudyModal
          study={activeStudyModal}
          onClose={() => setActiveStudyModal(null)}
          products={products}
          onAddToCart={onAddToCart}
          onBuyNow={onBuyNow}
          onSelectProduct={onSelectProduct}
        />
      )}
    </div>
  );
};
