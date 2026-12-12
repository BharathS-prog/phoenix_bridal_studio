import React from 'react';
import { STUDIO_INFO } from '../data/studio';
import {
  buildStudioWhatsAppUrl,
  type StudioWhatsAppConfig,
} from '../lib/studioSettings';

interface StudioFooterProps {
  onNavigate: (path: string, sectionId?: string) => void;
  whatsappConfig: StudioWhatsAppConfig;
}

export const StudioFooter: React.FC<StudioFooterProps> = ({
  onNavigate,
  whatsappConfig,
}) => {
  return (
    <footer className="bg-[#2B081A] text-[#E8D5B7] border-t border-[#D4AF37]/25 pb-20 md:pb-12 pt-12">
      <div className="max-w-6xl mx-auto px-5 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-[#D4AF37]/20">
          <div className="md:col-span-6 space-y-2.5">
            <p className="font-serif text-2xl font-semibold tracking-[0.08em] text-[#FFFDF9]">
              {STUDIO_INFO.brandName}
            </p>
            <p className="text-[11px] tracking-[0.18em] uppercase text-[#D4AF37]">
              {STUDIO_INFO.brandSubline}
            </p>
            <p className="text-xs text-[#DFCBB8]/85 max-w-md leading-relaxed pt-1">
              {STUDIO_INFO.fullAddress}
            </p>
          </div>

          <div className="md:col-span-3 space-y-2 text-xs">
            <p className="font-semibold text-[#FFF5D6] uppercase tracking-[0.14em]">
              Studio Hours &amp; Desk
            </p>
            <p className="tabular-nums">{STUDIO_INFO.hoursWeekday}</p>
            <p className="tabular-nums">{STUDIO_INFO.hoursSunday}</p>
            <p className="pt-1">
              <a
                href={STUDIO_INFO.phoneHref}
                className="text-[#FFF5D6] hover:text-white underline underline-offset-4 tabular-nums"
              >
                {STUDIO_INFO.phoneDisplay}
              </a>
            </p>
            <p>
              <a
                href={buildStudioWhatsAppUrl(whatsappConfig)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#E6C97F] hover:text-white underline underline-offset-4 tabular-nums"
              >
                WhatsApp {whatsappConfig.whatsappDisplay}
              </a>
            </p>
          </div>

          <div className="md:col-span-3 space-y-2 text-xs">
            <p className="font-semibold text-[#FFF5D6] uppercase tracking-[0.14em]">
              Quick Links
            </p>
            <div className="flex flex-col items-start gap-1.5">
              <button
                type="button"
                onClick={() => onNavigate('/', 'packages')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Bridal Packages
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/', 'lookbook')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Bridal Lookbook
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/', 'booking')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Check Wedding Date
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/admin')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Studio Admin Desk
              </button>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-[#C8B29D]">
          <p>© {new Date().getFullYear()} Phoenix Bridal Studio Trichy. Women Exclusive Salon.</p>
          <p>
            Location map powered by Google Maps Platform (subject to{' '}
            <a
              href="https://maps.google.com/help/terms_maps/?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-[#FFF5D6]"
            >
              Google Maps Terms
            </a>
            ).
          </p>
        </div>
      </div>
    </footer>
  );
};
