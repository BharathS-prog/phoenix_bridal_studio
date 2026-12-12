import React, { useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Sparkles,
} from 'lucide-react';
import {
  BRIDAL_PACKAGES,
  EVENT_TYPES,
  STUDIO_INFO,
  VENUE_TYPES,
  type EventType,
  type VenueType,
} from '../data/studio';
import {
  prepareDirectWhatsAppEnquiry,
  validateEnquiryInput,
  type SubmitEnquiryResult,
} from '../lib/enquiries';
import {
  buildStudioWhatsAppUrl,
  type StudioWhatsAppConfig,
} from '../lib/studioSettings';
import { StudioLocationMap } from './StudioLocationMap';

interface BookingSectionProps {
  eventType: EventType;
  onChangeEventType: (val: EventType) => void;
  venueType: VenueType;
  onChangeVenueType: (val: VenueType) => void;
  packageId: string;
  onChangePackageId: (id: string) => void;
  eventDate: string;
  onChangeEventDate: (date: string) => void;
  whatsappConfig: StudioWhatsAppConfig;
}

export const BookingSection: React.FC<BookingSectionProps> = ({
  eventType,
  onChangeEventType,
  venueType,
  onChangeVenueType,
  packageId,
  onChangePackageId,
  eventDate,
  onChangeEventDate,
  whatsappConfig,
}) => {
  const [brideName, setBrideName] = useState('');
  const [whatsappPhone, setWhatsappPhone] = useState('');
  const [venueLocation, setVenueLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<SubmitEnquiryResult | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const selectedPkg =
    BRIDAL_PACKAGES.find((p) => p.id === packageId) || BRIDAL_PACKAGES[0];

  const minDate = new Date().toISOString().split('T')[0];

  const openLinkedWhatsAppTab = (url: string) => {
    if (!url.startsWith('https://wa.me/')) return;
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const resolvedVenueLocation =
      venueType === 'In-Studio at Kattur' && !venueLocation.trim()
        ? 'Phoenix Bridal Studio, Pappakurichi Kattur'
        : venueLocation.trim();

    const draftInput = {
      brideName: brideName.trim(),
      whatsappPhone: whatsappPhone.trim(),
      eventDate: eventDate.trim(),
      eventType,
      packageId,
      venueType,
      venueLocation: resolvedVenueLocation,
      notes: notes.trim(),
    };

    const validationError = validateEnquiryInput(draftInput);
    if (validationError) {
      setError(validationError);
      return;
    }

    // Send filled appointment details directly to the linked WhatsApp number (no Firebase write)
    const result = prepareDirectWhatsAppEnquiry(draftInput, (message) =>
      buildStudioWhatsAppUrl(whatsappConfig, message)
    );
    openLinkedWhatsAppTab(result.whatsappUrl);
    setConfirmation(result);
  };

  const handleCopyRef = async () => {
    if (!confirmation) return;
    try {
      await navigator.clipboard.writeText(confirmation.referenceId);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2000);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  const handleReset = () => {
    setConfirmation(null);
    setBrideName('');
    setWhatsappPhone('');
    setVenueLocation('');
    setNotes('');
    setError(null);
  };

  return (
    <div className="bg-[#FBF7F2] pb-24 md:pb-28">
      {/* Section 3: Interactive Wedding Date & Event Selector */}
      <section
        id="date-selector"
        className="max-w-6xl mx-auto px-5 md:px-8 pt-10 pb-12 scroll-mt-28"
      >
        <div className="rounded-3xl bg-[#FAF0E4]/90 border border-[#C8A97E]/45 p-6 sm:p-8 md:p-10 shadow-[0_12px_32px_rgba(59,13,36,0.06)]">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#9A7B4F] mb-2">
                Interactive Date &amp; Occasion Planner
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#3B0D24] leading-tight">
                Reserve Your Auspicious Date
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#5C3D4B] max-w-sm">
              Choose your occasion, venue preference, and date below—your selections sync directly
              into the studio enquiry form.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            {/* Event Type Pill Selectors */}
            <div className="lg:col-span-5">
              <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#6B4D5B] mb-2.5">
                1. Event Type
              </label>
              <div className="flex flex-wrap gap-2">
                {EVENT_TYPES.map((type) => {
                  const active = eventType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => onChangeEventType(type)}
                      className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                        active
                          ? 'bg-[#3B0D24] text-[#FFFDF9] shadow-[0_6px_16px_rgba(59,13,36,0.24)]'
                          : 'bg-[#FFFDF9] text-[#3B0D24] border border-[#C8A97E]/50 hover:bg-[#F8E9EC]'
                      }`}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Venue Pill Selectors */}
            <div className="lg:col-span-4">
              <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#6B4D5B] mb-2.5">
                2. Preferred Venue
              </label>
              <div className="flex flex-wrap gap-2">
                {VENUE_TYPES.map((venue) => {
                  const active = venueType === venue;
                  return (
                    <button
                      key={venue}
                      type="button"
                      onClick={() => onChangeVenueType(venue)}
                      className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                        active
                          ? 'bg-[#3B0D24] text-[#FFFDF9] shadow-[0_6px_16px_rgba(59,13,36,0.24)]'
                          : 'bg-[#FFFDF9] text-[#3B0D24] border border-[#C8A97E]/50 hover:bg-[#F8E9EC]'
                      }`}
                    >
                      {venue}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Wedding Date Quick Picker */}
            <div className="lg:col-span-3">
              <label
                htmlFor="selector-event-date"
                className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#6B4D5B] mb-2.5"
              >
                3. Wedding / Event Date
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-[#9A7B4F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="selector-event-date"
                  type="date"
                  min={minDate}
                  value={eventDate}
                  onChange={(e) => onChangeEventDate(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[#FFFDF9] border border-[#C8A97E]/60 text-sm font-medium text-[#3B0D24] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Split-Screen Luxury Booking Studio */}
      <section
        id="booking"
        className="max-w-6xl mx-auto px-5 md:px-8 pt-4 scroll-mt-28"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border border-[#C8A97E]/45 shadow-[0_24px_60px_rgba(59,13,36,0.12)] items-stretch">
          {/* Left Column: Deep Royal Plum Studio Concierge & Google Map */}
          <div className="lg:col-span-5 bg-[#3B0D24] text-[#FBF7F2] p-7 sm:p-9 flex flex-col justify-between gap-8">
            <div className="space-y-6">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E6C97F] mb-2">
                  Visit Our Women-Only Studio
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#FFFDF9] leading-tight">
                  Phoenix Bridal Studio, Trichy
                </h2>
              </div>

              <div className="space-y-4 text-sm text-[#F0E3D8]">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-1" />
                  <p className="leading-relaxed">
                    {STUDIO_INFO.addressLine1}
                    <br />
                    {STUDIO_INFO.addressLine2}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[#D4AF37] shrink-0" />
                  <a
                    href={STUDIO_INFO.phoneHref}
                    className="font-semibold text-[#FFF5D6] hover:text-white underline-offset-4 hover:underline tabular-nums"
                  >
                    {STUDIO_INFO.phoneDisplay}
                  </a>
                </div>

                <div className="flex items-center gap-3">
                  <MessageCircle className="w-4 h-4 text-[#D4AF37] shrink-0" />
                  <a
                    href={buildStudioWhatsAppUrl(whatsappConfig)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#FFF5D6] hover:text-white underline-offset-4 hover:underline tabular-nums"
                  >
                    WhatsApp {whatsappConfig.whatsappDisplay}
                  </a>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#D4AF37] shrink-0 mt-1" />
                  <div className="space-y-0.5 tabular-nums">
                    <p>{STUDIO_INFO.hoursWeekday}</p>
                    <p>{STUDIO_INFO.hoursSunday}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Google Maps Platform Component */}
            <StudioLocationMap />
          </div>

          {/* Right Column: Warm Ivory Bridal Enquiry Form / Confirmation Card */}
          <div className="lg:col-span-7 bg-[#FFFDF9] p-7 sm:p-9 md:p-11 flex flex-col justify-center">
            {confirmation ? (
              <div className="space-y-6">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#1E7E4A]">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Wedding Date Enquiry Received</span>
                </div>

                <div>
                  <h3 className="font-serif text-3xl sm:text-4xl font-semibold text-[#3B0D24]">
                    Appointment Registered, {confirmation.enquiry.brideName}
                  </h3>
                  <p className="text-sm text-[#5C3D4B] mt-2 leading-relaxed">
                    Your appointment details have been sent directly to WhatsApp for{' '}
                    <strong className="font-semibold text-[#3B0D24] tabular-nums">
                      {whatsappConfig.whatsappDisplay}
                    </strong>
                    . Tap below if you want to open the pre-filled WhatsApp chat again.
                  </p>
                </div>

                {/* Reference ID Highlight Card */}
                <div className="rounded-2xl bg-[#FAF0E4] border border-[#D4AF37]/50 p-5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[#8B6B3F] font-semibold">
                      Booking Reference ID
                    </p>
                    <p className="font-mono text-2xl font-bold text-[#3B0D24] tracking-wider tabular-nums mt-0.5">
                      {confirmation.referenceId}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyRef}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FFFDF9] border border-[#C8A97E]/60 text-xs font-semibold text-[#3B0D24] hover:bg-[#3B0D24] hover:text-[#FFFDF9] transition-colors cursor-pointer"
                  >
                    {copiedRef ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedRef ? 'Copied' : 'Copy ID'}</span>
                  </button>
                </div>

                {/* Enquiry Summary Table */}
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm border-y border-[#C8A97E]/30 py-5">
                  <div>
                    <dt className="text-xs text-[#7C5A68]">Event Date &amp; Occasion</dt>
                    <dd className="font-semibold text-[#3B0D24] tabular-nums mt-0.5">
                      {confirmation.enquiry.eventDate} · {confirmation.enquiry.eventType}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#7C5A68]">Selected Package</dt>
                    <dd className="font-semibold text-[#3B0D24] mt-0.5">
                      {confirmation.enquiry.packageName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#7C5A68]">Venue</dt>
                    <dd className="font-medium text-[#3B0D24] mt-0.5">
                      {confirmation.enquiry.venueType}
                      {confirmation.enquiry.venueLocation
                        ? ` — ${confirmation.enquiry.venueLocation}`
                        : ''}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#7C5A68]">WhatsApp Contact</dt>
                    <dd className="font-medium text-[#3B0D24] tabular-nums mt-0.5">
                      {confirmation.enquiry.whatsappPhone}
                    </dd>
                  </div>
                  {confirmation.enquiry.notes && (
                    <div className="sm:col-span-2">
                      <dt className="text-xs text-[#7C5A68]">Bridal Notes</dt>
                      <dd className="font-medium text-[#3B0D24] mt-0.5 whitespace-pre-line">
                        {confirmation.enquiry.notes}
                      </dd>
                    </div>
                  )}
                </dl>

                {/* Instant WhatsApp Follow-Up CTA */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href={confirmation.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1E7E4A] text-white text-sm font-semibold hover:bg-[#16653B] transition-colors shadow-[0_8px_20px_rgba(30,126,74,0.24)]"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Send Appointment on WhatsApp ({whatsappConfig.whatsappDisplay})</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-5 py-3 rounded-full border border-[#C8A97E]/60 text-sm font-medium text-[#3B0D24] hover:bg-[#FAF0E4] transition-colors cursor-pointer"
                  >
                    Submit Another Date
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#C8A97E]/30">
                  <div>
                    <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#9A7B4F]">
                      Private Bridal Consultation
                    </p>
                    <h3 className="font-serif text-3xl font-semibold text-[#3B0D24] mt-1">
                      Check Your Wedding Date
                    </h3>
                  </div>
                  <div className="hidden sm:block text-right">
                    <p className="text-[11px] uppercase tracking-wider text-[#7C5A68]">
                      Selected Package
                    </p>
                    <p className="text-xs font-semibold text-[#3B0D24] max-w-[200px] truncate">
                      {selectedPkg.name}
                    </p>
                  </div>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-xl bg-[#FDF2F2] border border-[#DC2626]/30 px-4 py-3 text-sm text-[#991B1B]"
                  >
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="bride-name"
                      className="block text-xs font-semibold text-[#4A2738] mb-1.5"
                    >
                      Bride Name *
                    </label>
                    <input
                      id="bride-name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={100}
                      placeholder="e.g. Aishwarya Lakshmi"
                      value={brideName}
                      onChange={(e) => setBrideName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FBF7F2] border border-[#C8A97E]/50 text-sm text-[#2A1520] placeholder:text-[#9A818D] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="whatsapp-phone"
                      className="block text-xs font-semibold text-[#4A2738] mb-1.5"
                    >
                      WhatsApp Phone Number *
                    </label>
                    <input
                      id="whatsapp-phone"
                      type="tel"
                      required
                      minLength={8}
                      maxLength={20}
                      placeholder="+91 98434 XXXXX"
                      value={whatsappPhone}
                      onChange={(e) => setWhatsappPhone(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FBF7F2] border border-[#C8A97E]/50 text-sm text-[#2A1520] placeholder:text-[#9A818D] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="booking-event-date"
                      className="block text-xs font-semibold text-[#4A2738] mb-1.5"
                    >
                      Event Date *
                    </label>
                    <input
                      id="booking-event-date"
                      type="date"
                      required
                      min={minDate}
                      value={eventDate}
                      onChange={(e) => onChangeEventDate(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FBF7F2] border border-[#C8A97E]/50 text-sm text-[#2A1520] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="booking-package"
                      className="block text-xs font-semibold text-[#4A2738] mb-1.5"
                    >
                      Package Selected *
                    </label>
                    <select
                      id="booking-package"
                      value={packageId}
                      onChange={(e) => onChangePackageId(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FBF7F2] border border-[#C8A97E]/50 text-sm text-[#2A1520] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                    >
                      {BRIDAL_PACKAGES.map((pkg) => (
                        <option key={pkg.id} value={pkg.id}>
                          {pkg.index}. {pkg.name} ({pkg.priceRange})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="booking-event-type"
                      className="block text-xs font-semibold text-[#4A2738] mb-1.5"
                    >
                      Occasion Type
                    </label>
                    <select
                      id="booking-event-type"
                      value={eventType}
                      onChange={(e) => onChangeEventType(e.target.value as EventType)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FBF7F2] border border-[#C8A97E]/50 text-sm text-[#2A1520] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                    >
                      {EVENT_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="booking-venue-location"
                      className="block text-xs font-semibold text-[#4A2738] mb-1.5"
                    >
                      {venueType === 'Outstation Venue'
                        ? 'Mandapam / Wedding Venue Location *'
                        : 'Preferred Session Timing / Hall'}
                    </label>
                    <input
                      id="booking-venue-location"
                      type="text"
                      required={venueType === 'Outstation Venue'}
                      maxLength={200}
                      placeholder={
                        venueType === 'Outstation Venue'
                          ? 'e.g. Sri Ranganathar Mahal, Srirangam'
                          : 'In-Studio at Pappakurichi Kattur (e.g. 4:30 AM slot)'
                      }
                      value={venueLocation}
                      onChange={(e) => setVenueLocation(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FBF7F2] border border-[#C8A97E]/50 text-sm text-[#2A1520] placeholder:text-[#9A818D] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="booking-notes"
                    className="block text-xs font-semibold text-[#4A2738] mb-1.5"
                  >
                    Bridal Notes (HD vs Airbrush, Saree Count, Skin Preferences)
                  </label>
                  <textarea
                    id="booking-notes"
                    rows={3}
                    maxLength={1000}
                    placeholder="Share your Muhurtham time, Kanjeevaram silk color, bridesmaid draping count, or skin sensitivity notes..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FBF7F2] border border-[#C8A97E]/50 text-sm text-[#2A1520] placeholder:text-[#9A818D] focus:outline-none focus:ring-2 focus:ring-[#D4AF37] resize-none"
                  />
                </div>

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-[#6B4D5B]">
                    <Sparkles className="w-4 h-4 text-[#B68D40] shrink-0" />
                    <span>Sends directly to WhatsApp {whatsappConfig.whatsappDisplay}</span>
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#3B0D24] text-[#FBF7F2] text-sm font-semibold hover:bg-[#521433] transition-all duration-200 shadow-[0_10px_24px_rgba(59,13,36,0.22)] cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                  >
                    <MessageCircle className="w-4 h-4 text-[#E6C97F]" />
                    <span>Register Appointment</span>
                    <Send className="w-3.5 h-3.5 text-[#E6C97F]" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
