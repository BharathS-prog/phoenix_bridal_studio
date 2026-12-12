import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Ephemeral fallback session signing key (never persisted or exposed)
const SESSION_SECRET = process.env.ADMIN_SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours

// First-run in-memory scrypt passcode claim (used only when ADMIN_PASSCODE env var is unset)
interface ClaimedPasscode {
  salt: string;
  hash: string;
}
let claimedPasscode: ClaimedPasscode | null = null;

// Lightweight in-memory rate limiter for auth and enquiry endpoints
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= maxRequests) {
    return false;
  }
  bucket.count += 1;
  return true;
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function sha256Digest(input: string): Buffer {
  return crypto.createHash('sha256').update(input, 'utf8').digest();
}

function constantTimeCompare(a: string, b: string): boolean {
  return crypto.timingSafeEqual(sha256Digest(a), sha256Digest(b));
}

function hashPasscode(passcode: string): ClaimedPasscode {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyScryptPasscode(passcode: string, record: ClaimedPasscode): boolean {
  const derived = crypto.scryptSync(passcode, record.salt, 64);
  const stored = Buffer.from(record.hash, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

function signAdminToken(): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const payload = Buffer.from(JSON.stringify({ role: 'admin', exp: expiresAt })).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return { token: `${payload}.${signature}`, expiresAt };
}

function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, signature] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  if (!constantTimeCompare(signature, expectedSig)) return false;
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const VALID_EVENT_TYPES = new Set([
  'Muhurtham',
  'Reception',
  'Engagement',
  'Pre-Bridal / Salon',
]);

const VALID_VENUE_TYPES = new Set(['In-Studio at Kattur', 'Outstation Venue']);

const REF_REGEX = /^PHOENIX-2026-[A-Z0-9]{4}$/;
const PHONE_REGEX = /^[+0-9\s\-()]{8,20}$/;
const DATE_REGEX = /^20[2-3][0-9]-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/;
const PKG_ID_REGEX = /^[a-z0-9\-]+$/;

function generateReferenceId(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(4);
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }
  return `PHOENIX-2026-${suffix}`;
}

interface ValidatedEnquiry {
  referenceId: string;
  brideName: string;
  whatsappPhone: string;
  eventDate: string;
  eventType: string;
  packageId: string;
  packageName: string;
  venueType: string;
  venueLocation: string;
  notes: string;
}

function validateEnquiryBody(body: unknown): { data?: ValidatedEnquiry; error?: string } {
  if (!body || typeof body !== 'object') {
    return { error: 'Invalid request payload.' };
  }
  const raw = body as Record<string, unknown>;

  const referenceId =
    typeof raw.referenceId === 'string' && REF_REGEX.test(raw.referenceId.trim())
      ? raw.referenceId.trim()
      : generateReferenceId();

  const brideName = typeof raw.brideName === 'string' ? raw.brideName.trim() : '';
  const whatsappPhone = typeof raw.whatsappPhone === 'string' ? raw.whatsappPhone.trim() : '';
  const eventDate = typeof raw.eventDate === 'string' ? raw.eventDate.trim() : '';
  const eventType = typeof raw.eventType === 'string' ? raw.eventType.trim() : '';
  const packageId = typeof raw.packageId === 'string' ? raw.packageId.trim() : '';
  const packageName = typeof raw.packageName === 'string' ? raw.packageName.trim() : '';
  const venueType = typeof raw.venueType === 'string' ? raw.venueType.trim() : '';
  const venueLocation = typeof raw.venueLocation === 'string' ? raw.venueLocation.trim() : '';
  const notes = typeof raw.notes === 'string' ? raw.notes.trim() : '';

  if (brideName.length < 2 || brideName.length > 100) {
    return { error: 'Bride name must be between 2 and 100 characters.' };
  }
  if (!PHONE_REGEX.test(whatsappPhone)) {
    return { error: 'Please provide a valid WhatsApp phone number.' };
  }
  if (!DATE_REGEX.test(eventDate)) {
    return { error: 'Please select a valid event date (YYYY-MM-DD).' };
  }
  if (!VALID_EVENT_TYPES.has(eventType)) {
    return { error: 'Invalid event type selected.' };
  }
  if (packageId.length < 2 || packageId.length > 60 || !PKG_ID_REGEX.test(packageId)) {
    return { error: 'Invalid package identifier.' };
  }
  if (packageName.length < 2 || packageName.length > 120) {
    return { error: 'Invalid package name.' };
  }
  if (!VALID_VENUE_TYPES.has(venueType)) {
    return { error: 'Invalid venue option selected.' };
  }
  if (venueLocation.length > 200) {
    return { error: 'Venue location must be under 200 characters.' };
  }
  if (notes.length > 1000) {
    return { error: 'Notes must be under 1000 characters.' };
  }

  return {
    data: {
      referenceId,
      brideName,
      whatsappPhone,
      eventDate,
      eventType,
      packageId,
      packageName,
      venueType,
      venueLocation,
      notes,
    },
  };
}

interface NotificationStatus {
  configured: boolean;
  sent: boolean;
}

async function sendWhatsAppAlert(enquiry: ValidatedEnquiry): Promise<NotificationStatus> {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN?.trim();
  const ownerNumber = (process.env.OWNER_WHATSAPP_NUMBER || '916379639596').replace(/\D/g, '');

  if (!phoneNumberId || !accessToken || !ownerNumber) {
    return { configured: false, sent: false };
  }

  const summary = [
    `New Bridal Enquiry — ${enquiry.referenceId}`,
    `Bride: ${enquiry.brideName}`,
    `WhatsApp: ${enquiry.whatsappPhone}`,
    `Date: ${enquiry.eventDate} (${enquiry.eventType})`,
    `Package: ${enquiry.packageName}`,
    `Venue: ${enquiry.venueType}${enquiry.venueLocation ? ` — ${enquiry.venueLocation}` : ''}`,
    enquiry.notes ? `Notes: ${enquiry.notes}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  try {
    const response = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(phoneNumberId)}/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: ownerNumber,
          type: 'text',
          text: { body: summary },
        }),
      }
    );
    return { configured: true, sent: response.ok };
  } catch (err) {
    console.error('WhatsApp dispatch failed:', err instanceof Error ? err.message : 'Unknown error');
    return { configured: true, sent: false };
  }
}

async function sendResendEmail(enquiry: ValidatedEnquiry): Promise<NotificationStatus> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail = process.env.RESEND_FROM_EMAIL?.trim() || 'Phoenix Bridal Studio <bookings@phoenixbridaltrichy.com>';
  const ownerEmail = process.env.OWNER_EMAIL?.trim();

  if (!apiKey || !ownerEmail) {
    return { configured: false, sent: false };
  }

  const html = `
    <div style="font-family: Georgia, serif; background:#FBF7F2; padding:24px; color:#2A1520;">
      <div style="max-width:560px; margin:0 auto; background:#FFFDF9; border:1px solid #C8A97E; border-radius:12px; padding:28px;">
        <p style="font-size:12px; letter-spacing:2px; color:#9A7B4F; text-transform:uppercase; margin:0 0 8px;">Phoenix Bridal Studio Trichy</p>
        <h2 style="margin:0 0 16px; color:#3B0D24;">New Bridal Booking Enquiry</h2>
        <p style="font-size:14px; margin:0 0 20px;">Reference ID: <strong>${escapeHtml(enquiry.referenceId)}</strong></p>
        <table style="width:100%; border-collapse:collapse; font-family: sans-serif; font-size:14px;">
          <tr><td style="padding:8px 0; color:#6B4D5B;">Bride Name</td><td style="padding:8px 0; font-weight:600;">${escapeHtml(enquiry.brideName)}</td></tr>
          <tr><td style="padding:8px 0; color:#6B4D5B;">WhatsApp</td><td style="padding:8px 0; font-weight:600;">${escapeHtml(enquiry.whatsappPhone)}</td></tr>
          <tr><td style="padding:8px 0; color:#6B4D5B;">Event Date</td><td style="padding:8px 0; font-weight:600;">${escapeHtml(enquiry.eventDate)} (${escapeHtml(enquiry.eventType)})</td></tr>
          <tr><td style="padding:8px 0; color:#6B4D5B;">Package</td><td style="padding:8px 0; font-weight:600;">${escapeHtml(enquiry.packageName)}</td></tr>
          <tr><td style="padding:8px 0; color:#6B4D5B;">Venue</td><td style="padding:8px 0;">${escapeHtml(enquiry.venueType)}${enquiry.venueLocation ? ` — ${escapeHtml(enquiry.venueLocation)}` : ''}</td></tr>
          ${enquiry.notes ? `<tr><td style="padding:8px 0; color:#6B4D5B; vertical-align:top;">Notes</td><td style="padding:8px 0;">${escapeHtml(enquiry.notes)}</td></tr>` : ''}
        </table>
      </div>
    </div>
  `;

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [ownerEmail],
        subject: `[${enquiry.referenceId}] ${enquiry.eventType} Enquiry — ${enquiry.brideName} (${enquiry.eventDate})`,
        html,
      }),
    });
    return { configured: true, sent: response.ok };
  } catch (err) {
    console.error('Resend email dispatch failed:', err instanceof Error ? err.message : 'Unknown error');
    return { configured: true, sent: false };
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '32kb' }));

  // Public booking notification endpoint (paired with Firestore persistence)
  app.post('/api/enquiries', async (req: Request, res: Response) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`enquiry:${ip}`, 15, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many enquiries submitted. Please wait a few minutes or WhatsApp us directly.' });
      return;
    }

    const { data, error } = validateEnquiryBody(req.body);
    if (error || !data) {
      res.status(400).json({ error: error || 'Invalid booking details.' });
      return;
    }

    const [whatsapp, email] = await Promise.all([
      sendWhatsAppAlert(data),
      sendResendEmail(data),
    ]);

    res.status(200).json({
      ok: true,
      referenceId: data.referenceId,
      notifications: { whatsapp, email },
    });
  });

  // Admin passcode status (determines standard login vs first-run claim when ADMIN_PASSCODE env is unset)
  app.get('/api/admin/status', (_req: Request, res: Response) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode) {
      res.json({ configured: true, mode: 'env_passcode' });
      return;
    }
    if (claimedPasscode) {
      res.json({ configured: true, mode: 'claimed_passcode' });
      return;
    }
    res.json({ configured: false, mode: 'first_run_setup' });
  });

  // One-time first-run passcode setup (locked immediately once claimed or whenever ADMIN_PASSCODE is set)
  app.post('/api/admin/setup', (req: Request, res: Response) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode || claimedPasscode) {
      res.status(409).json({ error: 'Studio passcode is already configured. Please sign in.' });
      return;
    }
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 6 || passcode.length > 64) {
      res.status(400).json({ error: 'Passcode must be between 6 and 64 characters.' });
      return;
    }
    claimedPasscode = hashPasscode(passcode);
    const session = signAdminToken();
    res.status(201).json({ ok: true, token: session.token, expiresAt: session.expiresAt });
  });

  // Admin passcode login (server-verified only; env ADMIN_PASSCODE always overrides claimed fallback)
  app.post('/api/admin/login', (req: Request, res: Response) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`admin-login:${ip}`, 10, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many sign-in attempts. Please wait 10 minutes.' });
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({ error: 'Please enter your studio admin passcode.' });
      return;
    }

    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    let valid = false;

    if (envPasscode) {
      valid = constantTimeCompare(passcode, envPasscode);
    } else if (claimedPasscode) {
      valid = verifyScryptPasscode(passcode, claimedPasscode);
    } else {
      res.status(409).json({ error: 'No admin passcode configured yet. Complete first-run setup.' });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: 'Incorrect studio admin passcode.' });
      return;
    }

    const session = signAdminToken();
    res.json({ ok: true, token: session.token, expiresAt: session.expiresAt });
  });

  // Verify Bearer token for active admin session
  app.get('/api/admin/verify', (req: Request, res: Response) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token || !verifyAdminToken(token)) {
      res.status(401).json({ valid: false });
      return;
    }
    res.json({ valid: true });
  });

  // Authenticated integration readiness check (booleans only, never exposes secrets)
  app.get('/api/admin/integrations', (req: Request, res: Response) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token || !verifyAdminToken(token)) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const whatsappCloudConfigured = Boolean(
      process.env.WHATSAPP_PHONE_NUMBER_ID?.trim() &&
        process.env.WHATSAPP_ACCESS_TOKEN?.trim()
    );
    const resendConfigured = Boolean(
      process.env.RESEND_API_KEY?.trim() && process.env.OWNER_EMAIL?.trim()
    );
    res.json({ whatsappCloudConfigured, resendConfigured });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Phoenix Bridal Studio server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
