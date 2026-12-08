import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Clock,
  MapPin,
  MessageSquarePlus,
  ShieldCheck,
  Sparkles,
  Star,
  Ticket,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import type { EventItem, EventReview, UserAccount } from '../types/app';

interface EventDetailsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  event: EventItem;
  reviews: EventReview[];
  user: UserAccount | null;
  onAddReview: (rating: number, comment: string) => void;
  onSelectShowtimeAndBook: (showtimeId: string) => void;
  onRequireAuth: () => void;
  artworkSrc: string;
}

export function EventDetailsDrawer({
  isOpen,
  onClose,
  event,
  reviews,
  user,
  onAddReview,
  onSelectShowtimeAndBook,
  onRequireAuth,
  artworkSrc,
}: EventDetailsDrawerProps) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const eventReviews = reviews.filter((r) => r.eventId === event.id);
  const avgRating =
    eventReviews.length > 0
      ? (
          eventReviews.reduce((sum, r) => sum + r.rating, 0) / eventReviews.length
        ).toFixed(1)
      : '4.9';

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.info('Sign in with your email to post a verified fan review.');
      onClose();
      onRequireAuth();
      return;
    }
    if (comment.trim().length < 5) {
      toast.error('Please write at least 5 characters for your review.');
      return;
    }
    onAddReview(rating, comment.trim());
    setComment('');
    setRating(5);
    toast.success('Review posted!');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Event Details and Reviews"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="relative h-full w-full max-w-md overflow-y-auto bg-white/95 dark:bg-[#17182b]/95 text-[#040202] dark:text-white p-6 shadow-2xl backdrop-blur-xl border-l border-black/10 dark:border-white/10 space-y-6"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#9122FF]/12 px-3 py-1 text-xs font-semibold text-[#9122FF] dark:text-[#c78bff]">
                <Sparkles className="h-3.5 w-3.5" /> Event Guide &amp; Showtimes
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close event details"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-black/5 dark:bg-white/10 hover:scale-110 transition-transform cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Banner Card */}
            <div className="flex items-center gap-4 rounded-3xl bg-[#F5F5FC] dark:bg-white/5 p-3.5 border border-black/5 dark:border-white/10">
              <img
                src={artworkSrc}
                alt={event.titleBottom}
                className="h-20 w-20 rounded-2xl object-cover shrink-0 shadow-md"
              />
              <div className="min-w-0 space-y-1">
                <h2 className="text-xl font-extrabold truncate">
                  {event.titleTop}
                  {event.hasAmpersand ? ' & ' : ' '}
                  {event.titleBottom}
                </h2>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#8A8AAB]">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#D53831]" /> {event.venue}
                  </span>
                  <span>·</span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {event.durationLabel}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <span className="inline-flex items-center gap-1 text-amber-500">
                    <Star className="h-3.5 w-3.5 fill-amber-500" /> {avgRating}
                  </span>
                  <span className="text-[#8A8AAB]">({eventReviews.length} reviews)</span>
                  <span className="rounded-full bg-black/5 dark:bg-white/10 px-2 py-0.5 text-[10px]">
                    {event.ageRating}
                  </span>
                </div>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[#8A8AAB]">
              {event.description}
            </p>

            {/* Highlights */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#8A8AAB]">
                Experience Highlights
              </h3>
              <div className="grid gap-2">
                {event.highlights.map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2.5 rounded-2xl bg-[#F5F5FC] dark:bg-white/5 px-3.5 py-2.5 text-xs font-medium"
                  >
                    <ShieldCheck className="h-4 w-4 text-[#9122FF] shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Live Showtimes */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#8A8AAB]">
                Select Showtime ({event.monthYear} · {event.dayNumber})
              </h3>
              <div className="space-y-2">
                {event.showtimes.map((slot) => (
                  <motion.button
                    key={slot.id}
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      onClose();
                      onSelectShowtimeAndBook(slot.id);
                    }}
                    className="w-full flex items-center justify-between rounded-2xl border border-black/8 dark:border-white/10 bg-white dark:bg-white/5 px-4 py-3 text-left shadow-sm hover:border-[#D53831] transition-colors cursor-pointer"
                  >
                    <div>
                      <div className="text-sm font-bold">{slot.timeLabel}</div>
                      <div className="text-xs text-[#8A8AAB]">
                        {slot.seatsLeft} arena pods left · {slot.badge}
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D53831] px-3.5 py-1.5 text-xs font-semibold text-white">
                      <Ticket className="h-3.5 w-3.5" /> {event.priceCoins}c
                    </span>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Fan Reviews & Add Review */}
            <div className="space-y-3 pt-2 border-t border-black/10 dark:border-white/10">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#8A8AAB]">
                Verified Attendee Reviews ({eventReviews.length})
              </h3>

              <form onSubmit={handleSubmitReview} className="space-y-2.5 rounded-2xl bg-[#F5F5FC] dark:bg-white/5 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold flex items-center gap-1.5">
                    <MessageSquarePlus className="h-3.5 w-3.5 text-[#9122FF]" />
                    {user ? `Reviewing as ${user.name}` : 'Sign in to leave a review'}
                  </span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`Rate ${star} stars`}
                        className="cursor-pointer"
                      >
                        <Star
                          className={`h-4 w-4 ${
                            star <= rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-[#8A8AAB]/40'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  rows={2}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your seat view, acoustics, or promo tips..."
                  className="w-full rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#191a2e] px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-[#9122FF]"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#040202] dark:bg-white text-white dark:text-[#040202] py-2 text-xs font-semibold hover:opacity-90 cursor-pointer"
                >
                  {user ? 'Post Review' : 'Sign In with Email to Post'}
                </button>
              </form>

              <div className="space-y-2.5">
                {eventReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-2xl border border-black/6 dark:border-white/10 bg-white dark:bg-white/5 p-3.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold">{rev.authorName}</span>
                      <span className="inline-flex items-center gap-0.5 text-amber-500 font-semibold">
                        <Star className="h-3 w-3 fill-amber-500" /> {rev.rating}.0
                      </span>
                    </div>
                    <p className="text-xs text-[#8A8AAB] leading-relaxed">
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
