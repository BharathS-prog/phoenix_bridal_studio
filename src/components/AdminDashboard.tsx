import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  KeyRound,
  Lock,
  LogOut,
  MessageCircle,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  ENQUIRY_STATUSES,
  type EnquiryStatus,
} from '../data/studio';
import {
  buildWhatsAppBrideUrl,
  subscribeToUpcomingEnquiries,
  updateEnquiryStatus,
  type EnquiryRecord,
} from '../lib/enquiries';
import {
  auth,
  signInStudioAdminWithGoogle,
  signOutStudioAdmin,
} from '../lib/firebase';
import {
  buildStudioWhatsAppUrl,
  saveStudioWhatsAppConfig,
  type StudioWhatsAppConfig,
} from '../lib/studioSettings';

type PasscodeMode = 'loading' | 'first_run_setup' | 'env_passcode' | 'claimed_passcode';

interface AdminDashboardProps {
  whatsappConfig: StudioWhatsAppConfig;
  onWhatsAppUpdated: (next: StudioWhatsAppConfig) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  whatsappConfig,
  onWhatsAppUpdated,
}) => {
  // Server-verified passcode session token held strictly in React memory
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [passcodeMode, setPasscodeMode] = useState<PasscodeMode>('loading');
  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmPasscodeInput, setConfirmPasscodeInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Firebase Auth state for Firestore RBAC
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [googleAuthError, setGoogleAuthError] = useState<string | null>(null);

  // Live enquiries data
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState<'All' | EnquiryStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Studio WhatsApp linking editor
  const [waNumberInput, setWaNumberInput] = useState(whatsappConfig.whatsappDisplay);
  const [waGreetingInput, setWaGreetingInput] = useState(whatsappConfig.defaultGreeting);
  const [waSaving, setWaSaving] = useState(false);
  const [waFeedback, setWaFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [whatsappCloudActive, setWhatsappCloudActive] = useState<boolean | null>(null);

  useEffect(() => {
    setWaNumberInput(whatsappConfig.whatsappDisplay);
    setWaGreetingInput(whatsappConfig.defaultGreeting);
  }, [whatsappConfig.whatsappDisplay, whatsappConfig.defaultGreeting]);

  useEffect(() => {
    if (!adminToken) {
      setWhatsappCloudActive(null);
      return;
    }
    let active = true;
    void fetch('/api/admin/integrations', {
      headers: { Authorization: `Bearer ${adminToken}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { whatsappCloudConfigured?: boolean } | null) => {
        if (active && json) {
          setWhatsappCloudActive(Boolean(json.whatsappCloudConfigured));
        }
      })
      .catch(() => {
        // Ignore transient status errors
      });
    return () => {
      active = false;
    };
  }, [adminToken]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    let active = true;
    async function loadPasscodeStatus() {
      try {
        const res = await fetch('/api/admin/status');
        if (!res.ok) throw new Error('Unable to reach studio authentication server.');
        const data = (await res.json()) as { mode?: PasscodeMode };
        if (active) {
          setPasscodeMode(data.mode || 'env_passcode');
        }
      } catch {
        if (active) {
          setPasscodeMode('env_passcode');
        }
      }
    }
    void loadPasscodeStatus();
    return () => {
      active = false;
    };
  }, []);

  // Subscribe to Firestore enquiries strictly when passcode + verified Google admin auth are active
  const adminUid = firebaseUser?.uid;
  useEffect(() => {
    if (!adminToken || !authReady || !adminUid) {
      setEnquiries([]);
      return;
    }

    setDataLoading(true);
    setDataError(null);

    const unsubscribe = subscribeToUpcomingEnquiries(
      (records) => {
        setEnquiries(records);
        setDataLoading(false);
      },
      (errMessage) => {
        setDataError(errMessage);
        setDataLoading(false);
      }
    );

    return unsubscribe;
  }, [adminToken, authReady, adminUid]);

  const handlePasscodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (passcodeMode === 'first_run_setup') {
      if (passcodeInput.trim().length < 6) {
        setAuthError('Choose a passcode with at least 6 characters.');
        return;
      }
      if (passcodeInput !== confirmPasscodeInput) {
        setAuthError('Passcodes do not match.');
        return;
      }
    }

    setAuthSubmitting(true);
    try {
      const endpoint =
        passcodeMode === 'first_run_setup' ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const json = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !json.token) {
        setAuthError(json.error || 'Authentication failed.');
        return;
      }
      setAdminToken(json.token);
      setPasscodeInput('');
      setConfirmPasscodeInput('');
    } catch {
      setAuthError('Could not verify studio passcode. Please try again.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleGoogleConnect = async () => {
    setGoogleAuthError(null);
    try {
      await signInStudioAdminWithGoogle();
    } catch (err) {
      setGoogleAuthError(
        err instanceof Error ? err.message : 'Google sign-in was cancelled or failed.'
      );
    }
  };

  const handleSignOutAll = async () => {
    setAdminToken(null);
    setEnquiries([]);
    try {
      await signOutStudioAdmin();
    } catch {
      // Ignore sign-out cleanup errors
    }
  };

  const handleStatusChange = async (id: string, nextStatus: EnquiryStatus) => {
    setUpdatingId(id);
    setDataError(null);
    try {
      await updateEnquiryStatus(id, nextStatus);
    } catch (err) {
      setDataError(
        err instanceof Error ? err.message : 'Unable to update booking status.'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSaveWhatsApp = async (e: React.FormEvent) => {
    e.preventDefault();
    setWaFeedback(null);
    setWaSaving(true);
    try {
      const saved = await saveStudioWhatsAppConfig(waNumberInput, waGreetingInput);
      onWhatsAppUpdated(saved);
      setWaFeedback({
        type: 'success',
        text: `Linked ${saved.whatsappDisplay} across all website WhatsApp buttons and booking confirmations.`,
      });
    } catch (err) {
      setWaFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Could not save studio WhatsApp number. Verify you are signed in as admin.',
      });
    } finally {
      setWaSaving(false);
    }
  };

  // Detect Muhurtham / Wedding Date collisions across active bookings
  const dateCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of enquiries) {
      if (item.status !== 'Completed') {
        counts[item.eventDate] = (counts[item.eventDate] || 0) + 1;
      }
    }
    return counts;
  }, [enquiries]);

  const conflictingDates = useMemo(
    () => Object.entries(dateCounts).filter(([, count]) => count > 1),
    [dateCounts]
  );

  const filteredEnquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enquiries.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.brideName.toLowerCase().includes(q) ||
        item.referenceId.toLowerCase().includes(q) ||
        item.whatsappPhone.toLowerCase().includes(q) ||
        item.eventDate.toLowerCase().includes(q) ||
        item.packageName.toLowerCase().includes(q) ||
        item.venueLocation.toLowerCase().includes(q)
      );
    });
  }, [enquiries, statusFilter, searchQuery]);

  const metrics = useMemo(() => {
    let newCount = 0;
    let lockedCount = 0;
    let completedCount = 0;
    for (const e of enquiries) {
      if (e.status === 'New') newCount += 1;
      else if (e.status === 'Date Locked') lockedCount += 1;
      else if (e.status === 'Completed') completedCount += 1;
    }
    return {
      total: enquiries.length,
      newCount,
      lockedCount,
      completedCount,
      conflicts: conflictingDates.length,
    };
  }, [enquiries, conflictingDates]);

  // Gate 1: Server-Verified Studio Passcode Login / First-Run Setup
  if (!adminToken) {
    return (
      <main className="min-h-screen bg-[#FBF7F2] pt-28 md:pt-32 pb-20 px-5 flex items-center justify-center">
        <div className="max-w-md w-full bg-[#FFFDF9] border border-[#C8A97E]/45 rounded-3xl p-8 shadow-[0_20px_50px_rgba(59,13,36,0.1)]">
          <div className="w-11 h-11 rounded-2xl bg-[#3B0D24] text-[#E6C97F] flex items-center justify-center mb-5">
            {passcodeMode === 'first_run_setup' ? (
              <KeyRound className="w-5 h-5" />
            ) : (
              <Lock className="w-5 h-5" />
            )}
          </div>

          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9A7B4F]">
            Phoenix Bridal Studio Desk
          </p>
          <h1 className="font-serif text-3xl font-semibold text-[#3B0D24] mt-1">
            {passcodeMode === 'first_run_setup'
              ? 'Claim Studio Admin Passcode'
              : 'Admin Booking Dashboard'}
          </h1>
          <p className="text-sm text-[#5C3D4B] mt-2 leading-relaxed">
            {passcodeMode === 'first_run_setup'
              ? 'Set your initial studio passcode to unlock the wedding-date schedule. You can also configure ADMIN_PASSCODE in Secrets at any time.'
              : 'Enter your studio passcode to review upcoming Muhurtham dates and lock bridal slots.'}
          </p>

          {authError && (
            <div
              role="alert"
              className="mt-5 rounded-xl bg-[#FDF2F2] border border-[#DC2626]/30 px-4 py-3 text-xs text-[#991B1B]"
            >
              {authError}
            </div>
          )}

          <form onSubmit={handlePasscodeSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-passcode"
                className="block text-xs font-semibold text-[#4A2738] mb-1.5"
              >
                {passcodeMode === 'first_run_setup' ? 'Create Studio Passcode' : 'Studio Passcode'}
              </label>
              <input
                id="admin-passcode"
                type="password"
                required
                autoComplete="current-password"
                placeholder="Enter passcode"
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FBF7F2] border border-[#C8A97E]/50 text-sm text-[#2A1520] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
              />
            </div>

            {passcodeMode === 'first_run_setup' && (
              <div>
                <label
                  htmlFor="admin-passcode-confirm"
                  className="block text-xs font-semibold text-[#4A2738] mb-1.5"
                >
                  Confirm Passcode
                </label>
                <input
                  id="admin-passcode-confirm"
                  type="password"
                  required
                  placeholder="Re-enter passcode"
                  value={confirmPasscodeInput}
                  onChange={(e) => setConfirmPasscodeInput(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FBF7F2] border border-[#C8A97E]/50 text-sm text-[#2A1520] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authSubmitting || passcodeMode === 'loading'}
              className="w-full py-3 rounded-full bg-[#3B0D24] text-[#FBF7F2] text-sm font-semibold hover:bg-[#521433] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {authSubmitting
                ? 'Verifying...'
                : passcodeMode === 'first_run_setup'
                  ? 'Set Passcode & Open Dashboard'
                  : 'Unlock Studio Schedule'}
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FBF7F2] pt-28 md:pt-32 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Top Linear/Stripe-Style Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#C8A97E]/35">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9A7B4F]">
              Phoenix Bridal Studio · Muhurtham Calendar Desk
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#3B0D24] mt-1">
              Upcoming Bridal Bookings
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {firebaseUser && (
              <span className="text-xs text-[#5C3D4B] hidden sm:inline">
                {firebaseUser.email}
              </span>
            )}
            <button
              type="button"
              onClick={handleSignOutAll}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FFFDF9] border border-[#C8A97E]/50 text-xs font-semibold text-[#3B0D24] hover:bg-[#FAF0E4] transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Lock Desk</span>
            </button>
          </div>
        </div>

        {/* Gate 2: Verified Studio Google Account for Firestore PII Access */}
        {authReady && !firebaseUser ? (
          <div className="rounded-3xl bg-[#FFFDF9] border border-[#C8A97E]/45 p-8 sm:p-10 text-center max-w-xl mx-auto shadow-sm">
            <ShieldCheck className="w-9 h-9 text-[#3B0D24] mx-auto mb-3" />
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#3B0D24]">
              Connect Studio Google Account
            </h2>
            <p className="text-sm text-[#5C3D4B] mt-2 leading-relaxed">
              Bride contact numbers and wedding dates are protected by verified role-based access.
              Sign in with your authorized studio Google account to view and manage live enquiries.
            </p>
            {googleAuthError && (
              <p className="mt-4 text-xs text-[#991B1B] bg-[#FDF2F2] border border-[#DC2626]/25 rounded-lg px-3 py-2">
                {googleAuthError}
              </p>
            )}
            <button
              type="button"
              onClick={handleGoogleConnect}
              className="mt-6 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#3B0D24] text-[#FBF7F2] text-sm font-semibold hover:bg-[#521433] transition-colors cursor-pointer"
            >
              <span>Sign in with Google</span>
            </button>
          </div>
        ) : (
          <>
            {/* KPI Summary Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl bg-[#FFFDF9] border border-[#C8A97E]/35 p-5">
                <p className="text-xs text-[#7C5A68] font-medium">Total Enquiries</p>
                <p className="font-serif text-3xl font-semibold text-[#3B0D24] tabular-nums mt-1">
                  {metrics.total}
                </p>
              </div>
              <div className="rounded-2xl bg-[#FAF0E4] border border-[#C8A97E]/40 p-5">
                <p className="text-xs text-[#7C5A68] font-medium">Awaiting Confirmation</p>
                <p className="font-serif text-3xl font-semibold text-[#8B5A2B] tabular-nums mt-1">
                  {metrics.newCount}
                </p>
              </div>
              <div className="rounded-2xl bg-[#3B0D24] text-[#FFFDF9] border border-[#D4AF37]/35 p-5">
                <p className="text-xs text-[#E8D5B7] font-medium">Dates Locked</p>
                <p className="font-serif text-3xl font-semibold text-[#FFF5D6] tabular-nums mt-1">
                  {metrics.lockedCount}
                </p>
              </div>
              <div className="rounded-2xl bg-[#F8E9EC] border border-[#D4A5B2]/45 p-5">
                <p className="text-xs text-[#7C5A68] font-medium">Multi-Booking Dates</p>
                <p className="font-serif text-3xl font-semibold text-[#991B1B] tabular-nums mt-1">
                  {metrics.conflicts}
                </p>
              </div>
            </div>

            {/* Studio WhatsApp Number Linking Panel */}
            <section className="rounded-2xl bg-[#FFFDF9] border border-[#C8A97E]/45 p-6 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-[#C8A97E]/25">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A7B4F]">
                    Studio WhatsApp Connection
                  </p>
                  <h2 className="font-serif text-2xl font-semibold text-[#3B0D24] mt-0.5">
                    Linked WhatsApp Number
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="text-[#5C3D4B]">
                    Click-to-Chat:{' '}
                    <strong className="text-[#1E7E4A] tabular-nums">
                      {whatsappConfig.whatsappDisplay}
                    </strong>
                  </span>
                  <span aria-hidden="true" className="text-[#C8A97E]">
                    ·
                  </span>
                  <span className="text-[#5C3D4B]">
                    Cloud API Auto-Alerts:{' '}
                    <strong
                      className={
                        whatsappCloudActive ? 'text-[#1E7E4A]' : 'text-[#8B5A2B]'
                      }
                    >
                      {whatsappCloudActive ? 'Connected' : 'Configure in Secrets'}
                    </strong>
                  </span>
                </div>
              </div>

              {waFeedback && (
                <div
                  role={waFeedback.type === 'error' ? 'alert' : 'status'}
                  className={`mt-4 rounded-xl px-4 py-2.5 text-xs ${
                    waFeedback.type === 'success'
                      ? 'bg-[#ECFDF5] border border-[#10B981]/30 text-[#065F46]'
                      : 'bg-[#FDF2F2] border border-[#DC2626]/30 text-[#991B1B]'
                  }`}
                >
                  {waFeedback.text}
                </div>
              )}

              <form
                onSubmit={handleSaveWhatsApp}
                className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-end"
              >
                <div className="lg:col-span-4">
                  <label
                    htmlFor="studio-whatsapp-number"
                    className="block text-xs font-semibold text-[#4A2738] mb-1.5"
                  >
                    Studio WhatsApp Number (with country code)
                  </label>
                  <input
                    id="studio-whatsapp-number"
                    type="tel"
                    required
                    placeholder="+91 63796 39596"
                    value={waNumberInput}
                    onChange={(e) => setWaNumberInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF7F2] border border-[#C8A97E]/50 text-sm text-[#2A1520] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                  />
                </div>

                <div className="lg:col-span-5">
                  <label
                    htmlFor="studio-whatsapp-greeting"
                    className="block text-xs font-semibold text-[#4A2738] mb-1.5"
                  >
                    Default Bride Chat Greeting
                  </label>
                  <input
                    id="studio-whatsapp-greeting"
                    type="text"
                    required
                    maxLength={300}
                    value={waGreetingInput}
                    onChange={(e) => setWaGreetingInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FBF7F2] border border-[#C8A97E]/50 text-sm text-[#2A1520] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                  />
                </div>

                <div className="lg:col-span-3 flex items-center gap-2">
                  <button
                    type="submit"
                    disabled={waSaving}
                    className="flex-1 py-2.5 px-4 rounded-full bg-[#3B0D24] text-[#FBF7F2] text-xs font-semibold hover:bg-[#521433] disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {waSaving ? 'Saving...' : 'Save & Link'}
                  </button>
                  <a
                    href={buildStudioWhatsAppUrl(whatsappConfig)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2.5 px-3.5 rounded-full bg-[#FAF0E4] border border-[#C8A97E]/60 text-[#3B0D24] text-xs font-semibold hover:bg-[#F3E2CE] transition-colors whitespace-nowrap"
                  >
                    Test Link
                  </a>
                </div>
              </form>
            </section>

            {/* Muhurtham Double-Booking Alert Banner */}
            {conflictingDates.length > 0 && (
              <div
                role="alert"
                className="rounded-2xl bg-[#FFF8EB] border border-[#D97706]/40 px-5 py-4 flex items-start gap-3 text-sm text-[#78350F]"
              >
                <AlertTriangle className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">
                    Same-Day Muhurtham Overlap Detected
                  </p>
                  <p className="text-xs mt-1 leading-relaxed">
                    Multiple active enquiries share:{' '}
                    <span className="font-mono font-semibold tabular-nums">
                      {conflictingDates
                        .map(([date, count]) => `${date} (${count} brides)`)
                        .join(' · ')}
                    </span>
                    . Review timings before locking slots.
                  </p>
                </div>
              </div>
            )}

            {dataError && (
              <div
                role="alert"
                className="rounded-2xl bg-[#FDF2F2] border border-[#DC2626]/30 px-5 py-4 text-xs text-[#991B1B] break-words"
              >
                {dataError}
              </div>
            )}

            {/* Filter Tabs & Search Toolbar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#FAF0E4] border border-[#C8A97E]/35 overflow-x-auto">
                {(['All', ...ENQUIRY_STATUSES] as const).map((status) => {
                  const active = statusFilter === status;
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setStatusFilter(status)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#3B0D24] text-[#FFFDF9] shadow-sm'
                          : 'text-[#5C3D4B] hover:text-[#3B0D24]'
                      }`}
                    >
                      {status}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 text-[#8B6B3F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  placeholder="Search bride, phone, date, ref..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#FFFDF9] border border-[#C8A97E]/45 text-xs sm:text-sm text-[#2A1520] placeholder:text-[#9A818D] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                />
              </div>
            </div>

            {/* Linear/Stripe-Style Upcoming Wedding Dates Table */}
            <div className="rounded-2xl bg-[#FFFDF9] border border-[#C8A97E]/40 overflow-hidden shadow-sm">
              {dataLoading ? (
                <div className="p-12 text-center text-sm text-[#6B4D5B]">
                  Loading upcoming wedding calendar...
                </div>
              ) : filteredEnquiries.length === 0 ? (
                <div className="p-12 text-center">
                  <Calendar className="w-7 h-7 text-[#C8A97E] mx-auto mb-2.5" />
                  <p className="font-serif text-xl text-[#3B0D24]">
                    No enquiries match this view
                  </p>
                  <p className="text-xs text-[#6B4D5B] mt-1">
                    New bridal enquiries submitted from the studio website appear here instantly,
                    sorted by earliest wedding date.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#C8A97E]/30 bg-[#FAF0E4]/65 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6B4D5B]">
                        <th className="py-3.5 px-5">Wedding Date</th>
                        <th className="py-3.5 px-5">Bride &amp; Reference</th>
                        <th className="py-3.5 px-5">Package &amp; Venue</th>
                        <th className="py-3.5 px-5">Status</th>
                        <th className="py-3.5 px-5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#C8A97E]/20 text-sm">
                      {filteredEnquiries.map((item) => {
                        const hasOverlap =
                          item.status !== 'Completed' && (dateCounts[item.eventDate] || 0) > 1;
                        return (
                          <tr
                            key={item.id}
                            className={`transition-colors hover:bg-[#FBF7F2]/80 ${
                              hasOverlap ? 'bg-[#FFFBEB]/60' : ''
                            }`}
                          >
                            {/* Wedding Date */}
                            <td className="py-4 px-5 align-top whitespace-nowrap">
                              <div className="font-mono text-sm font-semibold text-[#3B0D24] tabular-nums">
                                {item.eventDate}
                              </div>
                              <div className="text-xs text-[#6B4D5B] mt-0.5">
                                {item.eventType}
                              </div>
                              {hasOverlap && (
                                <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#B45309]">
                                  <AlertTriangle className="w-3 h-3" />
                                  <span>{dateCounts[item.eventDate]} on this date</span>
                                </div>
                              )}
                            </td>

                            {/* Bride & Reference */}
                            <td className="py-4 px-5 align-top">
                              <div className="font-semibold text-[#2A1520]">
                                {item.brideName}
                              </div>
                              <div className="font-mono text-xs text-[#8B6B3F] tabular-nums mt-0.5">
                                {item.referenceId} · {item.whatsappPhone}
                              </div>
                              {item.notes && (
                                <p className="text-xs text-[#6B4D5B] mt-1.5 max-w-xs line-clamp-2">
                                  {item.notes}
                                </p>
                              )}
                            </td>

                            {/* Package & Venue */}
                            <td className="py-4 px-5 align-top">
                              <div className="font-medium text-[#3B0D24]">
                                {item.packageName}
                              </div>
                              <div className="text-xs text-[#6B4D5B] mt-0.5">
                                {item.venueType}
                                {item.venueLocation ? ` · ${item.venueLocation}` : ''}
                              </div>
                            </td>

                            {/* One-Click Status Controls */}
                            <td className="py-4 px-5 align-top">
                              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F5EDE4]">
                                {ENQUIRY_STATUSES.map((st) => {
                                  const isActive = item.status === st;
                                  return (
                                    <button
                                      key={st}
                                      type="button"
                                      disabled={updatingId === item.id}
                                      onClick={() => handleStatusChange(item.id, st)}
                                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                                        isActive
                                          ? st === 'Date Locked'
                                            ? 'bg-[#3B0D24] text-[#FFF5D6]'
                                            : st === 'Completed'
                                              ? 'bg-[#1E7E4A] text-white'
                                              : 'bg-[#9A7B4F] text-white'
                                          : 'text-[#5C3D4B] hover:text-[#3B0D24]'
                                      }`}
                                    >
                                      {st === 'Date Locked' && isActive ? (
                                        <span className="inline-flex items-center gap-1">
                                          <CheckCircle2 className="w-3 h-3" />
                                          {st}
                                        </span>
                                      ) : (
                                        st
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                            </td>

                            {/* Direct WhatsApp Bride Button */}
                            <td className="py-4 px-5 align-top text-right whitespace-nowrap">
                              <a
                                href={buildWhatsAppBrideUrl(item)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#1E7E4A] text-white text-xs font-semibold hover:bg-[#16653B] transition-colors"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>WhatsApp Bride</span>
                              </a>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </main>
  );
};
