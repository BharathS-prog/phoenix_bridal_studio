import React from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Check } from 'lucide-react';
import {
  BRIDAL_PACKAGES,
  STUDIO_IMAGES,
  type BridalPackage,
} from '../data/studio';
import { MandalaWatermark } from './MandalaWatermark';
import { ResilientImage } from './ResilientImage';

interface PackagesBentoSectionProps {
  selectedPackageId: string;
  onSelectPackage: (pkg: BridalPackage) => void;
}

export const PackagesBentoSection: React.FC<PackagesBentoSectionProps> = ({
  selectedPackageId,
  onSelectPackage,
}) => {
  return (
    <section
      id="packages"
      className="relative overflow-hidden py-20 md:py-28 scroll-mt-28"
    >
      {/* Layered Transparent Silk/Floral Photography beneath Champagne Gradient */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <ResilientImage
          src={STUDIO_IMAGES.silkBackdrop}
          alt="Warm champagne silk drapery background"
          className="w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#FBF7F2]/94 via-[#FBF7F2]/78 to-[#FBF7F2]/95" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-5 md:px-8">
        {/* Editorial Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#9A7B4F] mb-2">
              Curated Bridal &amp; Salon Collections
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-[2.85rem] font-semibold text-[#3B0D24] leading-[1.1] [text-wrap:balance]">
              Bespoke Packages for Every Wedding Ritual
            </h2>
          </div>
          <p className="text-sm text-[#5C3D4B] max-w-sm leading-relaxed">
            Transparent INR pricing with authentic international HD &amp; Airbrush products,
            Kanjeevaram draping, and unhurried women-only care.
          </p>
        </div>

        {/* Asymmetric 12-Column Curated Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {BRIDAL_PACKAGES.map((pkg, idx) => {
            const isSelected = selectedPackageId === pkg.id;
            const isPlum = pkg.theme === 'plum';

            const surfaceClass =
              pkg.theme === 'plum'
                ? 'bg-[#3B0D24] text-[#FBF7F2] border border-[#D4AF37]/40 shadow-[0_18px_40px_rgba(59,13,36,0.22)]'
                : pkg.theme === 'champagne'
                  ? 'bg-[#FAF0E4] text-[#2A1520] border border-[#C8A97E]/45'
                  : pkg.theme === 'rose'
                    ? 'bg-[#F8E9EC] text-[#2A1520] border border-[#D4A5B2]/45'
                    : 'bg-[#FFFDF9]/82 backdrop-blur-md text-[#2A1520] border border-[#C8A97E]/40 border-t-[3px] border-t-[#D4AF37]';

            return (
              <motion.article
                key={pkg.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.45,
                  delay: idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`${pkg.spanClass} relative overflow-hidden rounded-3xl p-7 md:p-8 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 ${surfaceClass} ${
                  isSelected ? 'ring-2 ring-[#D4AF37] ring-offset-2 ring-offset-[#FBF7F2]' : ''
                }`}
              >
                {/* Delicate 6% Opacity Lotus/Mandala Watermark */}
                <MandalaWatermark
                  tone={isPlum ? 'gold' : 'plum'}
                  className="absolute -top-6 -right-6 w-56 h-56"
                />

                <div className="relative z-10">
                  {/* Editorial Index + Duration */}
                  <div className="flex items-center justify-between gap-4 mb-5">
                    <span
                      className={`font-serif text-2xl font-semibold tabular-nums ${
                        isPlum ? 'text-[#E6C97F]' : 'text-[#9A7B4F]'
                      }`}
                    >
                      {pkg.index}.
                    </span>
                    <span
                      className={`text-xs font-medium tracking-wide ${
                        isPlum ? 'text-[#E8D5B7]' : 'text-[#6B4D5B]'
                      }`}
                    >
                      {pkg.duration} · {pkg.defaultEventType}
                    </span>
                  </div>

                  {/* Package Title & Subtitle */}
                  <h3
                    className={`font-serif text-2xl sm:text-[1.8rem] font-semibold leading-tight ${
                      isPlum ? 'text-[#FFFDF9]' : 'text-[#3B0D24]'
                    }`}
                  >
                    {pkg.name}
                  </h3>
                  <p
                    className={`text-xs sm:text-sm mt-1.5 font-medium ${
                      isPlum ? 'text-[#E6C97F]' : 'text-[#8B5E4B]'
                    }`}
                  >
                    {pkg.subtitle}
                  </p>

                  {/* Transparent INR Price Range */}
                  <div
                    className={`mt-5 pb-5 border-b ${
                      isPlum ? 'border-[#D4AF37]/25' : 'border-[#C8A97E]/30'
                    }`}
                  >
                    <p
                      className={`text-[11px] uppercase tracking-[0.16em] ${
                        isPlum ? 'text-[#DEC9B3]' : 'text-[#7C5A68]'
                      }`}
                    >
                      Starting Investment
                    </p>
                    <p
                      className={`font-serif text-2xl sm:text-3xl font-semibold tabular-nums mt-0.5 ${
                        isPlum ? 'text-[#FFF5D6]' : 'text-[#3B0D24]'
                      }`}
                    >
                      {pkg.priceRange}
                    </p>
                  </div>

                  {/* Inclusions List */}
                  <ul className="mt-5 space-y-2.5">
                    {pkg.inclusions.map((item) => (
                      <li
                        key={item}
                        className={`flex items-start gap-2.5 text-sm leading-snug ${
                          isPlum ? 'text-[#F5EAE0]' : 'text-[#442836]'
                        }`}
                      >
                        <Check
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isPlum ? 'text-[#D4AF37]' : 'text-[#9A7B4F]'
                          }`}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Select Package Action */}
                <div className="relative z-10 mt-7 pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectPackage(pkg)}
                    className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                      isPlum
                        ? 'bg-[#D4AF37] text-[#2B081A] hover:bg-[#E5C55B]'
                        : 'bg-[#3B0D24] text-[#FBF7F2] hover:bg-[#541434]'
                    }`}
                  >
                    <span>{isSelected ? 'Selected — Continue to Booking' : 'Select Package'}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
