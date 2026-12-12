import React from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { LOOKBOOK_ITEMS, type LookbookItem } from '../data/studio';
import { ResilientImage } from './ResilientImage';

interface LookbookSectionProps {
  onSelectLook: (item: LookbookItem) => void;
}

export const LookbookSection: React.FC<LookbookSectionProps> = ({ onSelectLook }) => {
  return (
    <section id="lookbook" className="py-16 md:py-24 bg-[#FBF7F2] scroll-mt-28">
      <div className="max-w-6xl mx-auto px-5 md:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#9A7B4F] mb-2">
              Bridal Editorial Lookbook
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#3B0D24] leading-tight [text-wrap:balance]">
              Signature Finishes &amp; Heritage Styling
            </h2>
          </div>
          <p className="text-sm text-[#5C3D4B] max-w-sm">
            Real-skin luminosity designed to glow from early morning Muhurtham lamps through
            evening reception photography.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {LOOKBOOK_ITEMS.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="gold-shimmer-frame p-[2px] rounded-2xl"
            >
              <div className="group relative h-full overflow-hidden rounded-[14px] bg-[#2B081A] flex flex-col">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <ResilientImage
                    src={item.image}
                    alt={item.alt}
                    fallbackTitle={item.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#240716]/90 via-[#240716]/25 to-transparent pointer-events-none" />
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between bg-[#2B081A] text-[#FBF7F2]">
                  <div>
                    <p className="text-[11px] tracking-wide text-[#E6C97F] font-medium">
                      {item.finish}
                    </p>
                    <h3 className="font-serif text-xl font-semibold text-[#FFFDF9] mt-1 leading-snug">
                      {item.title}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectLook(item)}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFF5D6] hover:text-[#D4AF37] transition-colors cursor-pointer self-start"
                  >
                    <span>Book this aesthetic</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
