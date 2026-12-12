import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, MapPin, MessageCircle, ShieldCheck, Star } from 'lucide-react';
import { STUDIO_IMAGES, STUDIO_INFO } from '../data/studio';
import {
  buildStudioWhatsAppUrl,
  type StudioWhatsAppConfig,
} from '../lib/studioSettings';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  onCheckAvailability: () => void;
  whatsappConfig: StudioWhatsAppConfig;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onCheckAvailability,
  whatsappConfig,
}) => {
  const whatsappHref = buildStudioWhatsAppUrl(whatsappConfig);

  return (
    <section
      id="hero"
      className="relative overflow-hidden pt-28 md:pt-32 pb-16 md:pb-24 scroll-mt-28"
    >
      {/* Layered Transparent Luxury Silk & Floral Background */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <ResilientImage
          src={STUDIO_IMAGES.silkBackdrop}
          alt="Soft focus champagne silk organza and fresh South Indian jasmine flowers"
          className="w-full h-full object-cover opacity-45 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#FBF7F2]/92 via-[#FBF7F2]/75 to-[#FBF7F2]/95" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-5 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Editorial Column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-6"
          >
            {/* Gold Trust Indicator */}
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#FFFDF9]/90 border border-[#D4AF37]/50 shadow-[0_2px_12px_rgba(212,175,55,0.14)]">
              <Star className="w-3.5 h-3.5 text-[#C59B27] fill-[#D4AF37] shrink-0" />
              <span className="text-xs sm:text-[13px] font-semibold tracking-wide text-[#3B0D24] whitespace-nowrap">
                {STUDIO_INFO.ratingLabel}
              </span>
            </div>

            {/* Editorial Headline */}
            <h1 className="font-serif text-[clamp(2.45rem,4.6vw,4.1rem)] font-semibold leading-[1.06] tracking-[-0.01em] text-[#3B0D24] [text-wrap:balance]">
              Timeless Bridal Artistry,{' '}
              <span className="italic font-medium text-[#7A3555]">Exclusively for Women</span> in
              Trichy
            </h1>

            {/* Location & Craft Subtitle */}
            <p className="text-base md:text-[17px] text-[#4C2F3D] leading-relaxed max-w-xl">
              Private, serene HD &amp; Silicon Airbrush bridal makeovers crafted for South Indian
              Muhurtham, Reception, and Engagement celebrations at our women-only studio in{' '}
              <strong className="font-semibold text-[#3B0D24]">
                Pappakurichi Kattur, Tiruchirappalli
              </strong>
              .
            </p>

            {/* Primary CTA & WhatsApp Action */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={onCheckAvailability}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#3B0D24] text-[#FBF7F2] text-sm font-semibold tracking-wide hover:bg-[#521433] transition-all duration-200 shadow-[0_10px_24px_rgba(59,13,36,0.26)] cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
              >
                <span>Check Wedding Date Availability</span>
                <ArrowRight className="w-4 h-4 text-[#E6C97F]" />
              </button>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full bg-[#FFFDF9]/95 border border-[#C8A97E]/70 text-[#3B0D24] text-sm font-semibold hover:bg-[#FAF0E4] transition-colors duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
              >
                <MessageCircle className="w-4 h-4 text-[#1E7E4A]" />
                <span>WhatsApp {whatsappConfig.whatsappDisplay}</span>
              </a>
            </div>

            {/* Quiet Craft & Location Proof Bar */}
            <div className="pt-5 border-t border-[#C8A97E]/30 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-[#5B3D4B]">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#B68D40] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#3B0D24]">Pappakurichi Kattur</p>
                  <p className="mt-0.5">2nd Floor, S M R Complex</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[#B68D40] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#3B0D24]">100% Women Exclusive</p>
                  <p className="mt-0.5">Private bridal dressing suite</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Star className="w-4 h-4 text-[#B68D40] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#3B0D24]">Muhurtham Specialists</p>
                  <p className="mt-0.5">In-Studio &amp; Outstation Venues</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Arch-Framed Portrait with Animated Gold Shimmer Border */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex justify-center lg:justify-end"
          >
            <div className="relative w-full max-w-[400px]">
              {/* Subtle Decorative Arch Halo */}
              <div
                aria-hidden="true"
                className="absolute -inset-3 rounded-t-[200px] rounded-b-[32px] border border-[#D4AF37]/30 pointer-events-none"
              />

              {/* Animated Gold Shimmer Frame (p-[2px]) */}
              <div className="gold-shimmer-frame p-[2px] rounded-t-[190px] rounded-b-[26px]">
                <div className="relative overflow-hidden rounded-t-[188px] rounded-b-[24px] bg-[#2B081A] aspect-[3/4]">
                  <ResilientImage
                    src={STUDIO_IMAGES.heroBride}
                    alt="Radiant South Indian Tamil bride in royal plum and antique gold Kanjeevaram silk saree with temple jewelry and fresh jasmine"
                    fallbackTitle="Royal Muhurtham Lookbook"
                    className="w-full h-full object-cover object-top transition-transform duration-700 hover:scale-[1.03]"
                  />
                  {/* Measured Bottom Scrim */}
                  <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#240716]/85 via-[#240716]/35 to-transparent pointer-events-none" />

                  {/* Floating Dark-Glass Badge */}
                  <div className="absolute bottom-4 inset-x-4">
                    <div className="backdrop-blur-md bg-[#2A0819]/85 border border-[#D4AF37]/45 rounded-2xl px-4 py-3 text-center shadow-lg">
                      <p className="text-xs font-semibold tracking-wide text-[#FFF5D6]">
                        Women Exclusive · HD &amp; Airbrush Specialists
                      </p>
                      <p className="text-[11px] text-[#E6D1B8] mt-0.5">
                        Kanjeevaram Pre-Pleating · Authentic Floral Jada
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
