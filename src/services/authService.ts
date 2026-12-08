import { INITIAL_REVIEWS } from '../data/eventsData';
import type {
  BookedTicket,
  EventReview,
  UserAccount,
  WalletTransaction,
} from '../types/app';

const USERS_STORAGE_KEY = 'c4_dragon_users_v2';
const SESSION_STORAGE_KEY = 'c4_dragon_session_v2';
const OTP_STORAGE_KEY = 'c4_dragon_otp_v2';
const REVIEWS_STORAGE_KEY = 'c4_dragon_reviews_v2';

function hashPassword(password: string): string {
  let hash = 5381;
  for (let i = 0; i < password.length; i++) {
    hash = (hash * 33) ^ password.charCodeAt(i);
  }
  return `h_${(hash >>> 0).toString(16)}`;
}

function getDefaultDemoAccount(): UserAccount {
  const now = new Date().toISOString();
  return {
    id: 'user-demo-vip',
    email: 'explorer@c4dragon.io',
    name: 'Kai Takahashi',
    passwordHash: hashPassword('dragon2024'),
    vipTier: 'VIP II',
    ticketsCount: 3,
    walletBalance: 65,
    emailNotifications: true,
    likedEventIds: [],
    starredEventIds: [],
    savedEventIds: ['dungeon-dragon'],
    claimedPromos: [],
    bookedTickets: [
      {
        id: 'tkt-seed-1',
        bookingRef: 'C4-OCT02-VIP',
        eventId: 'dungeon-dragon',
        eventTitle: 'Dungeon & Dragon',
        dateLabel: 'Oct, 2024 · 02',
        showtimeLabel: '20:30 Prime',
        venue: 'C4 Dome · Hall A',
        seats: ['A4', 'B1', 'B2'],
        quantity: 3,
        promoApplied: 'VIP Welcome',
        totalPaid: 0,
        status: 'active',
        bookedAt: now,
      },
    ],
    transactions: [
      {
        id: 'tx-welcome',
        type: 'welcome',
        label: 'VIP II Welcome Coin Grant',
        amount: 65,
        createdAt: now,
      },
    ],
    createdAt: now,
  };
}

function normalizeUser(user: UserAccount): UserAccount {
  return {
    ...user,
    emailNotifications: user.emailNotifications ?? true,
    transactions: Array.isArray(user.transactions) ? user.transactions : [],
    bookedTickets: (user.bookedTickets ?? []).map((t) => ({
      ...t,
      bookingRef: t.bookingRef ?? `C4-${t.id.slice(-4).toUpperCase()}`,
      showtimeLabel: t.showtimeLabel ?? '20:30 Prime',
      status: t.status ?? 'active',
    })),
  };
}

export function loadAllUsers(): UserAccount[] {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) {
      const seed = [getDefaultDemoAccount()];
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as UserAccount[];
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed.map(normalizeUser)
      : [getDefaultDemoAccount()];
  } catch {
    return [getDefaultDemoAccount()];
  }
}

function saveAllUsers(users: UserAccount[]): void {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

export function getCurrentUser(): UserAccount | null {
  try {
    const activeEmail = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!activeEmail) return null;
    const users = loadAllUsers();
    return users.find((u) => u.email.toLowerCase() === activeEmail.toLowerCase()) ?? null;
  } catch {
    return null;
  }
}

export function persistUserUpdate(updated: UserAccount): UserAccount {
  const normalized = normalizeUser(updated);
  const users = loadAllUsers();
  const idx = users.findIndex((u) => u.id === normalized.id);
  if (idx >= 0) {
    users[idx] = normalized;
  } else {
    users.push(normalized);
  }
  saveAllUsers(users);
  return normalized;
}

export function signInWithEmailPassword(
  email: string,
  password: string
): { ok: true; user: UserAccount } | { ok: false; error: string } {
  const normalized = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (!password || password.length < 4) {
    return { ok: false, error: 'Password must be at least 4 characters.' };
  }

  const users = loadAllUsers();
  const found = users.find((u) => u.email.toLowerCase() === normalized);
  if (!found) {
    return {
      ok: false,
      error: 'No account found for that email. Try Sign Up or Email Code login.',
    };
  }
  if (found.passwordHash !== hashPassword(password)) {
    return { ok: false, error: 'Incorrect password. Try again or use Email Code login.' };
  }

  localStorage.setItem(SESSION_STORAGE_KEY, found.email);
  return { ok: true, user: found };
}

export function signUpWithEmail(
  name: string,
  email: string,
  password: string
): { ok: true; user: UserAccount } | { ok: false; error: string } {
  const cleanName = name.trim();
  const normalized = email.trim().toLowerCase();

  if (cleanName.length < 2) {
    return { ok: false, error: 'Please enter your display name (2+ characters).' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (password.length < 6) {
    return { ok: false, error: 'Password must be at least 6 characters.' };
  }

  const users = loadAllUsers();
  if (users.some((u) => u.email.toLowerCase() === normalized)) {
    return { ok: false, error: 'This email is already registered. Please sign in instead.' };
  }

  const now = new Date().toISOString();
  const newUser: UserAccount = {
    id: `user-${Date.now()}`,
    email: normalized,
    name: cleanName,
    passwordHash: hashPassword(password),
    vipTier: 'VIP II',
    ticketsCount: 3,
    walletBalance: 65,
    emailNotifications: true,
    likedEventIds: [],
    starredEventIds: [],
    savedEventIds: [],
    claimedPromos: [],
    bookedTickets: [],
    transactions: [
      {
        id: `tx-${Date.now()}`,
        type: 'welcome',
        label: 'New VIP Email Member Grant',
        amount: 65,
        createdAt: now,
      },
    ],
    createdAt: now,
  };

  users.push(newUser);
  saveAllUsers(users);
  localStorage.setItem(SESSION_STORAGE_KEY, newUser.email);
  return { ok: true, user: newUser };
}

export function requestEmailOtp(
  email: string
): { ok: true; code: string; email: string } | { ok: false; error: string } {
  const normalized = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }

  const code = String(Math.floor(100000 + Math.random() * 900000));
  const payload = {
    email: normalized,
    code,
    expiresAt: Date.now() + 5 * 60 * 1000,
  };
  localStorage.setItem(OTP_STORAGE_KEY, JSON.stringify(payload));
  return { ok: true, code, email: normalized };
}

export function verifyEmailOtp(
  email: string,
  code: string
): { ok: true; user: UserAccount; isNew: boolean } | { ok: false; error: string } {
  const normalized = email.trim().toLowerCase();
  try {
    const raw = localStorage.getItem(OTP_STORAGE_KEY);
    if (!raw) {
      return { ok: false, error: 'Please request a verification code first.' };
    }
    const stored = JSON.parse(raw) as { email: string; code: string; expiresAt: number };
    if (stored.email !== normalized) {
      return { ok: false, error: 'Code was issued for a different email.' };
    }
    if (Date.now() > stored.expiresAt) {
      return { ok: false, error: 'Verification code expired. Request a new one.' };
    }
    if (stored.code !== code.trim()) {
      return { ok: false, error: 'Invalid 6-digit verification code.' };
    }

    localStorage.removeItem(OTP_STORAGE_KEY);

    const users = loadAllUsers();
    const existing = users.find((u) => u.email.toLowerCase() === normalized);
    if (existing) {
      localStorage.setItem(SESSION_STORAGE_KEY, existing.email);
      return { ok: true, user: existing, isNew: false };
    }

    const derivedName = normalized
      .split('@')[0]
      .replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());

    const now = new Date().toISOString();
    const created: UserAccount = {
      id: `user-${Date.now()}`,
      email: normalized,
      name: derivedName || 'VIP Explorer',
      passwordHash: hashPassword(code),
      vipTier: 'VIP II',
      ticketsCount: 3,
      walletBalance: 65,
      emailNotifications: true,
      likedEventIds: [],
      starredEventIds: [],
      savedEventIds: [],
      claimedPromos: [],
      bookedTickets: [],
      transactions: [
        {
          id: `tx-${Date.now()}`,
          type: 'welcome',
          label: 'VIP II Email Code Signup Bonus',
          amount: 65,
          createdAt: now,
        },
      ],
      createdAt: now,
    };
    users.push(created);
    saveAllUsers(users);
    localStorage.setItem(SESSION_STORAGE_KEY, created.email);
    return { ok: true, user: created, isNew: true };
  } catch {
    return { ok: false, error: 'Could not verify code. Please try again.' };
  }
}

export function signInQuickDemo(): UserAccount {
  const users = loadAllUsers();
  const demo = users[0] ?? getDefaultDemoAccount();
  if (!users.some((u) => u.id === demo.id)) {
    saveAllUsers([demo, ...users]);
  }
  localStorage.setItem(SESSION_STORAGE_KEY, demo.email);
  return demo;
}

export function signOutUser(): void {
  localStorage.removeItem(SESSION_STORAGE_KEY);
}

export function bookTicketsForUser(
  user: UserAccount,
  booking: Omit<BookedTicket, 'id' | 'bookedAt' | 'bookingRef' | 'status'>
): { ok: true; user: UserAccount; ticket: BookedTicket } | { ok: false; error: string } {
  if (user.walletBalance < booking.totalPaid) {
    return {
      ok: false,
      error: `Insufficient wallet coins (${user.walletBalance} available, ${booking.totalPaid} required). Top up in Wallet first!`,
    };
  }

  const now = new Date().toISOString();
  const ref = `C4-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${booking.seats[0] ?? 'VIP'}`;
  const newTicket: BookedTicket = {
    ...booking,
    id: `tkt-${Date.now()}`,
    bookingRef: ref,
    status: 'active',
    bookedAt: now,
  };

  const tx: WalletTransaction = {
    id: `tx-${Date.now()}`,
    type: 'booking',
    label: `${booking.eventTitle} (${booking.seats.join(', ')})`,
    amount: -booking.totalPaid,
    createdAt: now,
  };

  const updated: UserAccount = {
    ...user,
    ticketsCount: user.ticketsCount + booking.quantity,
    walletBalance: user.walletBalance - booking.totalPaid,
    bookedTickets: [newTicket, ...user.bookedTickets],
    transactions: [tx, ...user.transactions],
  };

  return { ok: true, user: persistUserUpdate(updated), ticket: newTicket };
}

export function cancelTicketForUser(
  user: UserAccount,
  ticketId: string
): UserAccount {
  const target = user.bookedTickets.find((t) => t.id === ticketId && t.status === 'active');
  if (!target) return user;

  const now = new Date().toISOString();
  const tx: WalletTransaction = {
    id: `tx-ref-${Date.now()}`,
    type: 'refund',
    label: `Refund: ${target.eventTitle} (${target.bookingRef})`,
    amount: target.totalPaid,
    createdAt: now,
  };

  const updated: UserAccount = {
    ...user,
    ticketsCount: Math.max(0, user.ticketsCount - target.quantity),
    walletBalance: user.walletBalance + target.totalPaid,
    bookedTickets: user.bookedTickets.map((t) =>
      t.id === ticketId ? { ...t, status: 'cancelled' } : t
    ),
    transactions: [tx, ...user.transactions],
  };

  return persistUserUpdate(updated);
}

export function topUpWalletForUser(
  user: UserAccount,
  coins: number
): UserAccount {
  const now = new Date().toISOString();
  const tx: WalletTransaction = {
    id: `tx-top-${Date.now()}`,
    type: 'topup',
    label: `Wallet Top-Up (+${coins} Coins)`,
    amount: coins,
    createdAt: now,
  };

  return persistUserUpdate({
    ...user,
    walletBalance: user.walletBalance + coins,
    transactions: [tx, ...user.transactions],
  });
}

export function loadEventReviews(): EventReview[] {
  try {
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(INITIAL_REVIEWS));
      return INITIAL_REVIEWS;
    }
    const parsed = JSON.parse(raw) as EventReview[];
    return Array.isArray(parsed) ? parsed : INITIAL_REVIEWS;
  } catch {
    return INITIAL_REVIEWS;
  }
}

export function addEventReview(
  review: Omit<EventReview, 'id' | 'createdAt'>
): EventReview[] {
  const existing = loadEventReviews();
  const next: EventReview = {
    ...review,
    id: `rev-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  const updated = [next, ...existing];
  localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(updated));
  return updated;
}
