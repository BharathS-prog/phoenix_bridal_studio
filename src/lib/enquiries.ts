import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  BRIDAL_PACKAGES,
  VALIDATION_LIMITS,
  type EnquiryStatus,
  type EventType,
  type VenueType,
} from '../data/studio';
import { db, handleFirestoreError, OperationType } from './firebase';

export interface EnquiryInput {
  referenceId?: string;
  brideName: string;
  whatsappPhone: string;
  eventDate: string;
  eventType: EventType;
  packageId: string;
  venueType: VenueType;
  venueLocation: string;
  notes: string;
}

export interface EnquiryRecord {
  id: string;
  referenceId: string;
  brideName: string;
  whatsappPhone: string;
  eventDate: string;
  eventType: EventType;
  packageId: string;
  packageName: string;
  venueType: VenueType;
  venueLocation: string;
  notes: string;
  status: EnquiryStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface SubmitEnquiryResult {
  referenceId: string;
  enquiry: Omit<EnquiryRecord, 'id' | 'createdAt' | 'updatedAt'>;
  whatsappUrl: string;
}

export function generateClientReferenceId(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const array = new Uint8Array(4);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(array);
  } else {
    for (let i = 0; i < 4; i += 1) {
      array[i] = Math.floor(Math.random() * 256);
    }
  }
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += alphabet[array[i] % alphabet.length];
  }
  return `PHOENIX-2026-${suffix}`;
}

export function validateEnquiryInput(input: EnquiryInput): string | null {
  const name = input.brideName.trim();
  const phone = input.whatsappPhone.trim();
  const date = input.eventDate.trim();
  const venueLoc = input.venueLocation.trim();
  const notes = input.notes.trim();

  if (name.length < VALIDATION_LIMITS.brideNameMin || name.length > VALIDATION_LIMITS.brideNameMax) {
    return 'Please enter the bride’s full name (2–100 characters).';
  }
  if (!VALIDATION_LIMITS.phonePattern.test(phone)) {
    return 'Please enter a valid 10-digit WhatsApp phone number.';
  }
  if (!VALIDATION_LIMITS.eventDatePattern.test(date)) {
    return 'Please select a valid wedding or salon event date.';
  }
  if (venueLoc.length > VALIDATION_LIMITS.venueLocationMax) {
    return 'Venue location must be under 200 characters.';
  }
  if (notes.length > VALIDATION_LIMITS.notesMax) {
    return 'Notes must be under 1,000 characters.';
  }
  return null;
}

export function prepareDirectWhatsAppEnquiry(
  input: EnquiryInput,
  buildWhatsAppUrl: (message: string) => string
): SubmitEnquiryResult {
  const validationError = validateEnquiryInput(input);
  if (validationError) {
    throw new Error(validationError);
  }

  const matchedPkg =
    BRIDAL_PACKAGES.find((p) => p.id === input.packageId) || BRIDAL_PACKAGES[0];
  const referenceId =
    input.referenceId && VALIDATION_LIMITS.referenceIdPattern.test(input.referenceId)
      ? input.referenceId
      : generateClientReferenceId();

  const cleanPayload = {
    referenceId,
    brideName: input.brideName.trim().slice(0, VALIDATION_LIMITS.brideNameMax),
    whatsappPhone: input.whatsappPhone.trim().slice(0, 20),
    eventDate: input.eventDate.trim(),
    eventType: input.eventType,
    packageId: matchedPkg.id,
    packageName: matchedPkg.name,
    venueType: input.venueType,
    venueLocation: input.venueLocation.trim().slice(0, VALIDATION_LIMITS.venueLocationMax),
    notes: input.notes.trim().slice(0, VALIDATION_LIMITS.notesMax),
    status: 'New' as const,
  };

  const message = [
    `Vanakkam Phoenix Bridal Studio Trichy! New Appointment Registration:`,
    `Ref ID: ${cleanPayload.referenceId}`,
    `Bride Name: ${cleanPayload.brideName}`,
    `WhatsApp Number: ${cleanPayload.whatsappPhone}`,
    `Event Date: ${cleanPayload.eventDate}`,
    `Occasion Type: ${cleanPayload.eventType}`,
    `Package Selected: ${cleanPayload.packageName} (${matchedPkg.priceRange})`,
    `Preferred Venue: ${cleanPayload.venueType}`,
    cleanPayload.venueLocation
      ? `Venue / Timing: ${cleanPayload.venueLocation}`
      : '',
    cleanPayload.notes ? `Bridal Notes: ${cleanPayload.notes}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return {
    referenceId,
    enquiry: cleanPayload,
    whatsappUrl: buildWhatsAppUrl(message),
  };
}

export function subscribeToUpcomingEnquiries(
  onData: (enquiries: EnquiryRecord[]) => void,
  onError: (message: string) => void
): Unsubscribe {
  const path = 'enquiries';
  const q = query(
    collection(db, path),
    orderBy('eventDate', 'asc'),
    limit(100)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const records: EnquiryRecord[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          referenceId: String(d.referenceId || docSnap.id),
          brideName: String(d.brideName || ''),
          whatsappPhone: String(d.whatsappPhone || ''),
          eventDate: String(d.eventDate || ''),
          eventType: (d.eventType as EventType) || 'Muhurtham',
          packageId: String(d.packageId || ''),
          packageName: String(d.packageName || ''),
          venueType: (d.venueType as VenueType) || 'In-Studio at Kattur',
          venueLocation: String(d.venueLocation || ''),
          notes: String(d.notes || ''),
          status: (d.status as EnquiryStatus) || 'New',
          createdAt: (d.createdAt as Timestamp | null) ?? null,
          updatedAt: (d.updatedAt as Timestamp | null) ?? null,
        };
      });
      onData(records);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(
          wrapped instanceof Error
            ? wrapped.message
            : 'Unable to load studio bookings. Verify your signed-in Google account has admin access.'
        );
      }
    }
  );
}

export async function updateEnquiryStatus(
  enquiryId: string,
  status: EnquiryStatus
): Promise<void> {
  const docPath = `enquiries/${enquiryId}`;
  try {
    await updateDoc(doc(db, 'enquiries', enquiryId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export function buildWhatsAppBrideUrl(enquiry: {
  brideName: string;
  whatsappPhone: string;
  eventDate: string;
  eventType: string;
  packageName: string;
  referenceId: string;
}): string {
  const digitsOnly = enquiry.whatsappPhone.replace(/\D/g, '');
  const normalizedPhone =
    digitsOnly.length === 10 ? `91${digitsOnly}` : digitsOnly;
  const message = `Vanakkam ${enquiry.brideName}, this is Phoenix Bridal Studio Trichy regarding your ${enquiry.eventType} enquiry (${enquiry.referenceId}) on ${enquiry.eventDate} for ${enquiry.packageName}. We would love to confirm your wedding slot!`;
  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
}
