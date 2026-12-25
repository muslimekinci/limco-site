import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { HeroSlide } from '../../types/cms';
import { SafeImage } from '../common/SafeImage';

interface HeroSliderProps {
  onNavigate: (sectionId: string) => void;
}

const SLIDE_DURATION_MS = 6500;

export function HeroSlider({ onNavigate }: HeroSliderProps) {
  const { state } = useCms();
  const activeSlides: HeroSlide[] = state.slides
    .filter((s) => s.active)
    .sort((a, b) => a.order - b.order);

  const slides = activeSlides.length > 0 ? activeSlides : state.slides;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const safeIndex = currentIndex >= slides.length ? 0 : currentIndex;
  const current = slides[safeIndex];

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  const goPrev = () => setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setCurrentIndex((prev) => (prev + 1) % slides.length);

  const mapTarget = (target: HeroSlide['ctaTarget']) => {
    if (target === 'services') return 'hizmetler';
    if (target === 'calculator') return 'hesaplayici';
    if (target === 'blog') return 'blog';
    return 'iletisim';
  };

  if (!current) return null;

  return (
    <section id="giris" aria-label="Öne Çıkan Hizmetler" className="relative bg-[#062411] pt-16">
      {/* Main Full-Bleed Architectural Hero Viewport */}
      <div className="relative min-h-[580px] lg:min-h-[680px] flex items-end overflow-hidden">
        {slides.map((slide, idx) => {
          const isCurrent = idx === safeIndex;
          return (
            <div
              key={slide.id}
              aria-hidden={!isCurrent}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                isCurrent ? 'opacity-100 z-0' : 'opacity-0 pointer-events-none -z-10'
              }`}
            >
              <SafeImage
                src={slide.imageUrl}
                alt={slide.imageAlt}
                className={`w-full h-full object-cover transition-transform duration-[6500ms] ease-linear ${
                  isCurrent && !paused ? 'scale-105' : 'scale-100'
                }`}
                fallbackTitle={slide.title}
              />
              {/* Measured Contrast Scrim for WCAG AA/AAA text legibility */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-[#041A0D]/92 via-[#041A0D]/68 to-[#041A0D]/28"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#041A0D]/85 via-transparent to-[#041A0D]/30"
              />
            </div>
          );
        })}

        {/* Foreground Content Container */}
        <div className="relative z-10 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-12 lg:pb-16">
          <div className="max-w-3xl">
            {/* Quiet Unboxed Editorial Kicker (Zero-Pill Discipline) */}
            <p className="text-xs sm:text-sm font-medium tracking-wide text-[#D8B978] mb-4">
              {current.kicker}
            </p>

            {/* Primary Page H1 */}
            <h1 className="font-display text-white font-bold tracking-tight leading-[1.1] text-[clamp(2.125rem,4.4vw,3.75rem)] mb-5">
              {current.title}
            </h1>

            <p className="text-base sm:text-lg text-white/85 leading-relaxed max-w-2xl mb-8">
              {current.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => onNavigate(mapTarget(current.ctaTarget))}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#084C22] hover:bg-[#0E622E] text-white text-sm font-semibold transition-colors duration-150 cursor-pointer border border-white/15 whitespace-nowrap shrink-0"
              >
                <span>{current.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <span className="text-xs sm:text-sm text-white/70 font-medium">
                {current.standardRef}
              </span>
            </div>
          </div>

          {/* Editorial Slider Navigation Bar */}
          <div className="mt-12 lg:mt-16 pt-6 border-t border-white/15 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            {/* Chapter Selector Tabs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-6 flex-1">
              {slides.map((slide, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className="group text-left cursor-pointer focus-visible:ring-2 focus-visible:ring-[#D8B978] rounded-sm"
                  >
                    <div className="h-[2px] w-full bg-white/20 mb-2.5 overflow-hidden">
                      <div
                        className={`h-full bg-[#D8B978] origin-left transition-transform duration-300 ${
                          isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-40'
                        }`}
                      />
                    </div>
                    <div className="flex items-baseline gap-2.5">
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          isActive ? 'text-[#D8B978]' : 'text-white/50'
                        }`}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span
                        className={`text-xs sm:text-sm font-medium truncate transition-colors ${
                          isActive ? 'text-white' : 'text-white/60 group-hover:text-white/90'
                        }`}
                      >
                        {slide.title}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Playback & Arrow Controls */}
            <div className="flex items-center gap-2 shrink-0 self-end lg:self-auto">
              <span className="font-mono text-xs text-white/70 tabular-nums mr-2">
                {String(safeIndex + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? 'Slayt geçişini başlat' : 'Slayt geçişini duraklat'}
                className="w-10 h-10 rounded-lg border border-white/20 text-white/85 hover:bg-white/10 inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Önceki slayt"
                className="w-10 h-10 rounded-lg border border-white/20 text-white/85 hover:bg-white/10 inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Sonraki slayt"
                className="w-10 h-10 rounded-lg border border-white/20 text-white/85 hover:bg-white/10 inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width Proof & Authority Strip below Hero */}
      <div className="bg-white border-b border-[#111C15]/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#111C15]/10">
            <div className="py-6 pr-4">
              <p className="font-display text-2xl sm:text-3xl font-bold text-[#084C22] tabular-nums">
                {state.settings.founderExperienceYears} Yıl
              </p>
              <p className="mt-1 text-xs sm:text-sm text-[#4A5A50]">
                Çevre mühendisliği saha ve akademik birikimi
              </p>
            </div>
            <div className="py-6 pl-4 lg:px-6">
              <p className="font-display text-2xl sm:text-3xl font-bold text-[#111C15] tabular-nums">
                ISO 14064 &amp; 14046
              </p>
              <p className="mt-1 text-xs sm:text-sm text-[#4A5A50]">
                Doğrulamaya hazır karbon ve su envanteri
              </p>
            </div>
            <div className="py-6 pr-4 lg:px-6">
              <p className="font-display text-2xl sm:text-3xl font-bold text-[#111C15] tabular-nums">
                SKDM / CBAM
              </p>
              <p className="mt-1 text-xs sm:text-sm text-[#4A5A50]">
                AB sınırda karbon tüzüğüne tam uyumlu beyan
              </p>
            </div>
            <div className="py-6 pl-4 lg:pl-6">
              <p className="font-display text-2xl sm:text-3xl font-bold text-[#111C15]">
                {state.settings.city}, {state.settings.country}
              </p>
              <p className="mt-1 text-xs sm:text-sm text-[#4A5A50]">
                Türkiye geneli saha mühendisliği ve danışmanlık
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
