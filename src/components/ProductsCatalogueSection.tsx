import React, { useState, useMemo } from 'react';
import {
  Boxes,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  FileSpreadsheet,
  PackageCheck,
  Search,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Zap
} from 'lucide-react';
import { NavTab, Product } from '../types';
import { ATL_QUOTATION_PACKAGES, ATLQuotationPackage } from '../data/atlQuotationPackagesData';
import { formatInr } from '../utils/formatCurrency';

interface ProductsCatalogueSectionProps {
  packages: Product[];
  onAddToCart: (product: Product, quantity?: number) => void;
  onBuyNow: (product: Product, quantity?: number) => void;
  onSelectProduct: (product: Product) => void;
  openB2BModal: () => void;
  onNavigate?: (tab: NavTab) => void;
}

const PACKAGE_ACCENT_STYLES: Record<string, { badge: string; border: string; ring: string }> = {
  E: {
    badge: 'bg-amber-500 text-slate-950',
    border: 'border-amber-400/70 ring-1 ring-amber-400/30',
    ring: 'bg-amber-50/70 text-amber-900 border-amber-200'
  },
  A: {
    badge: 'bg-blue-600 text-white',
    border: 'border-slate-200 hover:border-blue-400/60',
    ring: 'bg-blue-50 text-blue-800 border-blue-200'
  },
  B: {
    badge: 'bg-emerald-600 text-white',
    border: 'border-slate-200 hover:border-emerald-400/60',
    ring: 'bg-emerald-50 text-emerald-800 border-emerald-200'
  },
  C: {
    badge: 'bg-purple-600 text-white',
    border: 'border-slate-200 hover:border-purple-400/60',
    ring: 'bg-purple-50 text-purple-800 border-purple-200'
  },
  D: {
    badge: 'bg-orange-600 text-white',
    border: 'border-slate-200 hover:border-orange-400/60',
    ring: 'bg-orange-50 text-orange-800 border-orange-200'
  }
};

export const ProductsCatalogueSection: React.FC<ProductsCatalogueSectionProps> = ({
  packages,
  onAddToCart,
  onBuyNow,
  onSelectProduct,
  openB2BModal,
  onNavigate
}) => {
  const [expandedPackageId, setExpandedPackageId] = useState<string | null>(null);
  const [itemFilter, setItemFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | 'Consumable' | 'Non-Consumable'>('All');

  const quotationPackageMap = useMemo(() => {
    const map = new Map<string, ATLQuotationPackage>();
    for (const q of ATL_QUOTATION_PACKAGES) {
      const letter = q.id.replace('pkg-', '').toUpperCase();
      map.set(letter, q);
    }
    return map;
  }, []);

  const toggleExpandPackage = (pkgId: string) => {
    setItemFilter('');
    setTypeFilter('All');
    setExpandedPackageId((prev) => (prev === pkgId ? null : pkgId));
  };

  if (packages.length === 0) return null;

  const masterPackage = packages.find((p) => p.packageCode === 'E') || packages[0];
  const domainPackages = packages.filter((p) => p.id !== masterPackage.id);

  const renderPackageCard = (pkgProduct: Product, isMaster: boolean) => {
    const code = pkgProduct.packageCode || 'A';
    const qPkg = quotationPackageMap.get(code);
    const styles = PACKAGE_ACCENT_STYLES[code] || PACKAGE_ACCENT_STYLES.A;
    const isExpanded = expandedPackageId === pkgProduct.id;

    const lineItems = qPkg?.lineItems || [];
    const filteredItems = lineItems.filter((item) => {
      if (typeFilter !== 'All' && item.type !== typeFilter) return false;
      if (itemFilter.trim()) {
        const q = itemFilter.toLowerCase();
        return (
          item.atlItemName.toLowerCase().includes(q) ||
          item.offeredMakeModel.toLowerCase().includes(q) ||
          String(item.sNo).includes(q)
        );
      }
      return true;
    });

    const subTotal = qPkg?.subTotal ?? pkgProduct.basePriceExclGst ?? 0;
    const gstAmount = qPkg?.gstAmount ?? pkgProduct.gstAmount ?? 0;
    const grandTotal = qPkg?.grandTotal ?? pkgProduct.price;
    const roundOff = qPkg?.roundOff ?? 0;

    return (
      <article
        key={pkgProduct.id}
        className={`bg-white rounded-2xl border shadow-sm hover:shadow-xl transition-all duration-200 overflow-hidden flex flex-col justify-between ${styles.border}`}
      >
        <div>
          <div className={`grid grid-cols-1 ${isMaster ? 'lg:grid-cols-12' : ''}`}>
            {/* Package Image */}
            <div
              onClick={() => onSelectProduct(pkgProduct)}
              className={`relative bg-slate-900 overflow-hidden cursor-pointer group ${
                isMaster ? 'lg:col-span-5 aspect-16/10 lg:aspect-auto lg:min-h-[290px]' : 'aspect-16/10'
              }`}
            >
              <img
                src={pkgProduct.image}
                alt={pkgProduct.name}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  if (!e.currentTarget.dataset.fallback) {
                    e.currentTarget.dataset.fallback = '1';
                    e.currentTarget.src = '/products/creality_k1c_3d_printer.png';
                  }
                }}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />

              <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 z-10">
                <span className={`px-2.5 py-1 rounded-lg text-[11px] font-black shadow-sm ${styles.badge}`}>
                  Complete Package · {qPkg?.code || `Package ${code}`}
                </span>
                <span className="px-2 py-1 rounded-lg bg-slate-950/80 backdrop-blur-xs text-white text-[10px] font-bold border border-white/15">
                  {qPkg?.lineItemsCount || pkgProduct.packageLineItemsCount || lineItems.length} Included Items
                </span>
              </div>

              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-slate-200 font-mono z-10">
                <span>Ref: {pkgProduct.quotationNo || qPkg?.quotationNo}</span>
                <span className="bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 px-2 py-0.5 rounded font-sans font-semibold">
                  AIM 2026 Compliant
                </span>
              </div>
            </div>

            {/* Package Details & Pricing */}
            <div className={`${isMaster ? 'lg:col-span-7' : ''} p-4 sm:p-6 flex flex-col justify-between space-y-4`}>
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-md border ${styles.ring}`}>
                    <PackageCheck className="w-3.5 h-3.5" />
                    <span>Turnkey Institutional Package (All-Inclusive Bundle)</span>
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">SKU: {pkgProduct.sku}</span>
                </div>

                <h3
                  onClick={() => onSelectProduct(pkgProduct)}
                  className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug hover:text-amber-700 cursor-pointer transition-colors"
                >
                  {pkgProduct.name}
                </h3>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {qPkg?.scope || pkgProduct.shortDesc}
                </p>

                {/* Key Highlights */}
                {qPkg?.highlights && (
                  <ul className="space-y-1.5 pt-1">
                    {qPkg.highlights.slice(0, isMaster ? 4 : 3).map((hl, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Exact Package Price Block — Strictly Complete Package Pricing Only */}
              <div className="pt-3 border-t border-slate-100 space-y-3">
                <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Complete Package Total (Incl. 18% GST)
                    </div>
                    <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-0.5">
                      {formatInr(grandTotal)}
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-600 space-y-0.5 sm:text-right font-mono">
                    <div>
                      Package Sub-total (Excl. GST):{' '}
                      <strong className="text-slate-900">{formatInr(subTotal, { forceDecimals: true })}</strong>
                    </div>
                    <div>
                      Statutory 18% GST:{' '}
                      <strong className="text-slate-900">{formatInr(gstAmount, { forceDecimals: true })}</strong>
                      {Math.abs(roundOff) > 0.001 && (
                        <span className="text-slate-400">
                          {' '}
                          (Round-off {roundOff >= 0 ? '+' : ''}
                          {roundOff.toFixed(2)})
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => toggleExpandPackage(pkgProduct.id)}
                    className="col-span-2 sm:col-span-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
                  >
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    <span>{isExpanded ? 'Hide Items' : `Items (${lineItems.length})`}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectProduct(pkgProduct)}
                    className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-slate-500" />
                    <span>Specs</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onAddToCart(pkgProduct, 1)}
                    disabled={pkgProduct.stock <= 0}
                    className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    <span>Add Package</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onBuyNow(pkgProduct, 1)}
                    disabled={pkgProduct.stock <= 0}
                    className="col-span-2 sm:col-span-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:bg-slate-200 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>Buy / Request PO</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Organized Expandable Included Items List (NO individual item pricing inside package cards) */}
        {isExpanded && (
          <div className="border-t border-slate-200 bg-slate-50/90 p-4 sm:p-5 space-y-3 animate-in fade-in duration-150">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <h4 className="text-xs sm:text-sm font-extrabold text-slate-900">
                  Included Contents — {qPkg?.code} ({filteredItems.length} of {lineItems.length} items)
                </h4>
                <p className="text-[11px] text-slate-500">
                  All listed items and quantities are bundled together under this complete package quotation ({formatInr(grandTotal)} incl. GST).
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={itemFilter}
                    onChange={(e) => setItemFilter(e.target.value)}
                    placeholder="Filter package items..."
                    className="pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-amber-500 w-44 sm:w-52"
                  />
                </div>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value as any)}
                  className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg font-medium text-slate-700 focus:outline-none focus:border-amber-500"
                >
                  <option value="All">All Types</option>
                  <option value="Non-Consumable">Non-Consumable</option>
                  <option value="Consumable">Consumable</option>
                </select>
              </div>
            </div>

            <div className="max-h-80 overflow-y-auto rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
              <div className="grid grid-cols-12 gap-2 px-3 py-2 bg-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-600 sticky top-0">
                <div className="col-span-2 sm:col-span-1">S.No</div>
                <div className="col-span-6 sm:col-span-4">ATL Requirement</div>
                <div className="col-span-12 sm:col-span-5 hidden sm:block">Offered Make / Model</div>
                <div className="col-span-2 sm:col-span-1 text-center">Qty</div>
                <div className="col-span-2 sm:col-span-1 text-right">Type</div>
              </div>
              {filteredItems.map((item) => (
                <div
                  key={`${item.packageCode}-${item.sNo}`}
                  className="grid grid-cols-12 gap-2 px-3 py-2 text-xs items-center hover:bg-amber-50/40"
                >
                  <div className="col-span-2 sm:col-span-1 font-mono text-[11px] text-slate-500">
                    #{item.sNo}
                  </div>
                  <div className="col-span-6 sm:col-span-4 font-semibold text-slate-800 leading-snug">
                    <div>{item.atlItemName}</div>
                    <div className="sm:hidden text-[11px] font-normal text-slate-500 mt-0.5">
                      {item.offeredMakeModel}
                    </div>
                  </div>
                  <div className="hidden sm:block sm:col-span-5 text-slate-600 leading-snug">
                    {item.offeredMakeModel}
                  </div>
                  <div className="col-span-2 sm:col-span-1 text-center font-bold text-slate-900">
                    {item.qty}
                  </div>
                  <div className="col-span-2 sm:col-span-1 text-right">
                    <span
                      className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                        item.type === 'Non-Consumable'
                          ? 'bg-blue-50 text-blue-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {item.type === 'Non-Consumable' ? 'Asset' : 'Cons.'}
                    </span>
                  </div>
                </div>
              ))}
              {filteredItems.length === 0 && (
                <div className="p-6 text-center text-xs text-slate-500">
                  No included items match "{itemFilter}".
                </div>
              )}
            </div>
          </div>
        )}
      </article>
    );
  };

  return (
    <section id="products-catalogue" className="pt-4 space-y-6 scroll-mt-24">
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 text-amber-400 text-[11px] font-bold tracking-wide">
            <Boxes className="w-3.5 h-3.5" />
            <span>PRODUCTS CATALOGUE · COMPLETE TURNKEY PACKAGES (PACKAGES A–E)</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Official Complete Lab Equipment Packages
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Each package below is an independent turnkey institutional bundle standardized under NITI Aayog&apos;s{' '}
            <strong className="text-slate-900">AIM ATL Equipment Guidelines (2026)</strong>. Package totals reflect exact quotation pricing inclusive of 18% GST and include full bill-of-materials inspection.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {onNavigate && (
            <button
              type="button"
              onClick={() => {
                onNavigate('quotations');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-amber-600" />
              <span>Full 169-Item Quotation Dossier</span>
            </button>
          )}
          <button
            type="button"
            onClick={openB2BModal}
            className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Request Institutional PO</span>
          </button>
        </div>
      </div>

      {/* Master Package E (Full Turnkey Lab) */}
      {renderPackageCard(masterPackage, true)}

      {/* Domain Packages A, B, C, D */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {domainPackages.map((pkg) => renderPackageCard(pkg, false))}
      </div>

      {/* Transition Banner to Individual Shop */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-slate-100 border border-slate-200 text-xs text-slate-700">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            Looking to purchase <strong>individual boards, sensors, motors, or standalone lab kits</strong> instead of complete packages?
          </span>
        </div>
        <a
          href="#individual-shop"
          className="font-bold text-amber-700 hover:text-amber-800 underline underline-offset-4 shrink-0"
        >
          Jump to Individual Products Shop ↓
        </a>
      </div>
    </section>
  );
};
