import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Clock, Coins, Plus, Sparkles, Tag, Ticket, X } from 'lucide-react';
import { toast } from 'sonner';
import type { BookedTicket, EventItem, PromoOffer, UserAccount } from '../types/app';
import { bookTicketsForUser, topUpWalletForUser } from '../services/authService';
import { QrCodeSvg } from './QrCodeSvg';

interface TicketBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: EventItem;
  user: UserAccount | null;
  onUserChange: (user: UserAccount) => void;
  onRequireAuth: () => void;
  selectedPromoCode: string | null;
  initialShowtimeId?: string | null;
}

const SEAT_ROWS = ['A1', 'A2', 'A3', 'A4', 'B1', 'B2', 'B3', 'B4'];
const BASE_TAKEN_SEATS = new Set(['A2', 'B3']);

export function TicketBookingModal({
  isOpen,
  onClose,
  event,
  user,
  onUserChange,
  onRequireAuth,
  selectedPromoCode,
  initialShowtimeId,
}: TicketBookingModalProps) {
  const [selectedShowtimeId, setSelectedShowtimeId] = useState<string>(
    event.showtimes[0]?.id ?? ''
  );
  const [selectedSeats, setSelectedSeats] = useState<string[]>(['A1']);
  const [promoCodeInput, setPromoCodeInput] = useState<string>(selectedPromoCode ?? '');
  const [bookedTicket, setBookedTicket] = useState<BookedTicket | null>(null);

  const activeShowtime = useMemo(
    () =>
      event.showtimes.find((s) => s.id === selectedShowtimeId) ??
      event.showtimes[0],
    [event.showtimes, selectedShowtimeId]
  );

  // Seats already booked by the signed-in user for this event + showtime
  const userBookedSeats = useMemo(() => {
    const set = new Set<string>();
    if (!user || !activeShowtime) return set;
    for (const t of user.bookedTickets) {
      if (
        t.status === 'active' &&
        t.eventId === event.id &&
        t.showtimeLabel === activeShowtime.timeLabel
      ) {
        t.seats.forEach((s) => set.add(s));
      }
    }
    return set;
  }, [user, event.id, activeShowtime]);

  useEffect(() => {
    if (isOpen) {
      setBookedTicket(null);
      setPromoCodeInput(selectedPromoCode ?? '');
      const targetShowtime = initialShowtimeId ?? event.showtimes[0]?.id ?? '';
      setSelectedShowtimeId(targetShowtime);
    }
  }, [isOpen, selectedPromoCode, initialShowtimeId, event]);

  // Ensure initial seat isn't already taken
  useEffect(() => {
    const firstAvailable = SEAT_ROWS.find(
      (s) => !BASE_TAKEN_SEATS.has(s) && !userBookedSeats.has(s)
    );
    if (firstAvailable) {
      setSelectedSeats((prev) => {
        const valid = prev.filter(
          (s) => !BASE_TAKEN_SEATS.has(s) && !userBookedSeats.has(s)
        );
        return valid.length > 0 ? valid : [firstAvailable];
      });
    }
  }, [userBookedSeats]);

  const toggleSeat = (seat: string) => {
    if (BASE_TAKEN_SEATS.has(seat) || userBookedSeats.has(seat)) return;
    setSelectedSeats((prev) =>
      prev.includes(seat)
        ? prev.length > 1
          ? prev.filter((s) => s !== seat)
          : prev
        : prev.length < 4
          ? [...prev, seat]
          : prev
    );
  };

  const normalizedInput = promoCodeInput.trim().toUpperCase();
  const activePromo: PromoOffer | undefined = event.promos.find(
    (p) =>
      p.code.toUpperCase() === normalizedInput ||
      p.label.toUpperCase() === normalizedInput
  );

  // Row A = Front VIP (+4 coins each), Row B = Standard Arena
  const baseTotal = selectedSeats.reduce((sum, s) => {
    const vipAddon = s.startsWith('A') ? 4 : 0;
    return sum + event.priceCoins + vipAddon;
  }, 0);

  const discountAmount = activePromo
    ? Math.round((baseTotal * activePromo.discountPercent) / 100)
    : 0;
  const finalTotal = Math.max(1, baseTotal - discountAmount);
  const insufficientCoins = Boolean(user && user.walletBalance < finalTotal);

  const handleConfirmBooking = () => {
    if (!user) {
      toast.info('Please sign in with your email to reserve VIP tickets.');
      onClose();
      onRequireAuth();
      return;
    }

    const res = bookTicketsForUser(user, {
      eventId: event.id,
      eventTitle: `${event.titleTop}${event.hasAmpersand ? ' & ' : ' '}${event.titleBottom}`,
      dateLabel: `${event.monthYear} · ${event.dayNumber}`,
      showtimeLabel: activeShowtime?.timeLabel ?? '20:30 Prime',
      venue: event.venue,
      seats: selectedSeats,
      quantity: selectedSeats.length,
      promoApplied: activePromo ? activePromo.label : null,
      totalPaid: finalTotal,
    });

    if (!res.ok) {
      toast.error(res.error);
      return;
    }

    onUserChange(res.user);
    setBookedTicket(res.ticket);
    toast.success(
      `Booked ${selectedSeats.length} pass${selectedSeats.length > 1 ? 'es' : ''} (${res.ticket.bookingRef})!`
    );
  };

  const handleQuickTopUp = () => {
    if (!user) return;
    const updated = topUpWalletForUser(user, 50);
    onUserChange(updated);
    toast.success('Added +50 Coins to your wallet!');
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
            aria-label="Book Event Tickets"
            initial={{ opacity: 0, scale: 0.9, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 18 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-[32px] border border-white/30 dark:border-white/15 bg-white/95 dark:bg-[#191a2e]/95 text-[#040202] dark:text-white shadow-2xl backdrop-blur-xl p-6 sm:p-7"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close booking modal"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/5 dark:bg-white/10 hover:scale-110 transition-transform cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {bookedTicket ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-4 text-center space-y-4"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1, rotate: [0, -10, 8, 0] }}
                  transition={{ type: 'spring', stiffness: 280, damping: 16 }}
                  className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#D53831] text-white shadow-xl shadow-[#D53831]/40"
                >
                  <Check className="h-7 w-7" />
                </motion.div>
                <h2 className="text-2xl font-bold">VIP Passes Confirmed!</h2>
                <p className="text-xs text-[#8A8AAB]">
                  Sent to <strong className="text-current">{user?.email}</strong> · Ref{' '}
                  <strong className="text-current">{bookedTicket.bookingRef}</strong>
                </p>

                <div className="mx-auto flex max-w-xs items-center gap-4 rounded-2xl bg-[#F5F5FC] dark:bg-white/5 p-3.5 border border-black/8 dark:border-white/15 text-left">
                  <QrCodeSvg seed={bookedTicket.bookingRef} size={64} />
                  <div className="text-xs space-y-1">
                    <div className="font-bold text-sm">{bookedTicket.eventTitle}</div>
                    <div className="text-[#8A8AAB]">{bookedTicket.showtimeLabel}</div>
                    <div>
                      Seats: <strong>{bookedTicket.seats.join(', ')}</strong>
                    </div>
                  </div>
                </div>

                {activePromo?.perk && (
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#9122FF]/15 px-3.5 py-1 text-xs font-semibold text-[#9122FF] dark:text-[#cf98ff]">
                    <Sparkles className="h-3.5 w-3.5" /> Bonus unlocked: {activePromo.perk}
                  </div>
                )}

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-2xl bg-[#040202] dark:bg-white text-white dark:text-[#040202] px-6 py-3 text-sm font-semibold cursor-pointer hover:opacity-90"
                  >
                    Back to Showcase
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="space-y-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D53831]/12 px-3 py-1 text-xs font-semibold text-[#D53831]">
                    <Ticket className="h-3.5 w-3.5" /> {event.monthYear} · Day {event.dayNumber}
                  </span>
                  <h2 className="mt-2 text-2xl font-bold">
                    {event.titleTop}
                    {event.hasAmpersand ? ' & ' : ' '}
                    {event.titleBottom}
                  </h2>
                  <p className="text-xs text-[#8A8AAB]">
                    {event.venue} · {event.city} · {event.durationLabel}
                  </p>
                </div>

                {/* Showtime Selector */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#8A8AAB]">
                    <Clock className="h-3.5 w-3.5" /> Select Showtime
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {event.showtimes.map((slot) => {
                      const active = slot.id === activeShowtime?.id;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => setSelectedShowtimeId(slot.id)}
                          className={`rounded-2xl border px-2.5 py-2 text-left transition-all cursor-pointer ${
                            active
                              ? 'border-[#D53831] bg-[#D53831]/10 text-[#D53831]'
                              : 'border-black/10 dark:border-white/10 bg-[#F5F5FC] dark:bg-white/5'
                          }`}
                        >
                          <div className="text-xs font-bold truncate">{slot.timeLabel}</div>
                          <div className="text-[10px] opacity-75">{slot.seatsLeft} left</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Interactive Arena Seat Map */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#8A8AAB]">
                    <span>Row A: Front VIP (+4c) · Row B: Arena ({event.priceCoins}c)</span>
                    <span>Max 4 seats</span>
                  </div>
                  <div className="rounded-2xl bg-[#F5F5FC] dark:bg-white/5 p-3.5 border border-black/5 dark:border-white/10">
                    <div className="mb-2 mx-auto h-1.5 w-32 rounded-full bg-gradient-to-r from-[#D53831] via-[#9122FF] to-[#D53831] opacity-80" />
                    <p className="mb-3 text-center text-[10px] uppercase tracking-[0.2em] text-[#8A8AAB]">
                      360° Projection Stage
                    </p>
                    <div className="grid grid-cols-4 gap-2">
                      {SEAT_ROWS.map((seat) => {
                        const baseTaken = BASE_TAKEN_SEATS.has(seat);
                        const yours = userBookedSeats.has(seat);
                        const taken = baseTaken || yours;
                        const active = selectedSeats.includes(seat);
                        return (
                          <motion.button
                            key={seat}
                            type="button"
                            whileTap={{ scale: taken ? 1 : 0.92 }}
                            whileHover={{ scale: taken ? 1 : 1.05 }}
                            disabled={taken}
                            onClick={() => toggleSeat(seat)}
                            className={`rounded-xl py-2 text-xs font-bold transition-colors ${
                              yours
                                ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 cursor-not-allowed'
                                : baseTaken
                                  ? 'bg-black/5 dark:bg-white/5 text-[#8A8AAB]/40 line-through cursor-not-allowed'
                                  : active
                                    ? 'bg-[#D53831] text-white shadow-md shadow-[#D53831]/30 cursor-pointer'
                                    : 'bg-white dark:bg-white/10 hover:border-[#9122FF] border border-black/10 dark:border-white/10 cursor-pointer'
                            }`}
                          >
                            {yours ? `${seat} ✓` : seat}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Promo Code Input + Quick Chips */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#8A8AAB]">
                    <span className="flex items-center gap-1.5">
                      <Tag className="h-3.5 w-3.5" /> Promo Code
                    </span>
                    {activePromo && (
                      <span className="text-emerald-600 dark:text-emerald-400">
                        Applied: {activePromo.label}
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={promoCodeInput}
                      onChange={(e) => setPromoCodeInput(e.target.value)}
                      placeholder="Type code e.g. DRAGON20"
                      className="flex-1 rounded-xl border border-black/10 dark:border-white/15 bg-[#F5F5FC] dark:bg-white/5 px-3 py-2 text-xs font-mono uppercase outline-none focus:ring-2 focus:ring-[#9122FF]"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {event.promos.map((promo) => {
                      const active = activePromo?.id === promo.id;
                      return (
                        <button
                          key={promo.id}
                          type="button"
                          onClick={() =>
                            setPromoCodeInput(active ? '' : promo.code)
                          }
                          className={`rounded-full px-3 py-1 text-[11px] font-semibold border transition-all cursor-pointer ${
                            active
                              ? 'bg-[#9122FF] text-white border-[#9122FF]'
                              : 'bg-[#F5F5FC] dark:bg-white/5 border-black/10 dark:border-white/15 hover:border-[#9122FF]'
                          }`}
                        >
                          {promo.label} ({promo.code})
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Summary & Checkout */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F5F5FC] dark:bg-white/5 px-4 py-3 border border-black/5 dark:border-white/10">
                  <div>
                    <div className="text-xs text-[#8A8AAB]">
                      {selectedSeats.length} seat{selectedSeats.length > 1 ? 's' : ''} ({selectedSeats.join(', ')})
                      {discountAmount > 0 && ` · -${discountAmount} promo`}
                    </div>
                    <div className="flex items-center gap-1.5 text-lg font-bold">
                      <Coins className="h-4 w-4 text-[#9122FF]" />
                      {finalTotal} Coins
                      {user && (
                        <span className="text-xs font-normal text-[#8A8AAB]">
                          (Wallet: {user.walletBalance}c)
                        </span>
                      )}
                    </div>
                  </div>

                  {insufficientCoins ? (
                    <button
                      type="button"
                      onClick={handleQuickTopUp}
                      className="inline-flex items-center gap-1.5 rounded-2xl bg-[#9122FF] px-4 py-2.5 text-xs font-semibold text-white shadow-lg cursor-pointer hover:opacity-90"
                    >
                      <Plus className="h-4 w-4" /> Top Up +50 Coins
                    </button>
                  ) : (
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={handleConfirmBooking}
                      className="rounded-2xl bg-[#D53831] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#D53831]/30 cursor-pointer"
                    >
                      {user ? 'Confirm Booking' : 'Sign In & Book'}
                    </motion.button>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
