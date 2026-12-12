import React from 'react';
import { MessageCircle, Phone } from 'lucide-react';
import { STUDIO_INFO } from '../data/studio';
import {
  buildStudioWhatsAppUrl,
  type StudioWhatsAppConfig,
} from '../lib/studioSettings';

interface MobileStickyBarProps {
  whatsappConfig: StudioWhatsAppConfig;
}

export const MobileStickyBar: React.FC<MobileStickyBarProps> = ({ whatsappConfig }) => {
  const whatsappHref = buildStudioWhatsAppUrl(
    whatsappConfig,
    'Vanakkam Phoenix Bridal Studio Trichy! I would like to enquire about bridal makeup dates.'
  );

  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-[#3B0D24]/95 backdrop-blur-md border-t border-[#D4AF37]/35 px-3 flex items-center gap-2.5 shadow-[0_-6px_24px_rgba(43,8,26,0.28)]">
      <a
        href={STUDIO_INFO.phoneHref}
        className="flex-1 h-10 rounded-full bg-[#FFFDF9] text-[#3B0D24] text-xs font-semibold flex items-center justify-center gap-2 whitespace-nowrap active:scale-[0.99] transition-transform"
      >
        <Phone className="w-3.5 h-3.5 text-[#9A7B4F]" />
        <span>Call {STUDIO_INFO.phoneDisplay}</span>
      </a>
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        className="flex-1 h-10 rounded-full bg-[#D4AF37] text-[#2B081A] text-xs font-semibold flex items-center justify-center gap-2 whitespace-nowrap active:scale-[0.99] transition-transform"
      >
        <MessageCircle className="w-3.5 h-3.5" />
        <span>WhatsApp Studio</span>
      </a>
    </div>
  );
};
