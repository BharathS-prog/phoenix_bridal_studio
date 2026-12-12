import React, { useCallback, useEffect, useState } from 'react';
import {
  BRIDAL_PACKAGES,
  type BridalPackage,
  type EventType,
  type LookbookItem,
  type VenueType,
} from './data/studio';
import { AdminDashboard } from './components/AdminDashboard';
import { BookingSection } from './components/BookingSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HeroSection } from './components/HeroSection';
import { LookbookSection } from './components/LookbookSection';
import { MobileStickyBar } from './components/MobileStickyBar';
import { PackagesBentoSection } from './components/PackagesBentoSection';
import { StudioFooter } from './components/StudioFooter';
import { StudioNavbar } from './components/StudioNavbar';

import {
  DEFAULT_WHATSAPP_CONFIG,
  fetchStudioWhatsAppConfig,
  type StudioWhatsAppConfig,
} from './lib/studioSettings';

function getDefaultWeddingDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  return d.toISOString().split('T')[0];
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(
    () => window.location.pathname || '/'
  );
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);
  const [whatsappConfig, setWhatsappConfig] = useState<StudioWhatsAppConfig>(
    DEFAULT_WHATSAPP_CONFIG
  );

  // Shared booking journey state synced across Packages, Lookbook, Selector & Form
  const [eventType, setEventType] = useState<EventType>('Muhurtham');
  const [venueType, setVenueType] = useState<VenueType>('In-Studio at Kattur');
  const [packageId, setPackageId] = useState<string>(BRIDAL_PACKAGES[0].id);
  const [eventDate, setEventDate] = useState<string>(getDefaultWeddingDate);

  // Load linked studio WhatsApp number from Firestore on startup
  useEffect(() => {
    let active = true;
    void fetchStudioWhatsAppConfig().then((cfg) => {
      if (active) setWhatsappConfig(cfg);
    });
    return () => {
      active = false;
    };
  }, []);

  // Top-level listener for Google Maps Platform Demo Key quota events
  useEffect(() => {
    const handleQuota = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  // Browser back/forward SPA navigation
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const scrollToSection = useCallback((sectionId?: string) => {
    if (!sectionId) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    requestAnimationFrame(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }, []);

  const handleNavigate = useCallback(
    (path: string, sectionId?: string) => {
      if (window.location.pathname !== path) {
        window.history.pushState({}, '', path);
        setCurrentPath(path);
        setTimeout(() => scrollToSection(sectionId), 60);
      } else {
        scrollToSection(sectionId);
      }
    },
    [scrollToSection]
  );

  const handleSelectPackage = useCallback(
    (pkg: BridalPackage) => {
      setPackageId(pkg.id);
      setEventType(pkg.defaultEventType);
      scrollToSection('date-selector');
    },
    [scrollToSection]
  );

  const handleSelectLook = useCallback(
    (item: LookbookItem) => {
      setPackageId(item.packageId);
      setEventType(item.eventType);
      scrollToSection('booking');
    },
    [scrollToSection]
  );

  const isAdminRoute = currentPath.startsWith('/admin');

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#FBF7F2] text-[#2A1520] flex flex-col">
        {gmpQuotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}

        <StudioNavbar currentPath={currentPath} onNavigate={handleNavigate} />

        {isAdminRoute ? (
          <AdminDashboard
            whatsappConfig={whatsappConfig}
            onWhatsAppUpdated={setWhatsappConfig}
          />
        ) : (
          <main className="flex-1">
            <HeroSection
              onCheckAvailability={() => scrollToSection('date-selector')}
              whatsappConfig={whatsappConfig}
            />
            <PackagesBentoSection
              selectedPackageId={packageId}
              onSelectPackage={handleSelectPackage}
            />
            <LookbookSection onSelectLook={handleSelectLook} />
            <BookingSection
              eventType={eventType}
              onChangeEventType={setEventType}
              venueType={venueType}
              onChangeVenueType={setVenueType}
              packageId={packageId}
              onChangePackageId={setPackageId}
              eventDate={eventDate}
              onChangeEventDate={setEventDate}
              whatsappConfig={whatsappConfig}
            />
          </main>
        )}

        <StudioFooter onNavigate={handleNavigate} whatsappConfig={whatsappConfig} />

        {!isAdminRoute && <MobileStickyBar whatsappConfig={whatsappConfig} />}
      </div>
    </ErrorBoundary>
  );
}
