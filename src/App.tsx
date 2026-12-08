import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  Bell,
  CheckCheck,
  Info,
  LogIn,
  Mail,
  Moon,
  Search,
  Star,
  Sun,
} from 'lucide-react';
import { Toaster, toast } from 'sonner';

import dragonHeroImg from './assets/dragon-hero.png';
import guardianArtImg from './assets/guardian-art.png';
import nullHeroImg from './assets/null-hero.jpg';
import eclipseHeroImg from './assets/eclipse-hero.jpg';
import avatarProfileImg from './assets/avatar-profile.png';

import {
  BriefcaseIcon,
  C4Logo,
  DirectArrowIcon,
  GridIcon,
  HomeIcon,
  LocationIcon,
  MagicStarIcon,
  NotificationBellIcon,
  PlayPointerTriangle,
  RankingIcon,
  TicketOutlineIcon,
  WalletOutlineIcon,
} from './components/FigmaIcons';
import { HeroArtwork } from './components/HeroArtwork';
import { PromoCard } from './components/PromoCard';
import { GlassTitleCard } from './components/GlassTitleCard';
import { AuthModal } from './components/AuthModal';
import { TicketBookingModal } from './components/TicketBookingModal';
import { EventDetailsDrawer } from './components/EventDetailsDrawer';
import { SearchModal } from './components/SearchModal';
import { SubViews } from './components/SubViews';
import { EVENTS_DATA, INITIAL_NOTIFICATIONS } from './data/eventsData';
import {
  addEventReview,
  getCurrentUser,
  loadEventReviews,
  persistUserUpdate,
} from './services/authService';
import type {
  AppNotification,
  EventReview,
  NavSection,
  PromoOffer,
  UserAccount,
} from './types/app';

const THEME_STORAGE_KEY = 'c4_dragon_theme_v1';

export default function App() {
  const [user, setUser] = useState<UserAccount | null>(() => getCurrentUser());
  const [reviews, setReviews] = useState<EventReview[]>(() => loadEventReviews());
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });
  const [activeSection, setActiveSection] = useState<NavSection>('featured');
  const [activeEventId, setActiveEventId] = useState<string>(EVENTS_DATA[0].id);

  // Guest fallback interaction state when not logged in
  const [guestLikes, setGuestLikes] = useState<string[]>([]);
  const [guestStars, setGuestStars] = useState<string[]>([]);
  const [guestSaves, setGuestSaves] = useState<string[]>([]);
  const [guestPromos, setGuestPromos] = useState<string[]>([]);

  const [notifications, setNotifications] = useState<AppNotification[]>(
    INITIAL_NOTIFICATIONS
  );
  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialTab, setAuthInitialTab] = useState<'passes' | 'wallet' | 'profile'>('passes');
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingShowtimeId, setBookingShowtimeId] = useState<string | null>(null);
  const [detailsDrawerOpen, setDetailsDrawerOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [selectedPromoCode, setSelectedPromoCode] = useState<string | null>(null);

  const activeEvent = useMemo(
    () => EVENTS_DATA.find((e) => e.id === activeEventId) ?? EVENTS_DATA[0],
    [activeEventId]
  );

  const activeArtworkSrc =
    activeEvent.artworkMode === 'dragon'
      ? dragonHeroImg
      : activeEvent.artworkMode === 'guardian'
        ? guardianArtImg
        : activeEvent.artworkMode === 'null-void'
          ? nullHeroImg
          : eclipseHeroImg;

  const activeEventReviews = useMemo(
    () => reviews.filter((r) => r.eventId === activeEvent.id),
    [reviews, activeEvent.id]
  );

  const activeAvgRating = useMemo(() => {
    if (activeEventReviews.length === 0) return '4.9';
    const avg =
      activeEventReviews.reduce((s, r) => s + r.rating, 0) /
      activeEventReviews.length;
    return avg.toFixed(1);
  }, [activeEventReviews]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDarkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDarkMode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
        return;
      }
      if (authModalOpen || bookingModalOpen || detailsDrawerOpen || searchModalOpen) {
        if (e.key === 'Escape') {
          setShowNotifPanel(false);
          setSearchModalOpen(false);
          setDetailsDrawerOpen(false);
        }
        return;
      }
      if (e.key === 'ArrowRight') {
        setActiveEventId(activeEvent.nextEventId);
        setActiveSection('featured');
      } else if (e.key === 'ArrowLeft') {
        const idx = EVENTS_DATA.findIndex((ev) => ev.id === activeEvent.id);
        const prev = EVENTS_DATA[(idx - 1 + EVENTS_DATA.length) % EVENTS_DATA.length];
        setActiveEventId(prev.id);
        setActiveSection('featured');
      } else if (e.key === 'Escape') {
        setShowNotifPanel(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeEvent, authModalOpen, bookingModalOpen, detailsDrawerOpen, searchModalOpen]);

  const likedIds = user ? user.likedEventIds : guestLikes;
  const starredIds = user ? user.starredEventIds : guestStars;
  const savedIds = user ? user.savedEventIds : guestSaves;
  const claimedPromos = user ? user.claimedPromos : guestPromos;

  const isLiked = likedIds.includes(activeEvent.id);
  const isStarred = starredIds.includes(activeEvent.id);
  const isSaved = savedIds.includes(activeEvent.id);
  const unreadCount = notifications.filter((n) => n.unread).length;

  const toggleTheme = () => {
    const next = !isDarkMode;
    setIsDarkMode(next);
    toast.success(`Switched to ${next ? 'Dark' : 'Light'} mode`);
  };

  const openAccountHub = (tab: 'passes' | 'wallet' | 'profile') => {
    setAuthInitialTab(tab);
    setAuthModalOpen(true);
  };

  const toggleUserArrayField = (
    field: 'likedEventIds' | 'starredEventIds' | 'savedEventIds',
    guestSetter: React.Dispatch<React.SetStateAction<string[]>>,
    eventId: string,
    addedMsg: string,
    removedMsg: string
  ) => {
    const currentList = user
      ? user[field]
      : field === 'likedEventIds'
        ? guestLikes
        : field === 'starredEventIds'
          ? guestStars
          : guestSaves;
    const exists = currentList.includes(eventId);
    const updatedList = exists
      ? currentList.filter((id) => id !== eventId)
      : [...currentList, eventId];

    if (user) {
      const updatedUser = persistUserUpdate({ ...user, [field]: updatedList });
      setUser(updatedUser);
    } else {
      guestSetter(updatedList);
    }

    if (exists) {
      toast.info(removedMsg);
    } else {
      toast.success(addedMsg);
    }
  };

  const handleClaimPromo = async (promo: PromoOffer) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(promo.code);
      }
    } catch {
      // Clipboard may be restricted in sandboxed frames; still apply promo
    }

    setSelectedPromoCode(promo.code);
    if (!claimedPromos.includes(promo.code)) {
      const nextPromos = [...claimedPromos, promo.code];
      if (user) {
        setUser(persistUserUpdate({ ...user, claimedPromos: nextPromos }));
      } else {
        setGuestPromos(nextPromos);
      }
    }

    toast.success(`Promo "${promo.label}" (${promo.code}) applied & ready for checkout!`);
  };

  const handleBackToHome = () => {
    setActiveSection('featured');
    setActiveEventId(EVENTS_DATA[0].id);
    toast.info('Back to Home · Dungeon & Dragon');
  };

  const handleNextEvent = () => {
    const nextEv = EVENTS_DATA.find((e) => e.id === activeEvent.nextEventId) ?? EVENTS_DATA[0];
    setActiveEventId(nextEv.id);
    setActiveSection('featured');
    toast.info(`Now showcasing: ${nextEv.titleTop} ${nextEv.titleBottom}`);
  };

  const handleNavClick = (section: NavSection) => {
    setActiveSection(section);
    if (section === 'home') {
      setActiveEventId(EVENTS_DATA[0].id);
    }
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    toast.success('All notifications marked as read');
  };

  const handleAddReview = (rating: number, comment: string) => {
    if (!user) return;
    const nextReviews = addEventReview({
      eventId: activeEvent.id,
      authorName: user.name,
      authorEmail: user.email,
      rating,
      comment,
    });
    setReviews(nextReviews);
  };

  const primaryNavItems: {
    id: NavSection;
    label: string;
    Icon: typeof HomeIcon;
  }[] = [
    { id: 'home', label: 'Home', Icon: HomeIcon },
    { id: 'featured', label: 'Featured', Icon: MagicStarIcon },
    { id: 'locations', label: 'Locations', Icon: LocationIcon },
    { id: 'events', label: 'Events', Icon: BriefcaseIcon },
  ];

  const mobileDockItems: {
    id: NavSection;
    label: string;
    Icon: typeof HomeIcon;
  }[] = [
    { id: 'home', label: 'Home', Icon: HomeIcon },
    { id: 'featured', label: 'Featured', Icon: MagicStarIcon },
    { id: 'locations', label: 'Venues', Icon: LocationIcon },
    { id: 'events', label: 'Events', Icon: BriefcaseIcon },
    { id: 'rankings', label: 'Ranks', Icon: RankingIcon },
    { id: 'grid', label: 'Grid', Icon: GridIcon },
  ];

  const isHeroView = activeSection === 'home' || activeSection === 'featured';

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`min-h-screen w-full transition-colors duration-500 ${
          isDarkMode
            ? 'bg-gradient-to-br from-[#0b0c16] via-[#121426] to-[#0a0c14] text-white'
            : 'bg-gradient-to-br from-[#f3eeff] via-[#edf3ff] to-[#f8f5ff] text-[#040202]'
        }`}
      >
        <Toaster position="top-center" richColors />

        {/* ========================= DESKTOP & WIDE SCREEN LAYOUT (lg+) ========================= */}
        <div className="hidden lg:flex min-h-screen w-full items-center justify-center p-4 xl:p-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex w-full max-w-[1400px] h-[min(92vh,937px)] min-h-[690px] overflow-hidden rounded-tl-[64px] rounded-bl-[64px] rounded-tr-[76px] rounded-br-[76px] xl:rounded-tl-[80px] xl:rounded-bl-[80px] xl:rounded-tr-[96px] xl:rounded-br-[96px] bg-[#f5f5fc] dark:bg-[#141526] border-2 border-[#f5f5fc] dark:border-white/10 shadow-[0_32px_90px_rgba(24,25,60,0.18)] dark:shadow-[0_32px_90px_rgba(0,0,0,0.65)] p-2.5 gap-2.5"
          >
            {/* LEFT CURVILINEAR SIDEBAR */}
            <aside className="relative z-20 flex w-[112px] xl:w-[136px] shrink-0 flex-col items-center justify-between py-5 xl:py-7">
              <motion.button
                type="button"
                whileHover={{ scale: 1.08, rotate: -3 }}
                whileTap={{ scale: 0.94 }}
                onClick={handleBackToHome}
                aria-label="C4 Home"
                className="text-[#040202] dark:text-white cursor-pointer"
              >
                <C4Logo className="w-12 h-9 xl:w-14 xl:h-11" />
              </motion.button>

              <nav aria-label="Main navigation" className="flex flex-col items-center gap-1.5 w-full">
                {primaryNavItems.map(({ id, label, Icon }) => {
                  const active = activeSection === id;
                  return (
                    <motion.button
                      key={id}
                      type="button"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.92 }}
                      onClick={() => handleNavClick(id)}
                      aria-label={label}
                      title={label}
                      className={`relative flex h-12 w-12 xl:h-14 xl:w-14 items-center justify-center rounded-full transition-colors cursor-pointer ${
                        active
                          ? 'text-[#D53831]'
                          : 'text-[#8A8AAB] hover:text-[#040202] dark:hover:text-white'
                      }`}
                    >
                      <Icon className="h-6 w-6" />
                      {active && (
                        <motion.span
                          layoutId="desktopNavBar"
                          transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                          className="absolute -right-[22px] xl:-right-[30px] h-7 w-1 rounded-full bg-[#D53831]"
                        />
                      )}
                    </motion.button>
                  );
                })}
              </nav>

              {/* Floating Profile & Rankings Pill */}
              <motion.div
                whileHover={{ y: -2 }}
                className="flex w-[98px] xl:w-[116px] flex-col items-center gap-3 rounded-[56px] bg-white dark:bg-[#1e2036] py-3.5 shadow-lg border border-black/5 dark:border-white/10"
              >
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.93 }}
                  onClick={() => openAccountHub('passes')}
                  aria-label={user ? `Signed in as ${user.email}` : 'Sign in with email'}
                  title={user ? `${user.name} (${user.email})` : 'Sign in with Email'}
                  className="relative h-16 w-16 xl:h-[74px] xl:w-[74px] rounded-full p-0.5 ring-2 ring-[#9122FF]/35 cursor-pointer"
                >
                  <img
                    src={avatarProfileImg}
                    alt="Profile avatar"
                    className="h-full w-full rounded-full object-cover"
                  />
                  <span
                    className={`absolute bottom-0.5 right-0.5 h-4 w-4 rounded-full border-2 border-white dark:border-[#1e2036] ${
                      user ? 'bg-emerald-500' : 'bg-[#9122FF] animate-pulse'
                    }`}
                  />
                </motion.button>

                <div className="h-px w-12 bg-[#D9D9D9] dark:bg-white/15" />

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.12 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => handleNavClick('rankings')}
                  aria-label="Rankings"
                  title="Community Rankings"
                  className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors cursor-pointer ${
                    activeSection === 'rankings'
                      ? 'bg-[#D53831] text-white shadow-md'
                      : 'bg-[#F5F5FC] dark:bg-white/10 text-[#040202] dark:text-white'
                  }`}
                >
                  <RankingIcon className="h-5 w-5" />
                </motion.button>

                <span className="text-xs font-bold tracking-wide text-[#040202] dark:text-white">
                  {user ? user.vipTier : 'VIP II'}
                </span>
              </motion.div>

              <div className="flex flex-col items-center gap-2.5">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => handleNavClick('grid')}
                  aria-label="Grid view"
                  title="Browse All Experiences"
                  className={`flex h-12 w-12 xl:h-14 xl:w-14 items-center justify-center rounded-full transition-colors cursor-pointer ${
                    activeSection === 'grid'
                      ? 'bg-[#040202] dark:bg-white text-white dark:text-[#040202]'
                      : 'bg-[#EDEDF2] dark:bg-[#232540] text-[#040202] dark:text-white'
                  }`}
                >
                  <GridIcon className="h-5 w-5" />
                </motion.button>

                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label="Toggle Dark or Light Mode"
                  title="Toggle Dark / Light Mode"
                  className="relative flex h-[98px] xl:h-[112px] w-14 flex-col items-center justify-between rounded-full bg-[#EDEDF2] dark:bg-[#232540] p-1.5 cursor-pointer"
                >
                  <span
                    className={`z-10 mt-1 text-[11px] font-medium transition-opacity ${
                      isDarkMode ? 'opacity-40' : 'text-[#8A8AAB]'
                    }`}
                  >
                    Dark
                  </span>
                  <motion.div
                    layout
                    transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                    className={`flex h-11 w-11 items-center justify-center rounded-full bg-white dark:bg-[#9122FF] text-[#040202] dark:text-white shadow-md ${
                      isDarkMode ? 'order-first' : 'order-last'
                    }`}
                  >
                    {isDarkMode ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                  </motion.div>
                </button>
              </div>
            </aside>

            {/* MAIN INTERACTIVE HERO CANVAS */}
            <main className="relative flex-1 overflow-hidden rounded-[52px] xl:rounded-[72px] bg-white dark:bg-[#191a2e] shadow-inner">
              {/* TOP FLOATING NAVIGATION & STATUS BAR */}
              <header className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-2 px-5 xl:px-7 pt-4 xl:pt-5">
                {/* Left Group: Back to Home + Email Sign-In + Search */}
                <div className="pointer-events-auto flex items-center gap-2">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleBackToHome}
                    className="flex h-11 items-center gap-2 rounded-full bg-white/95 dark:bg-[#22243c]/95 px-4 xl:px-5 text-sm font-medium text-[#040202] dark:text-white shadow-[0_8px_32px_rgba(24,25,60,0.08)] backdrop-blur-md cursor-pointer"
                  >
                    <DirectArrowIcon className="h-5 w-5" />
                    <span>Back to Home</span>
                  </motion.button>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => openAccountHub('passes')}
                    className={`flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold shadow-[0_8px_32px_rgba(24,25,60,0.08)] backdrop-blur-md cursor-pointer transition-colors ${
                      user
                        ? 'bg-white/95 dark:bg-[#22243c]/95 text-[#040202] dark:text-white'
                        : 'bg-[#040202] dark:bg-[#9122FF] text-white'
                    }`}
                  >
                    {user ? (
                      <>
                        <Mail className="h-4 w-4 text-[#9122FF] dark:text-[#c78bff]" />
                        <span className="max-w-[130px] truncate">{user.email}</span>
                      </>
                    ) : (
                      <>
                        <LogIn className="h-4 w-4" />
                        <span>Email Sign In</span>
                      </>
                    )}
                  </motion.button>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.93 }}
                    onClick={() => setSearchModalOpen(true)}
                    aria-label="Search shows and venues"
                    title="Search (Ctrl+K)"
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-white/95 dark:bg-[#22243c]/95 text-[#040202] dark:text-white shadow-[0_8px_32px_rgba(24,25,60,0.08)] backdrop-blur-md cursor-pointer"
                  >
                    <Search className="h-4 w-4" />
                  </motion.button>
                </div>

                {/* Top Center Notched Status Pill (Passes | Wallet Coins | Notification Bell) */}
                <div className="pointer-events-auto relative">
                  <div className="flex items-center gap-2.5 rounded-full bg-[#F5F5FC]/95 dark:bg-[#141526]/95 px-5 py-2 shadow-lg border border-black/5 dark:border-white/10 backdrop-blur-md">
                    <button
                      type="button"
                      onClick={() => openAccountHub('passes')}
                      className="flex items-center gap-1.5 text-sm font-medium text-[#8A8AAB] hover:text-[#040202] dark:hover:text-white cursor-pointer"
                      title="My QR Passes"
                    >
                      <span>{user ? user.ticketsCount : 3}</span>
                      <TicketOutlineIcon className="h-5 w-5" />
                    </button>

                    <div className="h-4 w-px border-r border-dashed border-[#8A8AAB]/40" />

                    <button
                      type="button"
                      onClick={() => openAccountHub('wallet')}
                      className="flex items-center gap-1.5 text-sm font-medium text-[#8A8AAB] hover:text-[#040202] dark:hover:text-white cursor-pointer"
                      title="Wallet Coins & Top Up"
                    >
                      <span>{user ? user.walletBalance : 65}</span>
                      <WalletOutlineIcon className="h-5 w-5" />
                    </button>

                    <div className="h-4 w-px border-r border-dashed border-[#8A8AAB]/40" />

                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setShowNotifPanel((v) => !v)}
                      aria-label="Notifications"
                      className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white dark:bg-[#232540] text-[#8A8AAB] hover:text-[#040202] dark:hover:text-white shadow-sm cursor-pointer"
                    >
                      <NotificationBellIcon className="h-5 w-5" />
                      {unreadCount > 0 && (
                        <span className="absolute right-0.5 top-0.5 h-2.5 w-2.5 rounded-full bg-[#D53831] ring-2 ring-white dark:ring-[#232540]" />
                      )}
                    </motion.button>
                  </div>

                  {/* Notifications Popover */}
                  <AnimatePresence>
                    {showNotifPanel && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.95 }}
                        className="absolute right-0 mt-3 w-80 rounded-3xl border border-black/8 dark:border-white/15 bg-white/95 dark:bg-[#1d1e33]/95 p-4 shadow-2xl backdrop-blur-xl z-50 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold flex items-center gap-1.5">
                            <Bell className="h-4 w-4 text-[#D53831]" /> Notifications
                          </span>
                          <button
                            type="button"
                            onClick={markAllRead}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#9122FF] hover:underline cursor-pointer"
                          >
                            <CheckCheck className="h-3.5 w-3.5" /> Mark read
                          </button>
                        </div>
                        <div className="space-y-2">
                          {notifications.map((n) => (
                            <div
                              key={n.id}
                              className={`rounded-2xl p-3 text-xs ${
                                n.unread
                                  ? 'bg-[#9122FF]/10 border border-[#9122FF]/20'
                                  : 'bg-[#F5F5FC] dark:bg-white/5'
                              }`}
                            >
                              <div className="flex items-center justify-between font-semibold">
                                <span>{n.title}</span>
                                <span className="text-[10px] text-[#8A8AAB]">{n.time}</span>
                              </div>
                              <p className="mt-1 text-[#8A8AAB]">{n.detail}</p>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Right: Next Event Button */}
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleNextEvent}
                  className="pointer-events-auto flex h-11 items-center gap-2 rounded-full bg-white/95 dark:bg-[#22243c]/95 px-4 xl:px-5 text-sm font-medium text-[#040202] dark:text-white shadow-[0_8px_32px_rgba(24,25,60,0.08)] backdrop-blur-md cursor-pointer"
                >
                  <span>{activeEvent.nextEventLabel}</span>
                  <DirectArrowIcon flipped className="h-5 w-5" />
                </motion.button>
              </header>

              {/* HERO OR SUB-VIEW CONTENT */}
              <AnimatePresence mode="wait">
                {isHeroView ? (
                  <motion.div
                    key={`hero-${activeEvent.id}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="relative h-full w-full"
                  >
                    <HeroArtwork
                      event={activeEvent}
                      dragonSrc={dragonHeroImg}
                      guardianSrc={guardianArtImg}
                      nullSrc={nullHeroImg}
                      eclipseSrc={eclipseHeroImg}
                      isDarkMode={isDarkMode}
                    />

                    {/* Subtle Event Info & Reviews Chip (top-right under Next button) */}
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setDetailsDrawerOpen(true)}
                      className="absolute right-6 xl:right-8 top-20 z-30 flex items-center gap-2 rounded-full bg-white/90 dark:bg-[#22243c]/90 px-4 py-2 text-xs font-semibold shadow-lg border border-black/5 dark:border-white/10 backdrop-blur-md cursor-pointer"
                    >
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span>{activeAvgRating}</span>
                      <span className="opacity-30">·</span>
                      <span className="text-[#8A8AAB]">{activeEvent.venue}</span>
                      <Info className="h-3.5 w-3.5 text-[#9122FF]" />
                      <span>Showtimes &amp; Reviews</span>
                    </motion.button>

                    {/* Signature Rotated Black Triangle Emblem */}
                    <motion.button
                      type="button"
                      onClick={handleNextEvent}
                      whileHover={{ scale: 1.15, rotate: -35 }}
                      whileTap={{ scale: 0.9 }}
                      initial={{ rotate: -45, opacity: 0 }}
                      animate={{ rotate: -45, opacity: 1 }}
                      transition={{ delay: 0.25, type: 'spring', stiffness: 260 }}
                      aria-label="Cycle featured artwork"
                      title="Click to preview next experience"
                      className="absolute left-[22px] xl:left-[34px] bottom-[275px] xl:bottom-[310px] z-20 text-[#040202] dark:text-white cursor-pointer drop-shadow-md"
                    >
                      <PlayPointerTriangle className="h-12 w-12 xl:h-14 xl:w-14" />
                    </motion.button>

                    {/* Bottom-Left Promo Card */}
                    <div className="absolute left-2 bottom-2 z-30">
                      <PromoCard
                        promos={activeEvent.promos}
                        readyCount={activeEvent.readyCount}
                        claimedPromos={claimedPromos}
                        onClaimPromo={handleClaimPromo}
                        variant="desktop"
                      />
                    </div>

                    {/* Bottom-Right Frosted Glass Card */}
                    <div className="absolute right-2 bottom-2 z-30">
                      <GlassTitleCard
                        event={activeEvent}
                        isLiked={isLiked}
                        isStarred={isStarred}
                        isSaved={isSaved}
                        onToggleLike={() =>
                          toggleUserArrayField(
                            'likedEventIds',
                            setGuestLikes,
                            activeEvent.id,
                            'Added to favorites!',
                            'Removed from favorites'
                          )
                        }
                        onToggleStar={() =>
                          toggleUserArrayField(
                            'starredEventIds',
                            setGuestStars,
                            activeEvent.id,
                            'Rated 5 stars!',
                            'Rating removed'
                          )
                        }
                        onToggleSave={() =>
                          toggleUserArrayField(
                            'savedEventIds',
                            setGuestSaves,
                            activeEvent.id,
                            'Saved to your VIP collection!',
                            'Removed from saved collection'
                          )
                        }
                        onBookTickets={() => {
                          setBookingShowtimeId(null);
                          setBookingModalOpen(true);
                        }}
                        variant="desktop"
                      />
                    </div>
                  </motion.div>
                ) : (
                  <div className="h-full pt-20 pb-4 px-2">
                    <SubViews
                      section={activeSection}
                      events={EVENTS_DATA}
                      reviews={reviews}
                      activeEventId={activeEvent.id}
                      onSelectEvent={(id) => {
                        setActiveEventId(id);
                        setActiveSection('featured');
                      }}
                      onBookEvent={(id) => {
                        setActiveEventId(id);
                        setBookingShowtimeId(null);
                        setBookingModalOpen(true);
                      }}
                      onOpenDetails={(id) => {
                        setActiveEventId(id);
                        setDetailsDrawerOpen(true);
                      }}
                      dragonSrc={dragonHeroImg}
                      guardianSrc={guardianArtImg}
                      nullSrc={nullHeroImg}
                      eclipseSrc={eclipseHeroImg}
                    />
                  </div>
                )}
              </AnimatePresence>
            </main>
          </motion.div>
        </div>

        {/* ========================= MOBILE & TABLET LAYOUT (< lg) ========================= */}
        <div className="lg:hidden min-h-screen flex flex-col pb-28">
          <header className="sticky top-0 z-40 flex items-center justify-between gap-2 px-4 py-3 bg-white/80 dark:bg-[#141526]/85 backdrop-blur-xl border-b border-black/5 dark:border-white/10">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleBackToHome}
                aria-label="C4 Home"
                className="text-[#040202] dark:text-white cursor-pointer"
              >
                <C4Logo className="w-9 h-7" />
              </button>
              <button
                type="button"
                onClick={() => openAccountHub('passes')}
                className="flex items-center gap-1.5 rounded-full bg-[#F5F5FC] dark:bg-white/10 pl-1.5 pr-3 py-1 text-xs font-semibold cursor-pointer"
              >
                <img
                  src={avatarProfileImg}
                  alt="Avatar"
                  className="h-6 w-6 rounded-full object-cover"
                />
                <span className="max-w-[90px] truncate">
                  {user ? user.name.split(' ')[0] : 'Email Sign In'}
                </span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSearchModalOpen(true)}
                aria-label="Search"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F5F5FC] dark:bg-white/10 cursor-pointer"
              >
                <Search className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => openAccountHub('passes')}
                className="flex items-center gap-1.5 rounded-full bg-[#F5F5FC] dark:bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-[#8A8AAB] cursor-pointer"
              >
                <span>{user ? user.ticketsCount : 3}</span>
                <TicketOutlineIcon className="h-3.5 w-3.5" />
                <span className="opacity-30">|</span>
                <span>{user ? user.walletBalance : 65}</span>
                <WalletOutlineIcon className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setShowNotifPanel((v) => !v)}
                aria-label="Notifications"
                className="relative flex h-8 w-8 items-center justify-center rounded-full bg-[#F5F5FC] dark:bg-white/10 cursor-pointer"
              >
                <NotificationBellIcon className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#D53831]" />
                )}
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F5F5FC] dark:bg-white/10 cursor-pointer"
              >
                {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
          </header>

          <AnimatePresence>
            {showNotifPanel && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mx-4 mt-2 overflow-hidden rounded-3xl border border-black/8 dark:border-white/15 bg-white/95 dark:bg-[#1d1e33]/95 p-4 shadow-xl space-y-2"
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>Notifications</span>
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="text-[#9122FF] cursor-pointer"
                  >
                    Mark all read
                  </button>
                </div>
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-2xl bg-[#F5F5FC] dark:bg-white/5 p-3 text-xs"
                  >
                    <div className="font-semibold">{n.title}</div>
                    <div className="text-[#8A8AAB] mt-0.5">{n.detail}</div>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex-1 px-4 pt-4 space-y-4 max-w-3xl w-full mx-auto">
            <div className="flex items-center justify-between gap-2">
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={handleBackToHome}
                className="flex items-center gap-1.5 rounded-full bg-white dark:bg-[#1e2036] px-3.5 py-2 text-xs font-semibold shadow-sm cursor-pointer"
              >
                <DirectArrowIcon className="h-4 w-4" /> Home
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => setDetailsDrawerOpen(true)}
                className="flex items-center gap-1.5 rounded-full bg-white dark:bg-[#1e2036] px-3.5 py-2 text-xs font-semibold shadow-sm cursor-pointer"
              >
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {activeAvgRating} · Guide &amp; Reviews
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={handleNextEvent}
                className="flex items-center gap-1.5 rounded-full bg-white dark:bg-[#1e2036] px-3.5 py-2 text-xs font-semibold shadow-sm cursor-pointer"
              >
                Next <DirectArrowIcon flipped className="h-4 w-4" />
              </motion.button>
            </div>

            <AnimatePresence mode="wait">
              {isHeroView ? (
                <motion.div
                  key={`mobile-hero-${activeEvent.id}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-4"
                >
                  <div className="relative h-[300px] sm:h-[420px] overflow-hidden rounded-[36px] bg-white dark:bg-[#191a2e] shadow-xl border border-black/5 dark:border-white/10">
                    <HeroArtwork
                      event={activeEvent}
                      dragonSrc={dragonHeroImg}
                      guardianSrc={guardianArtImg}
                      nullSrc={nullHeroImg}
                      eclipseSrc={eclipseHeroImg}
                      isDarkMode={isDarkMode}
                    />
                  </div>

                  <GlassTitleCard
                    event={activeEvent}
                    isLiked={isLiked}
                    isStarred={isStarred}
                    isSaved={isSaved}
                    onToggleLike={() =>
                      toggleUserArrayField(
                        'likedEventIds',
                        setGuestLikes,
                        activeEvent.id,
                        'Added to favorites!',
                        'Removed from favorites'
                      )
                    }
                    onToggleStar={() =>
                      toggleUserArrayField(
                        'starredEventIds',
                        setGuestStars,
                        activeEvent.id,
                        'Rated 5 stars!',
                        'Rating removed'
                      )
                    }
                    onToggleSave={() =>
                      toggleUserArrayField(
                        'savedEventIds',
                        setGuestSaves,
                        activeEvent.id,
                        'Saved to your VIP collection!',
                        'Removed from saved collection'
                      )
                    }
                    onBookTickets={() => {
                      setBookingShowtimeId(null);
                      setBookingModalOpen(true);
                    }}
                    variant="mobile"
                  />

                  <PromoCard
                    promos={activeEvent.promos}
                    readyCount={activeEvent.readyCount}
                    claimedPromos={claimedPromos}
                    onClaimPromo={handleClaimPromo}
                    variant="mobile"
                  />
                </motion.div>
              ) : (
                <div className="rounded-[34px] bg-white/80 dark:bg-[#191a2e]/85 border border-black/5 dark:border-white/10 shadow-xl overflow-hidden">
                  <SubViews
                    section={activeSection}
                    events={EVENTS_DATA}
                    reviews={reviews}
                    activeEventId={activeEvent.id}
                    onSelectEvent={(id) => {
                      setActiveEventId(id);
                      setActiveSection('featured');
                    }}
                    onBookEvent={(id) => {
                      setActiveEventId(id);
                      setBookingShowtimeId(null);
                      setBookingModalOpen(true);
                    }}
                    onOpenDetails={(id) => {
                      setActiveEventId(id);
                      setDetailsDrawerOpen(true);
                    }}
                    dragonSrc={dragonHeroImg}
                    guardianSrc={guardianArtImg}
                    nullSrc={nullHeroImg}
                    eclipseSrc={eclipseHeroImg}
                  />
                </div>
              )}
            </AnimatePresence>
          </div>

          <nav
            aria-label="Mobile bottom navigation"
            className="fixed bottom-3 inset-x-3 z-40 mx-auto max-w-md flex items-center justify-around rounded-full border border-white/40 dark:border-white/15 bg-white/88 dark:bg-[#181a2e]/90 px-2 py-2 shadow-2xl backdrop-blur-xl"
          >
            {mobileDockItems.map(({ id, label, Icon }) => {
              const active = activeSection === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleNavClick(id)}
                  className={`relative flex flex-col items-center gap-0.5 rounded-full px-3 py-1.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                    active ? 'text-[#D53831]' : 'text-[#8A8AAB]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="mobileNavDock"
                      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                      className="absolute inset-0 rounded-full bg-[#D53831]/10"
                    />
                  )}
                  <Icon className="relative z-10 h-5 w-5" />
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Modals & Drawers */}
        <AuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          user={user}
          onUserChange={setUser}
          onSelectEvent={(id) => {
            setActiveEventId(id);
            setActiveSection('featured');
          }}
          avatarSrc={avatarProfileImg}
          initialAccountTab={authInitialTab}
        />

        <TicketBookingModal
          isOpen={bookingModalOpen}
          onClose={() => setBookingModalOpen(false)}
          event={activeEvent}
          user={user}
          onUserChange={setUser}
          onRequireAuth={() => openAccountHub('passes')}
          selectedPromoCode={selectedPromoCode}
          initialShowtimeId={bookingShowtimeId}
        />

        <EventDetailsDrawer
          isOpen={detailsDrawerOpen}
          onClose={() => setDetailsDrawerOpen(false)}
          event={activeEvent}
          reviews={reviews}
          user={user}
          onAddReview={handleAddReview}
          onSelectShowtimeAndBook={(showtimeId) => {
            setBookingShowtimeId(showtimeId);
            setBookingModalOpen(true);
          }}
          onRequireAuth={() => openAccountHub('passes')}
          artworkSrc={activeArtworkSrc}
        />

        <SearchModal
          isOpen={searchModalOpen}
          onClose={() => setSearchModalOpen(false)}
          onSelectEvent={(id) => {
            setActiveEventId(id);
            setActiveSection('featured');
          }}
          onSelectLocations={() => setActiveSection('locations')}
        />
      </div>
    </MotionConfig>
  );
}
