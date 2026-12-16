import React, { useEffect, useState } from 'react';
import { ArrowDown, Atom, Cpu, Layers } from 'lucide-react';
import { BlogImage } from './BlogImage';

interface BlogHeroProps {
  onExplore: () => void;
}

export const BlogHero: React.FC<BlogHeroProps> = ({ onExplore }) => {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [canAnimate3D, setCanAnimate3D] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setCanAnimate3D(finePointer.matches && !reducedMotion.matches);
    sync();
    finePointer.addEventListener?.('change', sync);
    reducedMotion.addEventListener?.('change', sync);
    return () => {
      finePointer.removeEventListener?.('change', sync);
      reducedMotion.removeEventListener?.('change', sync);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canAnimate3D) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      x: nx * 18,
      y: ny * 18
    });
  };

  return (
    <section
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      className="relative overflow-hidden rounded-[24px] sm:rounded-[32px] bg-[#080F20] border border-[#1E2E52] text-[#F8FAFC] px-6 py-12 sm:px-12 sm:py-16 lg:px-14 lg:py-20 shadow-2xl"
    >
      {/* Ambient radial lighting layers */}
      <div
        aria-hidden="true"
        className="absolute -top-28 -right-20 w-[420px] h-[420px] rounded-full bg-[#00D4FF]/15 blur-[110px] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-32 -left-24 w-[420px] h-[420px] rounded-full bg-[#A855F7]/15 blur-[120px] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[260px] rounded-full bg-[#397BFF]/10 blur-[120px] pointer-events-none"
      />

      {/* Subtle architectural engineering grid backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.14] pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(0, 212, 255, 0.35) 1px, transparent 0)',
          backgroundSize: '28px 28px'
        }}
      />

      {/* Floating 3D-inspired geometric circuit wireframe with subtle pointer parallax */}
      <div
        aria-hidden="true"
        style={
          canAnimate3D
            ? {
                transform: `perspective(1200px) translate3d(${tilt.x * 0.6}px, ${tilt.y * 0.6}px, 0) rotateX(${tilt.y * -0.25}deg) rotateY(${tilt.x * 0.25}deg)`
              }
            : undefined
        }
        className="hidden lg:flex items-center justify-center absolute top-8 right-12 w-44 h-44 rounded-3xl border border-[#00D4FF]/20 bg-[#101B32]/40 backdrop-blur-xs pointer-events-none transition-transform duration-200 ease-out balki-blog-float-slow"
      >
        <Cpu className="w-16 h-16 text-[#00D4FF]/25" />
      </div>

      <div
        aria-hidden="true"
        style={
          canAnimate3D
            ? {
                transform: `translate3d(${tilt.x * -0.45}px, ${tilt.y * -0.45}px, 0)`
              }
            : undefined
        }
        className="hidden lg:flex items-center justify-center absolute bottom-8 right-[26%] w-28 h-28 rounded-full border border-[#397BFF]/25 pointer-events-none transition-transform duration-200 ease-out"
      >
        <Atom className="w-12 h-12 text-[#A855F7]/30 balki-blog-orbit" />
      </div>

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left editorial column */}
        <div className="lg:col-span-7 space-y-6">
          <div className="text-xs font-bold tracking-[0.16em] uppercase text-[#00D4FF]">
            BALKI TECHNOLOGIES KNOWLEDGE HUB
          </div>

          <h1
            style={{ fontSize: 'clamp(2.35rem, 5vw, 4.25rem)', textWrap: 'balance' }}
            className="font-black tracking-tight text-[#F8FAFC] leading-[1.06]"
          >
            Ideas.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00D4FF] via-[#397BFF] to-[#A855F7]">
              Innovation. Impact.
            </span>
          </h1>

          <p className="text-[#CBD5E1] text-base sm:text-lg leading-relaxed max-w-2xl">
            Exploring robotics engineering, Atal Tinkering Lab (ATL) curriculum, edge AI prototyping, clean energy micro-grids, and hands-on STEM research shaping tomorrow's builders across India.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onExplore}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#00D4FF] to-[#397BFF] text-[#080F20] font-extrabold text-sm hover:brightness-110 active:scale-[0.98] transition-all duration-200 shadow-lg shadow-[#00D4FF]/20 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00D4FF] whitespace-nowrap shrink-0"
            >
              <span>Explore Insights</span>
              <ArrowDown className="w-4 h-4" />
            </button>

            <div className="text-xs sm:text-sm text-[#A8B6CC] font-medium flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#00D4FF] shrink-0" />
              <span>Articles · Lab Guides · Case Studies · Social Hub</span>
            </div>
          </div>
        </div>

        {/* Right layered 3D visual showcase stack (desktop) */}
        <div
          style={
            canAnimate3D
              ? {
                  transform: `perspective(1200px) rotateX(${tilt.y * -0.18}deg) rotateY(${tilt.x * 0.18}deg)`
                }
              : undefined
          }
          className="lg:col-span-5 relative hidden sm:block transition-transform duration-200 ease-out"
        >
          <div className="relative rounded-3xl overflow-hidden border border-[#1E2E52] bg-[#101B32] shadow-2xl balki-blog-gradient-border">
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#050A17]">
              <BlogImage
                src="/products/robotic_arm_mobile_control.jpg"
                alt="Balki Technologies 4-DOF Articulated Robotic Arm Prototyping Kit"
                className="w-full h-full object-cover"
                fallbackLabel="Balki Robotics Lab Prototype"
              />
            </div>
            <div className="p-5 bg-[#101B32] border-t border-[#1E2E52] flex items-center justify-between gap-4">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#00D4FF]">
                  Hardware Engineering Series
                </div>
                <div className="text-sm font-bold text-[#F8FAFC] mt-0.5 line-clamp-1">
                  Mechatronics, Embedded AI & ATL Curriculum
                </div>
              </div>
              <div className="w-24 h-11 rounded-xl overflow-hidden border border-[#1E2E52] shrink-0 bg-white px-2 py-1 flex items-center justify-center">
                <BlogImage
                  src="/assets/aistudio/WhatsApp_Image_2026-12-11_at_1.14.05_PM_4a08a210.jpeg"
                  alt="Balki Technologies"
                  className="w-full h-full object-contain"
                  fallbackLabel="Balki"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
