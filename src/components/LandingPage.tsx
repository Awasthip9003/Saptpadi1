import React, { useState } from 'react';
import { ArrowRight, HeartHandshake, Lock, ShieldCheck, SlidersHorizontal, Sparkles } from 'lucide-react';
import { Copy } from '../i18n/translations';
import { Language } from '../types/matrimony';
import landingHeroImg from '../assets/images/landing_hero_ceremony_1796470033104.jpg';
import landingFamilyImg from '../assets/images/landing_family_meeting_1796470032198.jpg';
import landingCoupleOneImg from '../assets/images/landing_story_couple_one_1796470034296.jpg';
import landingCoupleTwoImg from '../assets/images/landing_story_couple_two_1796470034153.jpg';

interface LandingPageProps {
  lang: Language;
  copy: Copy;
  onChangeLang: (lang: Language) => void;
  onOpenAuth: (mode: 'user' | 'admin') => void;
}

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
}

const EditorialImage: React.FC<ImageWithFallbackProps> = ({ src, alt, className = '' }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F6EFE6] via-[#EFE5D8] to-[#E6D6C3] text-[#7A7168] p-6 ${className}`}
      >
        <HeartHandshake className="w-8 h-8 text-[#9F1239]/70 mb-2" />
        <span className="text-xs font-medium text-center max-w-[200px]">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export const LandingPage: React.FC<LandingPageProps> = ({
  lang,
  copy,
  onChangeLang,
  onOpenAuth,
}) => {
  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1E1B18]">
      {/* Strictly 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-[#E7E2DA] bg-white/95 backdrop-blur-sm">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#top"
            className="font-display text-2xl font-semibold tracking-tight text-[#1E1B18] whitespace-nowrap shrink-0"
          >
            {copy.brand}
          </a>

          {/* Zone 2: 4 Clean Text Nav Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#575049]">
            <a
              href="#features"
              className="hover:text-[#1E1B18] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {copy.landingNavFeatures}
            </a>
            <a
              href="#how-it-works"
              className="hover:text-[#1E1B18] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {copy.landingNavHowItWorks}
            </a>
            <a
              href="#stories"
              className="hover:text-[#1E1B18] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {copy.landingNavStories}
            </a>
            <a
              href="#trust"
              className="hover:text-[#1E1B18] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {copy.landingNavTrust}
            </a>
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onOpenAuth('user')}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#9F1239] hover:bg-[#881337] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copy.landingNavLogin}
            </button>
          </div>
        </div>
      </header>

      {/* Utility Strip below header (Language switcher + Admin shortcut) */}
      <div className="border-b border-[#EFECE6] bg-white">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onOpenAuth('admin')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#575049] hover:text-[#9F1239] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#9F1239]" />
            <span>{copy.landingHeroAdminLink}</span>
          </button>

          <div
            role="group"
            aria-label="Language"
            className="inline-flex items-center p-1 bg-[#F2EDE4] rounded-lg shrink-0"
          >
            <button
              type="button"
              onClick={() => onChangeLang('mr')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'mr'
                  ? 'bg-white text-[#1E1B18] shadow-xs'
                  : 'text-[#575049] hover:text-[#1E1B18]'
              }`}
            >
              मराठी
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'en'
                  ? 'bg-white text-[#1E1B18] shadow-xs'
                  : 'text-[#575049] hover:text-[#1E1B18]'
              }`}
            >
              English
            </button>
          </div>
        </div>
      </div>

      {/* Hero Split Section */}
      <section className="bg-white border-b border-[#E7E2DA]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="space-y-4">
                <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#1E1B18] leading-[1.15] text-balance">
                  {copy.landingHeroTitle}
                </h1>
                <p className="text-base sm:text-lg text-[#575049] leading-relaxed max-w-xl">
                  {copy.landingHeroSubtitle}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenAuth('user')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#9F1239] hover:bg-[#881337] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{copy.landingHeroPrimaryCta}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="#features"
                  className="px-4 py-3 text-sm font-medium text-[#1E1B18] hover:text-[#9F1239] underline-offset-4 hover:underline whitespace-nowrap shrink-0"
                >
                  {copy.landingNavFeatures}
                </a>
              </div>
            </div>

            {/* Right Dominant Editorial Hero Image */}
            <div className="lg:col-span-6">
              <div className="relative h-72 sm:h-96 lg:h-full lg:min-h-[420px] rounded-2xl overflow-hidden border border-[#E7E2DA]">
                <EditorialImage
                  src={landingHeroImg}
                  alt={copy.landingHeroCaption}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6">
                  <p className="text-sm font-medium text-white">
                    {copy.landingHeroCaption}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width 4-Column Trust Metrics Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-8 border-t border-[#E7E2DA]">
            <div className="space-y-1">
              <p className="font-display text-2xl sm:text-3xl font-semibold text-[#1E1B18] tabular-nums">
                {copy.landingStat1Value}
              </p>
              <p className="text-xs sm:text-sm text-[#575049]">{copy.landingStat1Label}</p>
            </div>
            <div className="space-y-1">
              <p className="font-display text-2xl sm:text-3xl font-semibold text-[#9F1239] tabular-nums">
                {copy.landingStat2Value}
              </p>
              <p className="text-xs sm:text-sm text-[#575049]">{copy.landingStat2Label}</p>
            </div>
            <div className="space-y-1">
              <p className="font-display text-2xl sm:text-3xl font-semibold text-[#0F766E] tabular-nums">
                {copy.landingStat3Value}
              </p>
              <p className="text-xs sm:text-sm text-[#575049]">{copy.landingStat3Label}</p>
            </div>
            <div className="space-y-1">
              <p className="font-display text-2xl sm:text-3xl font-semibold text-[#1E1B18] tabular-nums">
                {copy.landingStat4Value}
              </p>
              <p className="text-xs sm:text-sm text-[#575049]">{copy.landingStat4Label}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Capabilities Asymmetric Bento Grid */}
      <section id="features" className="py-16 sm:py-20">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1E1B18] text-balance">
              {copy.landingFeaturesTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#575049] leading-relaxed">
              {copy.landingFeaturesSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Marquee Capability Card (col-span-2) with Editorial Family Image */}
            <div className="lg:col-span-2 bg-white border border-[#E7E2DA] rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2">
              <div className="p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <SlidersHorizontal className="w-5 h-5 text-[#9F1239]" />
                  <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#1E1B18]">
                    {copy.landingCap1Title}
                  </h3>
                  <p className="text-sm text-[#575049] leading-relaxed">
                    {copy.landingCap1Desc}
                  </p>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => onOpenAuth('user')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9F1239] hover:underline cursor-pointer"
                  >
                    <span>{copy.landingHeroPrimaryCta}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="h-64 md:h-auto min-h-[260px]">
                <EditorialImage
                  src={landingFamilyImg}
                  alt={copy.landingCap1Title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Companion Capability Card */}
            <div className="bg-white border border-[#E7E2DA] rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <ShieldCheck className="w-5 h-5 text-[#0F766E]" />
                <h3 className="font-display text-xl font-semibold text-[#1E1B18]">
                  {copy.landingCap2Title}
                </h3>
                <p className="text-sm text-[#575049] leading-relaxed">
                  {copy.landingCap2Desc}
                </p>
              </div>
            </div>

            {/* Row 2 Capabilities */}
            <div id="trust" className="bg-white border border-[#E7E2DA] rounded-2xl p-6 sm:p-8 space-y-3">
              <Lock className="w-5 h-5 text-[#9F1239]" />
              <h3 className="font-display text-xl font-semibold text-[#1E1B18]">
                {copy.landingCap3Title}
              </h3>
              <p className="text-sm text-[#575049] leading-relaxed">
                {copy.landingCap3Desc}
              </p>
            </div>

            <div className="lg:col-span-2 bg-white border border-[#E7E2DA] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <Sparkles className="w-5 h-5 text-[#9F1239]" />
                <h3 className="font-display text-xl font-semibold text-[#1E1B18]">
                  {copy.landingCap4Title}
                </h3>
                <p className="text-sm text-[#575049] leading-relaxed">
                  {copy.landingCap4Desc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenAuth('admin')}
                className="px-4 py-2.5 text-xs font-semibold border border-[#DED7CC] hover:border-[#9F1239] text-[#1E1B18] hover:text-[#9F1239] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
              >
                {copy.landingHeroAdminLink}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="bg-white border-y border-[#E7E2DA] py-16">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1E1B18]">
            {copy.landingHowTitle}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-2 pt-4 border-t border-[#E7E2DA]">
              <h3 className="font-sans text-base font-semibold text-[#1E1B18]">
                {copy.landingStep1Title}
              </h3>
              <p className="text-sm text-[#575049] leading-relaxed">
                {copy.landingStep1Desc}
              </p>
            </div>
            <div className="space-y-2 pt-4 border-t border-[#E7E2DA]">
              <h3 className="font-sans text-base font-semibold text-[#1E1B18]">
                {copy.landingStep2Title}
              </h3>
              <p className="text-sm text-[#575049] leading-relaxed">
                {copy.landingStep2Desc}
              </p>
            </div>
            <div className="space-y-2 pt-4 border-t border-[#E7E2DA]">
              <h3 className="font-sans text-base font-semibold text-[#1E1B18]">
                {copy.landingStep3Title}
              </h3>
              <p className="text-sm text-[#575049] leading-relaxed">
                {copy.landingStep3Desc}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Success Stories */}
      <section id="stories" className="py-16 sm:py-20">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1E1B18]">
              {copy.landingStoriesTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#575049]">
              {copy.landingStoriesSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <article className="bg-white border border-[#E7E2DA] rounded-2xl overflow-hidden">
              <div className="aspect-[4/3] w-full overflow-hidden">
                <EditorialImage
                  src={landingCoupleOneImg}
                  alt={copy.landingStory1Names}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 sm:p-8 space-y-3">
                <div className="text-xs text-[#7A7168]">
                  <span>{copy.landingStory1Meta}</span>
                </div>
                <h3 className="font-display text-xl font-semibold text-[#1E1B18]">
                  {copy.landingStory1Names}
                </h3>
                <p className="text-sm text-[#575049] leading-relaxed">
                  “{copy.landingStory1Quote}”
                </p>
              </div>
            </article>

            <article className="bg-white border border-[#E7E2DA] rounded-2xl overflow-hidden">
              <div className="aspect-[4/3] w-full overflow-hidden">
                <EditorialImage
                  src={landingCoupleTwoImg}
                  alt={copy.landingStory2Names}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 sm:p-8 space-y-3">
                <div className="text-xs text-[#7A7168]">
                  <span>{copy.landingStory2Meta}</span>
                </div>
                <h3 className="font-display text-xl font-semibold text-[#1E1B18]">
                  {copy.landingStory2Names}
                </h3>
                <p className="text-sm text-[#575049] leading-relaxed">
                  “{copy.landingStory2Quote}”
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Conversion Banner */}
      <section className="bg-[#1E1B18] text-white py-14 sm:py-16">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white text-balance">
              {copy.landingCtaTitle}
            </h2>
            <p className="text-sm text-[#D6CFC7] leading-relaxed">
              {copy.landingCtaDesc}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpenAuth('user')}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#9F1239] hover:bg-[#BE123C] text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{copy.landingCtaButton}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#E7E2DA] bg-white">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#7A7168]">
          <p>
            <span className="font-display text-sm font-semibold text-[#1E1B18] mr-2">
              {copy.brand}
            </span>
            © 2026 · Developed by Awasthi Pradeep
          </p>
          <div className="flex items-center gap-6">
            <a href="#features" className="hover:text-[#1E1B18]">
              {copy.landingNavFeatures}
            </a>
            <a href="#stories" className="hover:text-[#1E1B18]">
              {copy.landingNavStories}
            </a>
            <button
              type="button"
              onClick={() => onOpenAuth('user')}
              className="hover:text-[#1E1B18] cursor-pointer"
            >
              {copy.landingNavLogin}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
