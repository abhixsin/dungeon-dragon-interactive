import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Bookmark,
  CheckCircle2,
  Coins,
  Download,
  KeyRound,
  LogOut,
  Mail,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Ticket,
  User,
  UserPlus,
  Wallet,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  cancelTicketForUser,
  persistUserUpdate,
  requestEmailOtp,
  signInQuickDemo,
  signInWithEmailPassword,
  signOutUser,
  signUpWithEmail,
  topUpWalletForUser,
  verifyEmailOtp,
} from '../services/authService';
import { EVENTS_DATA } from '../data/eventsData';
import type { BookedTicket, UserAccount } from '../types/app';
import { QrCodeSvg } from './QrCodeSvg';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserAccount | null;
  onUserChange: (user: UserAccount | null) => void;
  onSelectEvent?: (eventId: string) => void;
  avatarSrc: string;
  initialAccountTab?: 'passes' | 'wallet' | 'profile';
}

type AuthMode = 'signin' | 'otp' | 'signup';
type AccountTab = 'passes' | 'wallet' | 'profile';

export function AuthModal({
  isOpen,
  onClose,
  user,
  onUserChange,
  onSelectEvent,
  avatarSrc,
  initialAccountTab = 'passes',
}: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [accountTab, setAccountTab] = useState<AccountTab>(initialAccountTab);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [sentOtpPreview, setSentOtpPreview] = useState<{ email: string; code: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [editName, setEditName] = useState(user?.name ?? '');

  useEffect(() => {
    if (isOpen) {
      setAccountTab(initialAccountTab);
      setEditName(user?.name ?? '');
    }
  }, [isOpen, initialAccountTab, user?.name]);

  const resetMessages = () => setError(null);

  const handlePasswordSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    const res = signInWithEmailPassword(email, password);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    onUserChange(res.user);
    toast.success(`Welcome back, ${res.user.name}!`);
    onClose();
  };

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    const res = signUpWithEmail(name, email, password);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    onUserChange(res.user);
    toast.success(`Account created for ${res.user.email} — 3 VIP tickets & 65 coins added!`);
    onClose();
  };

  const handleRequestOtp = () => {
    resetMessages();
    const res = requestEmailOtp(email);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setSentOtpPreview({ email: res.email, code: res.code });
    toast.success(`6-digit login code sent to ${res.email}`);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    const res = verifyEmailOtp(email, otpCode);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    onUserChange(res.user);
    setSentOtpPreview(null);
    setOtpCode('');
    toast.success(
      res.isNew
        ? `Verified & created VIP account for ${res.user.email}!`
        : `Signed in via email code as ${res.user.name}!`
    );
    onClose();
  };

  const handleDemoSignIn = () => {
    const demoUser = signInQuickDemo();
    onUserChange(demoUser);
    toast.success(`Signed in as ${demoUser.email}`);
    onClose();
  };

  const handleSignOut = () => {
    signOutUser();
    onUserChange(null);
    toast.info('Signed out of your email session');
  };

  const handleCancelPass = (ticket: BookedTicket) => {
    if (!user) return;
    const updated = cancelTicketForUser(user, ticket.id);
    onUserChange(updated);
    toast.success(
      ticket.totalPaid > 0
        ? `Pass ${ticket.bookingRef} cancelled — ${ticket.totalPaid} coins refunded!`
        : `Pass ${ticket.bookingRef} cancelled.`
    );
  };

  const handleDownloadTicket = (ticket: BookedTicket) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="220" viewBox="0 0 520 220">
      <rect width="520" height="220" rx="24" fill="#141526"/>
      <rect x="16" y="16" width="488" height="188" rx="18" fill="none" stroke="#9122FF" stroke-width="2"/>
      <text x="36" y="54" fill="#D53831" font-family="sans-serif" font-size="14" font-weight="bold">C4 OFFICIAL VIP PASS · ${ticket.bookingRef}</text>
      <text x="36" y="92" fill="#FFFFFF" font-family="sans-serif" font-size="26" font-weight="bold">${ticket.eventTitle}</text>
      <text x="36" y="124" fill="#A1A3C7" font-family="sans-serif" font-size="14">${ticket.dateLabel} · ${ticket.showtimeLabel}</text>
      <text x="36" y="150" fill="#A1A3C7" font-family="sans-serif" font-size="14">${ticket.venue}</text>
      <text x="36" y="182" fill="#FFFFFF" font-family="sans-serif" font-size="15" font-weight="bold">Seats: ${ticket.seats.join(', ')} (${ticket.quantity}x)</text>
    </svg>`;
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${ticket.bookingRef}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Downloaded digital pass ${ticket.bookingRef}.svg`);
  };

  const handleTopUp = (coins: number) => {
    if (!user) return;
    const updated = topUpWalletForUser(user, coins);
    onUserChange(updated);
    toast.success(`Added +${coins} Coins to your wallet!`);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (editName.trim().length < 2) {
      toast.error('Display name must be at least 2 characters.');
      return;
    }
    const updated = persistUserUpdate({ ...user, name: editName.trim() });
    onUserChange(updated);
    toast.success('Profile preferences updated!');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Email Account and Passes"
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 18 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-[32px] border border-white/30 dark:border-white/15 bg-white/95 dark:bg-[#191a2e]/95 text-[#040202] dark:text-white shadow-2xl backdrop-blur-xl"
          >
            <div className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-[#9122FF]/25 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 h-56 w-56 rounded-full bg-[#D53831]/20 blur-3xl" />

            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/5 dark:bg-white/10 text-black/70 dark:text-white/80 hover:scale-110 transition-transform cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {user ? (
              <div className="relative p-6 sm:p-7 space-y-5">
                {/* Header */}
                <div className="flex items-center gap-4 pr-8">
                  <motion.div
                    initial={{ scale: 0.85, rotate: -6 }}
                    animate={{ scale: 1, rotate: 0 }}
                    className="relative h-16 w-16 shrink-0 rounded-full overflow-hidden ring-4 ring-[#9122FF]/30 shadow-lg"
                  >
                    <img src={avatarSrc} alt={user.name} className="h-full w-full object-cover" />
                  </motion.div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl font-bold truncate">{user.name}</h2>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#9122FF]/15 px-2.5 py-0.5 text-xs font-semibold text-[#9122FF] dark:text-[#c98aff]">
                        <Sparkles className="h-3 w-3" /> {user.vipTier}
                      </span>
                    </div>
                    <p className="text-sm text-[#8A8AAB] truncate">{user.email}</p>
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="rounded-2xl bg-[#F5F5FC] dark:bg-white/5 p-3 border border-black/5 dark:border-white/10">
                    <div className="flex items-center gap-1.5 text-[11px] text-[#8A8AAB]">
                      <Ticket className="h-3.5 w-3.5 text-[#D53831]" /> Passes
                    </div>
                    <div className="mt-1 text-xl font-bold">{user.ticketsCount}</div>
                  </div>
                  <div className="rounded-2xl bg-[#F5F5FC] dark:bg-white/5 p-3 border border-black/5 dark:border-white/10">
                    <div className="flex items-center gap-1.5 text-[11px] text-[#8A8AAB]">
                      <Wallet className="h-3.5 w-3.5 text-[#9122FF]" /> Coins
                    </div>
                    <div className="mt-1 text-xl font-bold">{user.walletBalance}</div>
                  </div>
                  <div className="rounded-2xl bg-[#F5F5FC] dark:bg-white/5 p-3 border border-black/5 dark:border-white/10">
                    <div className="flex items-center gap-1.5 text-[11px] text-[#8A8AAB]">
                      <Bookmark className="h-3.5 w-3.5 text-amber-500" /> Saved
                    </div>
                    <div className="mt-1 text-xl font-bold">{user.savedEventIds.length}</div>
                  </div>
                </div>

                {/* Tabs */}
                <div className="grid grid-cols-3 gap-1 rounded-2xl bg-[#F5F5FC] dark:bg-white/5 p-1">
                  {(
                    [
                      { id: 'passes', label: 'My Passes', icon: Ticket },
                      { id: 'wallet', label: 'Wallet', icon: Coins },
                      { id: 'profile', label: 'Profile', icon: User },
                    ] as const
                  ).map((t) => {
                    const Icon = t.icon;
                    const active = accountTab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setAccountTab(t.id)}
                        className={`relative flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold cursor-pointer ${
                          active
                            ? 'text-[#040202] dark:text-white'
                            : 'text-[#8A8AAB] hover:text-[#040202] dark:hover:text-white'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="accountTabPill"
                            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                            className="absolute inset-0 rounded-xl bg-white dark:bg-white/15 shadow-sm"
                          />
                        )}
                        <Icon className="relative z-10 h-3.5 w-3.5" />
                        <span className="relative z-10">{t.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* PASSES TAB */}
                {accountTab === 'passes' && (
                  <div className="space-y-3">
                    {user.bookedTickets.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-[#8A8AAB]/30 p-5 text-center text-sm text-[#8A8AAB]">
                        No digital passes yet. Tap the crimson ticket orb to book seats!
                      </div>
                    ) : (
                      <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
                        {user.bookedTickets.map((tkt) => {
                          const cancelled = tkt.status === 'cancelled';
                          return (
                            <div
                              key={tkt.id}
                              className={`flex items-center gap-3.5 rounded-2xl border p-3.5 ${
                                cancelled
                                  ? 'border-black/5 dark:border-white/5 bg-black/5 dark:bg-white/5 opacity-60'
                                  : 'border-black/8 dark:border-white/15 bg-[#F5F5FC] dark:bg-white/5'
                              }`}
                            >
                              <QrCodeSvg seed={tkt.bookingRef} size={62} />
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-bold text-sm truncate">
                                    {tkt.eventTitle}
                                  </span>
                                  <span
                                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                      cancelled
                                        ? 'bg-black/10 text-[#8A8AAB]'
                                        : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                    }`}
                                  >
                                    {cancelled ? 'Cancelled' : tkt.bookingRef}
                                  </span>
                                </div>
                                <div className="text-xs text-[#8A8AAB]">
                                  {tkt.dateLabel} · {tkt.showtimeLabel}
                                </div>
                                <div className="text-xs font-medium">
                                  Seats: <strong>{tkt.seats.join(', ')}</strong> · {tkt.venue}
                                </div>

                                {!cancelled && (
                                  <div className="flex items-center gap-2 pt-1">
                                    <button
                                      type="button"
                                      onClick={() => handleDownloadTicket(tkt)}
                                      className="inline-flex items-center gap-1 rounded-full bg-white dark:bg-white/10 px-2.5 py-1 text-[11px] font-semibold hover:bg-[#9122FF] hover:text-white transition-colors cursor-pointer"
                                    >
                                      <Download className="h-3 w-3" /> Save Pass
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleCancelPass(tkt)}
                                      className="inline-flex items-center gap-1 rounded-full bg-[#D53831]/10 px-2.5 py-1 text-[11px] font-semibold text-[#D53831] hover:bg-[#D53831] hover:text-white transition-colors cursor-pointer"
                                    >
                                      <RotateCcw className="h-3 w-3" /> Cancel &amp; Refund
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* WALLET TAB */}
                {accountTab === 'wallet' && (
                  <div className="space-y-4">
                    <div className="rounded-2xl bg-[#F5F5FC] dark:bg-white/5 p-3.5 space-y-2.5 border border-black/5 dark:border-white/10">
                      <div className="flex items-center justify-between text-xs font-semibold text-[#8A8AAB]">
                        <span>Instant Coin Top-Up</span>
                        <span>Balance: {user.walletBalance} Coins</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {[25, 50, 100].map((amt) => (
                          <motion.button
                            key={amt}
                            type="button"
                            whileHover={{ scale: 1.04 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleTopUp(amt)}
                            className="flex items-center justify-center gap-1 rounded-xl bg-white dark:bg-white/10 py-2.5 text-xs font-bold shadow-sm hover:bg-[#9122FF] hover:text-white transition-colors cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" /> {amt} Coins
                          </motion.button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#8A8AAB]">
                        Transaction Ledger
                      </h3>
                      <div className="max-h-44 space-y-2 overflow-y-auto pr-1">
                        {user.transactions.map((tx) => (
                          <div
                            key={tx.id}
                            className="flex items-center justify-between rounded-xl bg-[#F5F5FC] dark:bg-white/5 px-3 py-2 text-xs"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              {tx.amount >= 0 ? (
                                <ArrowDownLeft className="h-4 w-4 text-emerald-500 shrink-0" />
                              ) : (
                                <ArrowUpRight className="h-4 w-4 text-[#D53831] shrink-0" />
                              )}
                              <span className="truncate font-medium">{tx.label}</span>
                            </div>
                            <span
                              className={`font-bold shrink-0 ${
                                tx.amount >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-[#D53831]'
                              }`}
                            >
                              {tx.amount >= 0 ? `+${tx.amount}` : tx.amount}c
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* PROFILE TAB */}
                {accountTab === 'profile' && (
                  <div className="space-y-4">
                    <form onSubmit={handleSaveProfile} className="space-y-3">
                      <div>
                        <label className="block text-xs font-semibold mb-1 text-[#8A8AAB]">
                          Display Name
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="flex-1 rounded-xl border border-black/10 dark:border-white/15 bg-[#F5F5FC] dark:bg-white/5 px-3.5 py-2 text-sm outline-none focus:ring-2 focus:ring-[#9122FF]"
                          />
                          <button
                            type="submit"
                            className="rounded-xl bg-[#9122FF] px-4 py-2 text-xs font-semibold text-white cursor-pointer hover:opacity-90"
                          >
                            Save
                          </button>
                        </div>
                      </div>

                      <label className="flex items-center justify-between rounded-2xl bg-[#F5F5FC] dark:bg-white/5 px-3.5 py-2.5 text-xs cursor-pointer">
                        <span className="font-medium">Email showtime &amp; promo alerts</span>
                        <input
                          type="checkbox"
                          checked={user.emailNotifications}
                          onChange={(e) => {
                            const updated = persistUserUpdate({
                              ...user,
                              emailNotifications: e.target.checked,
                            });
                            onUserChange(updated);
                            toast.info(
                              e.target.checked
                                ? 'Email alerts enabled'
                                : 'Email alerts paused'
                            );
                          }}
                          className="h-4 w-4 accent-[#9122FF]"
                        />
                      </label>
                    </form>

                    {user.savedEventIds.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="text-xs font-bold uppercase tracking-wider text-[#8A8AAB]">
                          Saved Collection
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {user.savedEventIds.map((evId) => {
                            const ev = EVENTS_DATA.find((item) => item.id === evId);
                            if (!ev) return null;
                            return (
                              <button
                                key={evId}
                                type="button"
                                onClick={() => {
                                  onSelectEvent?.(evId);
                                  onClose();
                                }}
                                className="rounded-full bg-[#9122FF]/12 px-3 py-1.5 text-xs font-semibold text-[#9122FF] dark:text-[#c78bff] hover:bg-[#9122FF] hover:text-white transition-colors cursor-pointer"
                              >
                                {ev.titleTop} {ev.titleBottom}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="w-full flex items-center justify-center gap-2 rounded-2xl bg-[#040202] dark:bg-white text-white dark:text-[#040202] py-3 text-sm font-semibold hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="relative p-6 sm:p-7 space-y-5">
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#9122FF]/10 px-3 py-1 text-xs font-semibold text-[#9122FF] dark:text-[#c78bff]">
                    <ShieldCheck className="h-3.5 w-3.5" /> Email VIP Pass Access
                  </span>
                  <h2 className="text-2xl font-bold tracking-tight">
                    {mode === 'signin'
                      ? 'Sign in with Email'
                      : mode === 'otp'
                        ? 'Instant Email Code'
                        : 'Create Email Account'}
                  </h2>
                  <p className="text-sm text-[#8A8AAB]">
                    Sync your QR passes, wallet coins, reviews &amp; VIP II perks across sessions.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-1 rounded-2xl bg-[#F5F5FC] dark:bg-white/5 p-1">
                  {(
                    [
                      { id: 'signin', label: 'Password', icon: KeyRound },
                      { id: 'otp', label: 'Email Code', icon: Mail },
                      { id: 'signup', label: 'Sign Up', icon: UserPlus },
                    ] as const
                  ).map((tab) => {
                    const Icon = tab.icon;
                    const active = mode === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setMode(tab.id);
                          resetMessages();
                        }}
                        className={`relative flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'text-[#040202] dark:text-white'
                            : 'text-[#8A8AAB] hover:text-[#040202] dark:hover:text-white'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="authModePill"
                            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                            className="absolute inset-0 rounded-xl bg-white dark:bg-white/15 shadow-sm"
                          />
                        )}
                        <Icon className="relative z-10 h-3.5 w-3.5" />
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-2xl bg-[#D53831]/10 border border-[#D53831]/30 px-3.5 py-2.5 text-xs font-medium text-[#D53831]"
                  >
                    {error}
                  </motion.div>
                )}

                {mode === 'signin' && (
                  <form onSubmit={handlePasswordSignIn} className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5 text-[#8A8AAB]">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-2xl border border-black/10 dark:border-white/15 bg-[#F5F5FC] dark:bg-white/5 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#9122FF]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5 text-[#8A8AAB]">
                        Password
                      </label>
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full rounded-2xl border border-black/10 dark:border-white/15 bg-[#F5F5FC] dark:bg-white/5 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#9122FF]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full rounded-2xl bg-[#040202] dark:bg-white text-white dark:text-[#040202] py-3 text-sm font-semibold hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer shadow-lg"
                    >
                      Sign In with Email
                    </button>
                  </form>
                )}

                {mode === 'otp' && (
                  <form onSubmit={handleVerifyOtp} className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5 text-[#8A8AAB]">
                        Email Address
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="flex-1 rounded-2xl border border-black/10 dark:border-white/15 bg-[#F5F5FC] dark:bg-white/5 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#9122FF]"
                        />
                        <button
                          type="button"
                          onClick={handleRequestOtp}
                          className="shrink-0 rounded-2xl bg-[#9122FF] px-4 py-3 text-xs font-semibold text-white hover:bg-[#7e19e5] active:scale-95 transition-all cursor-pointer"
                        >
                          Send Code
                        </button>
                      </div>
                    </div>

                    {sentOtpPreview && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="rounded-2xl border border-[#9122FF]/30 bg-[#9122FF]/10 p-3 text-xs space-y-1.5"
                      >
                        <div className="flex items-center justify-between font-semibold text-[#9122FF] dark:text-[#cf98ff]">
                          <span className="flex items-center gap-1.5">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Inbox Preview ({sentOtpPreview.email})
                          </span>
                          <button
                            type="button"
                            onClick={() => setOtpCode(sentOtpPreview.code)}
                            className="underline cursor-pointer"
                          >
                            Auto-fill
                          </button>
                        </div>
                        <p className="text-[#040202]/80 dark:text-white/80">
                          Your C4 verification code is{' '}
                          <strong className="font-mono text-sm tracking-widest">
                            {sentOtpPreview.code}
                          </strong>
                        </p>
                      </motion.div>
                    )}

                    <div>
                      <label className="block text-xs font-semibold mb-1.5 text-[#8A8AAB]">
                        6-Digit Verification Code
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        required
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="123456"
                        className="w-full rounded-2xl border border-black/10 dark:border-white/15 bg-[#F5F5FC] dark:bg-white/5 px-4 py-3 text-center font-mono text-lg tracking-[0.35em] outline-none focus:ring-2 focus:ring-[#9122FF]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full rounded-2xl bg-[#040202] dark:bg-white text-white dark:text-[#040202] py-3 text-sm font-semibold hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer shadow-lg"
                    >
                      Verify &amp; Enter Arena
                    </button>
                  </form>
                )}

                {mode === 'signup' && (
                  <form onSubmit={handleSignUp} className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold mb-1 text-[#8A8AAB]">
                        Display Name
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Kai Takahashi"
                        className="w-full rounded-2xl border border-black/10 dark:border-white/15 bg-[#F5F5FC] dark:bg-white/5 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#9122FF]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1 text-[#8A8AAB]">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-2xl border border-black/10 dark:border-white/15 bg-[#F5F5FC] dark:bg-white/5 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#9122FF]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1 text-[#8A8AAB]">
                        Password (6+ chars)
                      </label>
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Create a password"
                        className="w-full rounded-2xl border border-black/10 dark:border-white/15 bg-[#F5F5FC] dark:bg-white/5 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#9122FF]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full rounded-2xl bg-[#D53831] text-white py-3 text-sm font-semibold hover:bg-[#be2f28] active:scale-[0.98] transition-all cursor-pointer shadow-lg"
                    >
                      Create VIP Email Account
                    </button>
                  </form>
                )}

                <div className="pt-2 border-t border-black/10 dark:border-white/10 flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#8A8AAB]">Just exploring?</span>
                  <button
                    type="button"
                    onClick={handleDemoSignIn}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F5FC] dark:bg-white/10 px-3.5 py-1.5 font-semibold hover:bg-[#9122FF]/15 hover:text-[#9122FF] transition-colors cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#9122FF]" />
                    Instant Demo (`explorer@c4dragon.io`)
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
