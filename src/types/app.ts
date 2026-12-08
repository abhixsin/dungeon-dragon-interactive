export type NavSection =
  | 'home'
  | 'featured'
  | 'locations'
  | 'events'
  | 'rankings'
  | 'grid';

export interface PromoOffer {
  id: string;
  label: string;
  code: string;
  discountPercent: number;
  perk?: string;
}

export interface ShowtimeSlot {
  id: string;
  timeLabel: string;
  badge: string;
  seatsLeft: number;
}

export interface EventItem {
  id: string;
  slug: string;
  titleTop: string;
  titleBottom: string;
  hasAmpersand?: boolean;
  isSvgDragonLogo?: boolean;
  monthYear: string;
  dayNumber: string;
  venue: string;
  locationId: string;
  city: string;
  priceCoins: number;
  likes: number;
  stars: number;
  saves: number;
  promos: PromoOffer[];
  readyCount: number;
  accentColor: string;
  glowColor: string;
  artworkMode: 'dragon' | 'guardian' | 'null-void' | 'crimson-eclipse';
  description: string;
  durationLabel: string;
  ageRating: string;
  highlights: string[];
  showtimes: ShowtimeSlot[];
  tags: string[];
  nextEventId: string;
  nextEventLabel: string;
}

export interface BookedTicket {
  id: string;
  bookingRef: string;
  eventId: string;
  eventTitle: string;
  dateLabel: string;
  showtimeLabel: string;
  venue: string;
  seats: string[];
  quantity: number;
  promoApplied: string | null;
  totalPaid: number;
  status: 'active' | 'cancelled';
  bookedAt: string;
}

export interface WalletTransaction {
  id: string;
  type: 'booking' | 'refund' | 'topup' | 'welcome';
  label: string;
  amount: number;
  createdAt: string;
}

export interface EventReview {
  id: string;
  eventId: string;
  authorName: string;
  authorEmail: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface UserAccount {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  vipTier: string;
  ticketsCount: number;
  walletBalance: number;
  emailNotifications: boolean;
  likedEventIds: string[];
  starredEventIds: string[];
  savedEventIds: string[];
  claimedPromos: string[];
  bookedTickets: BookedTicket[];
  transactions: WalletTransaction[];
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  detail: string;
  time: string;
  unread: boolean;
}
