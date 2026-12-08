import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  Calendar,
  Clock,
  Info,
  MapPin,
  Search,
  Sparkles,
  Star,
  Ticket,
  Trophy,
  Users,
} from 'lucide-react';
import { LOCATIONS_DATA, RANKINGS_DATA } from '../data/eventsData';
import type { EventItem, EventReview } from '../types/app';

interface SubViewsProps {
  section: 'locations' | 'events' | 'rankings' | 'grid';
  events: EventItem[];
  reviews: EventReview[];
  activeEventId: string;
  onSelectEvent: (eventId: string) => void;
  onBookEvent: (eventId: string) => void;
  onOpenDetails: (eventId: string) => void;
  dragonSrc: string;
  guardianSrc: string;
  nullSrc: string;
  eclipseSrc: string;
}

const FILTER_OPTIONS = [
  'All',
  'Immersive 4D',
  'Spatial Audio',
  'Folklore Live',
  'Rooftop',
  'Under 22 Coins',
] as const;

export function SubViews({
  section,
  events,
  reviews,
  activeEventId,
  onSelectEvent,
  onBookEvent,
  onOpenDetails,
  dragonSrc,
  guardianSrc,
  nullSrc,
  eclipseSrc,
}: SubViewsProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'trending' | 'price-asc' | 'rating'>('trending');

  const getArtForEvent = (ev: EventItem) => {
    if (ev.artworkMode === 'dragon') return dragonSrc;
    if (ev.artworkMode === 'guardian') return guardianSrc;
    if (ev.artworkMode === 'null-void') return nullSrc;
    return eclipseSrc;
  };

  const getAvgRating = (eventId: string) => {
    const list = reviews.filter((r) => r.eventId === eventId);
    if (list.length === 0) return 4.9;
    return list.reduce((s, r) => s + r.rating, 0) / list.length;
  };

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = events.filter((ev) => {
      const matchesQuery =
        !q ||
        `${ev.titleTop} ${ev.titleBottom}`.toLowerCase().includes(q) ||
        ev.venue.toLowerCase().includes(q) ||
        ev.city.toLowerCase().includes(q) ||
        ev.tags.some((t) => t.toLowerCase().includes(q));

      const matchesFilter =
        activeFilter === 'All' ||
        (activeFilter === 'Under 22 Coins'
          ? ev.priceCoins < 22
          : ev.tags.some((t) => t.toLowerCase().includes(activeFilter.toLowerCase())));

      return matchesQuery && matchesFilter;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.priceCoins - b.priceCoins;
      if (sortBy === 'rating') return getAvgRating(b.id) - getAvgRating(a.id);
      return b.likes - a.likes;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [events, searchQuery, activeFilter, sortBy, reviews]);

  if (section === 'locations') {
    return (
      <motion.div
        key="locations"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -14 }}
        transition={{ duration: 0.3 }}
        className="p-5 sm:p-8 space-y-5 overflow-y-auto h-full"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#9122FF]">
              C4 Venue Network
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold">Immersive Arena Locations</h2>
          </div>
          <span className="rounded-full bg-[#F5F5FC] dark:bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#8A8AAB]">
            4 Active Domes
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {LOCATIONS_DATA.map((loc, idx) => (
            <motion.div
              key={loc.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06 }}
              whileHover={{ y: -4 }}
              className="rounded-[28px] border border-black/8 dark:border-white/10 bg-white/88 dark:bg-[#1b1c30]/88 p-5 shadow-lg backdrop-blur-md space-y-3.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#D53831]/12 text-[#D53831]">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base sm:text-lg">{loc.name}</h3>
                    <p className="text-xs text-[#8A8AAB]">
                      {loc.city} · {loc.address}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[#9122FF]/12 text-[#9122FF] dark:text-[#cc8eff] px-3 py-1 text-xs font-semibold shrink-0">
                  {loc.distance}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {loc.amenities.map((a) => (
                  <span
                    key={a}
                    className="rounded-full bg-[#F5F5FC] dark:bg-white/8 px-2.5 py-1 text-[11px] font-medium text-[#8A8AAB]"
                  >
                    {a}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black/5 dark:border-white/10 text-xs text-[#8A8AAB]">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" /> {loc.capacity}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {loc.hours}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectEvent(loc.featuredEventId)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#040202] dark:bg-white text-white dark:text-[#040202] px-3.5 py-1.5 font-semibold hover:opacity-90 cursor-pointer"
                >
                  Explore Show <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    );
  }

  if (section === 'rankings') {
    return (
      <motion.div
        key="rankings"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -14 }}
        transition={{ duration: 0.3 }}
        className="p-5 sm:p-8 space-y-5 overflow-y-auto h-full"
      >
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#D53831]">
              VIP Community Charts
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold">Top Rated Experiences</h2>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F59E0B]/15 text-[#F59E0B]">
            <Trophy className="h-5 w-5" />
          </div>
        </div>

        <div className="space-y-3">
          {RANKINGS_DATA.map((row, idx) => {
            const ev = events.find((e) => e.id === row.eventId);
            const reviewCount = reviews.filter((r) => r.eventId === row.eventId).length;
            return (
              <motion.div
                key={row.rank}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.07 }}
                whileHover={{ x: 4 }}
                onClick={() => onSelectEvent(row.eventId)}
                className="flex items-center justify-between gap-4 rounded-[24px] border border-black/8 dark:border-white/10 bg-white/88 dark:bg-[#1b1c30]/88 p-4 shadow-md backdrop-blur-md cursor-pointer"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white font-bold text-lg shadow-md"
                    style={{ backgroundColor: row.color }}
                  >
                    #{row.rank}
                  </div>
                  {ev && (
                    <img
                      src={getArtForEvent(ev)}
                      alt={row.name}
                      className="hidden sm:block h-12 w-12 rounded-xl object-cover shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <h3 className="font-bold truncate">{row.name}</h3>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#8A8AAB]">
                      <span>{row.attendees} fans</span>
                      <span>·</span>
                      <span>{reviewCount} reviews</span>
                      <span>·</span>
                      <span className="text-[#9122FF] dark:text-[#c78bff] font-semibold">
                        {row.badge}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <div className="text-lg font-extrabold">{row.score}</div>
                    <div className="text-[10px] uppercase tracking-wider text-[#8A8AAB]">
                      Score
                    </div>
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-[#8A8AAB]" />
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    );
  }

  // 'events' or 'grid' catalog with live search, filter & sort
  return (
    <motion.div
      key={section}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.3 }}
      className="p-5 sm:p-8 space-y-4 overflow-y-auto h-full"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[#9122FF]">
            {section === 'grid' ? 'All Experiences Grid' : 'Upcoming Lineup'}
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold">
            {section === 'grid' ? 'Explore C4 Showcase' : 'Featured Events Schedule'}
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D53831]/12 px-3.5 py-1.5 text-xs font-semibold text-[#D53831]">
          <Sparkles className="h-3.5 w-3.5" /> {filteredEvents.length} of {events.length} Shows
        </span>
      </div>

      {/* Search + Sort Bar */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8A8AAB]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by title, city, or venue..."
            className="w-full rounded-2xl border border-black/10 dark:border-white/15 bg-white/90 dark:bg-white/8 pl-10 pr-4 py-2.5 text-xs sm:text-sm outline-none focus:ring-2 focus:ring-[#9122FF]"
          />
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'trending' | 'price-asc' | 'rating')}
          aria-label="Sort experiences"
          className="rounded-2xl border border-black/10 dark:border-white/15 bg-white/90 dark:bg-[#22243d] px-4 py-2.5 text-xs font-semibold outline-none cursor-pointer"
        >
          <option value="trending">Sort: Trending</option>
          <option value="rating">Sort: Top Rated</option>
          <option value="price-asc">Sort: Price Low → High</option>
        </select>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {FILTER_OPTIONS.map((filter) => {
          const active = activeFilter === filter;
          return (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#040202] dark:bg-white text-white dark:text-[#040202]'
                  : 'bg-[#F5F5FC] dark:bg-white/8 text-[#8A8AAB] hover:text-[#040202] dark:hover:text-white'
              }`}
            >
              {filter}
            </button>
          );
        })}
      </div>

      {filteredEvents.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#8A8AAB]/30 p-8 text-center text-sm text-[#8A8AAB]">
          No experiences match your filters. Try clearing your search!
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredEvents.map((ev, idx) => {
            const isCurrent = ev.id === activeEventId;
            const avg = getAvgRating(ev.id).toFixed(1);
            return (
              <motion.div
                key={ev.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
                whileHover={{ y: -4 }}
                className={`group relative overflow-hidden rounded-[28px] border p-4 sm:p-5 transition-all shadow-lg backdrop-blur-md ${
                  isCurrent
                    ? 'border-[#D53831] bg-white/95 dark:bg-[#1e2036]/95 ring-2 ring-[#D53831]/25'
                    : 'border-black/8 dark:border-white/10 bg-white/85 dark:bg-[#1a1b2e]/88'
                }`}
              >
                <div className="flex gap-4 items-center">
                  <div className="relative h-22 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#F5F5FC] dark:bg-black/30">
                    <img
                      src={getArtForEvent(ev)}
                      alt={ev.titleBottom}
                      className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#8A8AAB]">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {ev.monthYear} · {ev.dayNumber}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-amber-500 font-bold">
                        <Star className="h-3.5 w-3.5 fill-amber-500" /> {avg}
                      </span>
                    </div>
                    <h3 className="font-bold text-lg truncate">
                      {ev.titleTop}
                      {ev.hasAmpersand ? ' & ' : ' '}
                      {ev.titleBottom}
                    </h3>
                    <p className="text-xs text-[#8A8AAB] truncate">
                      {ev.venue} · {ev.city}
                    </p>
                  </div>
                </div>

                <p className="mt-3 text-xs text-[#8A8AAB] line-clamp-2">{ev.description}</p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSelectEvent(ev.id)}
                      className="rounded-full bg-[#F5F5FC] dark:bg-white/10 px-3.5 py-2 text-xs font-semibold hover:bg-[#9122FF]/15 hover:text-[#9122FF] transition-colors cursor-pointer"
                    >
                      Hero View
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenDetails(ev.id)}
                      aria-label={`Details for ${ev.titleBottom}`}
                      className="inline-flex items-center gap-1 rounded-full bg-[#F5F5FC] dark:bg-white/10 px-3 py-2 text-xs font-semibold hover:bg-black/10 dark:hover:bg-white/20 transition-colors cursor-pointer"
                    >
                      <Info className="h-3.5 w-3.5" /> Guide
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onBookEvent(ev.id)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#D53831] px-4 py-2 text-xs font-semibold text-white shadow-md shadow-[#D53831]/25 hover:brightness-110 active:scale-95 transition-all cursor-pointer"
                  >
                    <Ticket className="h-3.5 w-3.5" /> {ev.priceCoins} Coins
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
