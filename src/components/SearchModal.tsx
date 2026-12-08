import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, MapPin, Search, Tag, X } from 'lucide-react';
import { EVENTS_DATA, LOCATIONS_DATA } from '../data/eventsData';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectEvent: (eventId: string) => void;
  onSelectLocations: () => void;
}

export function SearchModal({
  isOpen,
  onClose,
  onSelectEvent,
  onSelectLocations,
}: SearchModalProps) {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchedEvents = EVENTS_DATA.filter(
      (e) =>
        !q ||
        `${e.titleTop} ${e.titleBottom}`.toLowerCase().includes(q) ||
        e.venue.toLowerCase().includes(q) ||
        e.city.toLowerCase().includes(q) ||
        e.tags.some((t) => t.toLowerCase().includes(q)) ||
        e.promos.some((p) => p.code.toLowerCase().includes(q) || p.label.toLowerCase().includes(q))
    );
    const matchedVenues = LOCATIONS_DATA.filter(
      (l) =>
        !q ||
        l.name.toLowerCase().includes(q) ||
        l.city.toLowerCase().includes(q) ||
        l.amenities.some((a) => a.toLowerCase().includes(q))
    );
    return { matchedEvents, matchedVenues };
  }, [query]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4 bg-black/55 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Quick Search"
            initial={{ opacity: 0, y: -16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-[28px] border border-white/25 bg-white/95 dark:bg-[#191a2e]/95 text-[#040202] dark:text-white shadow-2xl backdrop-blur-xl"
          >
            <div className="flex items-center gap-3 border-b border-black/8 dark:border-white/10 px-5 py-4">
              <Search className="h-5 w-5 text-[#9122FF]" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search shows, venues, cities, or promo codes (e.g. DRAGON20)..."
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-[#8A8AAB]"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 dark:bg-white/10 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto p-4 space-y-4">
              {results.matchedEvents.length > 0 && (
                <div className="space-y-1.5">
                  <div className="px-2 text-[11px] font-bold uppercase tracking-wider text-[#8A8AAB]">
                    Experiences ({results.matchedEvents.length})
                  </div>
                  {results.matchedEvents.map((ev) => (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => {
                        onSelectEvent(ev.id);
                        onClose();
                      }}
                      className="w-full flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-left hover:bg-[#F5F5FC] dark:hover:bg-white/8 transition-colors cursor-pointer"
                    >
                      <div>
                        <div className="text-sm font-bold">
                          {ev.titleTop}
                          {ev.hasAmpersand ? ' & ' : ' '}
                          {ev.titleBottom}
                        </div>
                        <div className="text-xs text-[#8A8AAB] flex items-center gap-2">
                          <span>{ev.venue}</span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1 text-[#9122FF]">
                            <Tag className="h-3 w-3" /> {ev.promos[0]?.code}
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-[#8A8AAB]" />
                    </button>
                  ))}
                </div>
              )}

              {results.matchedVenues.length > 0 && (
                <div className="space-y-1.5">
                  <div className="px-2 text-[11px] font-bold uppercase tracking-wider text-[#8A8AAB]">
                    Venues ({results.matchedVenues.length})
                  </div>
                  {results.matchedVenues.map((loc) => (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => {
                        onSelectLocations();
                        onClose();
                      }}
                      className="w-full flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-left hover:bg-[#F5F5FC] dark:hover:bg-white/8 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <MapPin className="h-4 w-4 text-[#D53831]" />
                        <div>
                          <div className="text-sm font-bold">{loc.name}</div>
                          <div className="text-xs text-[#8A8AAB]">
                            {loc.city} · {loc.hours}
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-[#8A8AAB]" />
                    </button>
                  ))}
                </div>
              )}

              {results.matchedEvents.length === 0 && results.matchedVenues.length === 0 && (
                <div className="py-8 text-center text-sm text-[#8A8AAB]">
                  No shows or venues matched &ldquo;{query}&rdquo;.
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
