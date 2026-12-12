import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AdvancedMarker,
  APILoadingStatus,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin } from 'lucide-react';
import { STUDIO_INFO } from '../data/studio';

const GOOGLE_MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();
const DIRECTIONS_FALLBACK_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `${STUDIO_INFO.brandName}, ${STUDIO_INFO.fullAddress}`
)}`;

interface ResolvedStudioPlace {
  location: { lat: number; lng: number };
  displayName: string;
  formattedAddress: string;
  googleMapsURI: string;
}

const StudioMapInner: React.FC = () => {
  const apiStatus = useApiLoadingStatus();
  const placesLib = useMapsLibrary('places');
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);
  const [studioPlace, setStudioPlace] = useState<ResolvedStudioPlace | null>(null);
  const [lookupState, setLookupState] = useState<'loading' | 'ready' | 'error'>('loading');
  const lastFetchedQueryRef = useRef<string | null>(null);

  const searchQuery = STUDIO_INFO.mapQuery;

  useEffect(() => {
    if (!placesLib) return;
    if (lastFetchedQueryRef.current === searchQuery) return;
    lastFetchedQueryRef.current = searchQuery;

    let cancelled = false;

    async function resolveStudioLocation() {
      try {
        // Modern Places API (New) via JS SDK wrapper (zero legacy PlacesService, zero hardcoded coordinates)
        // Ref: https://developers.google.com/maps/documentation/javascript/place-search?utm_campaign=gmp_mcp_codeassist_v1_aistudio
        const response = await placesLib!.Place.searchByText({
          textQuery: searchQuery,
          fields: ['location', 'displayName', 'formattedAddress', 'googleMapsURI'],
          region: 'IN',
          language: 'en',
          maxResultCount: 1,
        });

        if (cancelled) return;
        const place = response?.places?.[0];
        const loc = place?.location;

        if (place && loc) {
          setStudioPlace({
            location: { lat: loc.lat(), lng: loc.lng() },
            displayName: STUDIO_INFO.brandName,
            formattedAddress: place.formattedAddress || STUDIO_INFO.fullAddress,
            googleMapsURI: place.googleMapsURI || DIRECTIONS_FALLBACK_URL,
          });
          setLookupState('ready');
        } else {
          setLookupState('error');
        }
      } catch (err: unknown) {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : String(err);
        if (
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.includes('OVER_QUERY_LIMIT') ||
          msg.includes('Quota') ||
          msg.includes('429')
        ) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setLookupState('error');
      }
    }

    void resolveStudioLocation();

    return () => {
      cancelled = true;
    };
  }, [placesLib, searchQuery]);

  const handleMarkerClick = useCallback(() => {
    setInfoOpen((prev) => !prev);
  }, []);

  if (
    apiStatus === APILoadingStatus.FAILED ||
    apiStatus === APILoadingStatus.AUTH_FAILURE ||
    lookupState === 'error'
  ) {
    return (
      <div className="h-[260px] w-full rounded-xl border border-[#C8A97E]/30 bg-[#2A0819] flex flex-col items-center justify-center p-6 text-center">
        <MapPin className="w-7 h-7 text-[#D4AF37] mb-2.5" />
        <p className="font-serif text-lg text-[#FBF7F2]">Pappakurichi Kattur, Tiruchirappalli</p>
        <p className="text-xs text-[#E7D4C0]/80 mt-1 max-w-xs leading-relaxed">
          {STUDIO_INFO.addressLine1}, {STUDIO_INFO.addressLine2}
        </p>
        <a
          href={DIRECTIONS_FALLBACK_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#D4AF37]/60 text-xs font-medium text-[#FFF5D6] hover:bg-[#D4AF37]/15 transition-colors"
        >
          <span>Open in Google Maps</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    );
  }

  if (lookupState === 'loading' || !studioPlace) {
    return (
      <div className="h-[260px] w-full rounded-xl border border-[#C8A97E]/30 bg-[#2A0819]/90 flex flex-col items-center justify-center text-[#E8D5B7] text-xs gap-2">
        <div className="w-5 h-5 rounded-full border-2 border-[#D4AF37] border-t-transparent animate-spin" />
        <span>Loading Phoenix Bridal Studio location map...</span>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      <div className="h-[260px] w-full rounded-xl overflow-hidden border border-[#C8A97E]/40 shadow-inner">
        <GoogleMap
          mapId="DEMO_MAP_ID"
          defaultCenter={studioPlace.location}
          defaultZoom={16}
          gestureHandling="cooperative"
          mapTypeControl={false}
          streetViewControl={false}
          fullscreenControl={true}
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
        >
          <AdvancedMarker
            ref={markerRef}
            position={studioPlace.location}
            title={STUDIO_INFO.brandName}
            onClick={handleMarkerClick}
          >
            <Pin
              background="#3B0D24"
              borderColor="#D4AF37"
              glyphColor="#FFF5D6"
              scale={1.15}
            />
          </AdvancedMarker>

          {infoOpen && marker && (
            <InfoWindow
              anchor={marker}
              maxWidth={230}
              onCloseClick={() => setInfoOpen(false)}
            >
              <div className="p-1 text-[#2A1520]">
                <p className="font-serif font-semibold text-sm text-[#3B0D24]">
                  Phoenix Bridal Studio Trichy
                </p>
                <p className="text-[11px] text-[#5C3D4B] mt-0.5 leading-snug">
                  2nd Floor, S M R Complex, Pappakurichi Kattur
                </p>
                <a
                  href={studioPlace.googleMapsURI}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 mt-1.5 text-[11px] font-semibold text-[#3B0D24] underline hover:text-[#8B5A2B]"
                >
                  <span>Get Directions</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      </div>

      <div className="flex items-center justify-between text-xs text-[#E8D5B7]/85">
        <span>S M R Complex, Pappakurichi Kattur</span>
        <a
          href={studioPlace.googleMapsURI}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[#F3DFB6] hover:text-white underline underline-offset-4 transition-colors"
        >
          <span>Directions</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
};

export const StudioLocationMap: React.FC = () => {
  if (!GOOGLE_MAPS_API_KEY) {
    return (
      <div className="h-[260px] w-full rounded-xl border border-[#C8A97E]/30 bg-[#2A0819] flex flex-col items-center justify-center p-6 text-center">
        <MapPin className="w-7 h-7 text-[#D4AF37] mb-2.5" />
        <p className="font-serif text-lg text-[#FBF7F2]">Pappakurichi Kattur, Trichy</p>
        <p className="text-xs text-[#E7D4C0]/80 mt-1 max-w-xs">{STUDIO_INFO.fullAddress}</p>
        <a
          href={DIRECTIONS_FALLBACK_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#D4AF37]/60 text-xs font-medium text-[#FFF5D6] hover:bg-[#D4AF37]/15 transition-colors"
        >
          <span>Open in Google Maps</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    );
  }

  return (
    <APIProvider
      apiKey={GOOGLE_MAPS_API_KEY}
      libraries={['places', 'marker']}
      language="en"
      region="IN"
    >
      <StudioMapInner />
    </APIProvider>
  );
};
