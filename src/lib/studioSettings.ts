import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { STUDIO_INFO } from '../data/studio';
import { db, handleFirestoreError, OperationType } from './firebase';

export interface StudioWhatsAppConfig {
  whatsappDisplay: string;
  whatsappDigits: string;
  defaultGreeting: string;
}

export const DEFAULT_WHATSAPP_CONFIG: StudioWhatsAppConfig = {
  whatsappDisplay: STUDIO_INFO.whatsappDisplay,
  whatsappDigits: STUDIO_INFO.whatsappDigits,
  defaultGreeting:
    'Vanakkam Phoenix Bridal Studio Trichy! I would like to check wedding date availability for bridal makeup.',
};

const DISPLAY_REGEX = /^[+0-9\s\-()]{8,24}$/;
const DIGITS_REGEX = /^[0-9]{10,15}$/;

export function normalizeWhatsAppNumber(rawInput: string): {
  display: string;
  digits: string;
} | null {
  const trimmed = rawInput.trim();
  const digitsOnly = trimmed.replace(/\D/g, '');

  // Auto-prepend India country code (+91) if user enters a standard 10-digit Indian mobile number
  let internationalDigits = digitsOnly;
  if (digitsOnly.length === 10) {
    internationalDigits = `91${digitsOnly}`;
  } else if (digitsOnly.length === 11 && digitsOnly.startsWith('0')) {
    internationalDigits = `91${digitsOnly.slice(1)}`;
  }

  if (!DIGITS_REGEX.test(internationalDigits)) {
    return null;
  }

  let display = trimmed;
  if (internationalDigits.startsWith('91') && internationalDigits.length === 12) {
    const local = internationalDigits.slice(2);
    display = `+91 ${local.slice(0, 5)} ${local.slice(5)}`;
  } else if (!display.startsWith('+')) {
    display = `+${internationalDigits}`;
  }

  if (!DISPLAY_REGEX.test(display)) {
    display = `+${internationalDigits}`;
  }

  return { display, digits: internationalDigits };
}

export function buildStudioWhatsAppUrl(
  config: StudioWhatsAppConfig,
  customMessage?: string
): string {
  const digits = config.whatsappDigits.replace(/\D/g, '') || STUDIO_INFO.whatsappDigits;
  const text = (customMessage || config.defaultGreeting).trim();
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export async function fetchStudioWhatsAppConfig(): Promise<StudioWhatsAppConfig> {
  const path = 'settings/studio';
  try {
    const snap = await getDoc(doc(db, 'settings', 'studio'));
    if (!snap.exists()) {
      return DEFAULT_WHATSAPP_CONFIG;
    }
    const data = snap.data();
    const digits = typeof data.whatsappDigits === 'string' ? data.whatsappDigits : '';
    const display = typeof data.whatsappDisplay === 'string' ? data.whatsappDisplay : '';
    const greeting = typeof data.defaultGreeting === 'string' ? data.defaultGreeting : '';
    if (!DIGITS_REGEX.test(digits) || !DISPLAY_REGEX.test(display)) {
      return DEFAULT_WHATSAPP_CONFIG;
    }
    return {
      whatsappDisplay: display,
      whatsappDigits: digits,
      defaultGreeting: greeting || DEFAULT_WHATSAPP_CONFIG.defaultGreeting,
    };
  } catch {
    // Gracefully fall back to default studio number if offline or not yet initialized
    return DEFAULT_WHATSAPP_CONFIG;
  }
}

export async function saveStudioWhatsAppConfig(
  rawPhone: string,
  greeting: string
): Promise<StudioWhatsAppConfig> {
  const normalized = normalizeWhatsAppNumber(rawPhone);
  if (!normalized) {
    throw new Error(
      'Please enter a valid WhatsApp number (10-digit Indian mobile or full international number with country code).'
    );
  }

  const cleanGreeting = (greeting.trim() || DEFAULT_WHATSAPP_CONFIG.defaultGreeting).slice(0, 300);
  if (cleanGreeting.length < 5) {
    throw new Error('Default WhatsApp greeting must be at least 5 characters.');
  }

  const nextConfig: StudioWhatsAppConfig = {
    whatsappDisplay: normalized.display,
    whatsappDigits: normalized.digits,
    defaultGreeting: cleanGreeting,
  };

  const path = 'settings/studio';
  try {
    await setDoc(doc(db, 'settings', 'studio'), {
      ...nextConfig,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }

  return nextConfig;
}
