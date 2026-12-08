import { motion } from 'motion/react';
import svgPaths from '../imports/svg-29p7dayutm';
import {
  BoldTicketIcon,
  BookmarkStatIcon,
  Day02Glyph,
  DirectArrowIcon,
  DungeonDragonWordmark,
  HeartStatIcon,
  StarStatIcon,
} from './FigmaIcons';
import { AnimatedCounter } from './AnimatedCounter';
import type { EventItem } from '../types/app';

interface GlassTitleCardProps {
  event: EventItem;
  isLiked: boolean;
  isStarred: boolean;
  isSaved: boolean;
  onToggleLike: () => void;
  onToggleStar: () => void;
  onToggleSave: () => void;
  onBookTickets: () => void;
  variant?: 'desktop' | 'mobile';
}

export function GlassTitleCard({
  event,
  isLiked,
  isStarred,
  isSaved,
  onToggleLike,
  onToggleStar,
  onToggleSave,
  onBookTickets,
  variant = 'desktop',
}: GlassTitleCardProps) {
  const likesCount = event.likes + (isLiked ? 1 : 0);
  const starsCount = event.stars + (isStarred ? 1 : 0);
  const savesCount = event.saves + (isSaved ? 1 : 0);

  if (variant === 'mobile') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.1 }}
        className="rounded-[34px] border border-white/60 dark:border-white/15 bg-[#FAFAFF]/85 dark:bg-[#191b30]/82 backdrop-blur-xl p-5 shadow-2xl space-y-5"
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium tracking-[1.2px] text-[#040202] dark:text-white/80">
              {event.monthYear}
            </p>
            {event.dayNumber === '02' ? (
              <Day02Glyph className="mt-1 w-14 h-9 text-[#040202] dark:text-white" />
            ) : (
              <div className="text-4xl font-bold leading-none mt-0.5">{event.dayNumber}</div>
            )}
          </div>

          <div className="flex-1 flex justify-end">
            {event.isSvgDragonLogo ? (
              <DungeonDragonWordmark className="w-[170px] h-[78px] text-[#040202] dark:text-white" />
            ) : (
              <div className="text-right leading-none">
                <div className="text-xl font-extrabold uppercase tracking-tight">
                  {event.titleTop}
                </div>
                <div
                  className="text-2xl font-black uppercase tracking-tight"
                  style={{ color: event.accentColor }}
                >
                  {event.titleBottom}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          {/* Crimson Book Ticket Orb */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.92 }}
            onClick={onBookTickets}
            aria-label="Book tickets"
            className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[#D53831] text-white shadow-xl shadow-[#D53831]/40 cursor-pointer"
          >
            <motion.span
              aria-hidden="true"
              animate={{ scale: [1, 1.24, 1], opacity: [0.45, 0, 0.45] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-0 rounded-full bg-[#D53831]"
            />
            <BoldTicketIcon className="relative z-10 h-9 w-9" />
          </motion.button>

          {/* Stats Pill */}
          <div className="flex-1 flex items-center justify-around rounded-full bg-white dark:bg-[#232540] px-4 py-3.5 shadow-md">
            <motion.button
              type="button"
              whileTap={{ scale: 0.82 }}
              onClick={onToggleLike}
              aria-label={isLiked ? 'Unlike' : 'Like'}
              className="flex flex-col items-center gap-1 cursor-pointer"
            >
              <HeartStatIcon filled={isLiked} className="h-6 w-6" />
              <span className="text-[11px] font-bold">
                <AnimatedCounter value={likesCount} />
              </span>
            </motion.button>

            <div className="h-7 w-px border-r border-dashed border-black/20 dark:border-white/20" />

            <motion.button
              type="button"
              whileTap={{ scale: 0.82 }}
              onClick={onToggleStar}
              aria-label={isStarred ? 'Unrate' : 'Rate'}
              className="flex flex-col items-center gap-1 cursor-pointer"
            >
              <StarStatIcon filled={isStarred} className="h-6 w-6" />
              <span className="text-[11px] font-bold">
                <AnimatedCounter value={starsCount} />
              </span>
            </motion.button>

            <div className="h-7 w-px border-r border-dashed border-black/20 dark:border-white/20" />

            <motion.button
              type="button"
              whileTap={{ scale: 0.82 }}
              onClick={onToggleSave}
              aria-label={isSaved ? 'Remove bookmark' : 'Save to collection'}
              className="flex flex-col items-center gap-1 cursor-pointer"
            >
              <BookmarkStatIcon filled={isSaved} className="h-6 w-6" />
              <span className="text-[11px] font-bold">
                <AnimatedCounter value={savesCount} />
              </span>
            </motion.button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 28, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.52, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-[430px] xl:w-[492px] h-[290px] xl:h-[331px] select-none"
    >
      {/* Frosted Curvilinear Glass Shape (flipped vertically matching Frame6.tsx) */}
      <div className="absolute inset-0 scale-y-[-1]">
        <svg
          className="block size-full drop-shadow-[0_18px_45px_rgba(15,23,42,0.12)]"
          fill="none"
          preserveAspectRatio="none"
          viewBox="0 0 493 331"
        >
          <foreignObject height="378.758" width="540.025" x="-24" y="-24">
            <div
              style={{
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                clipPath: 'url(#glassCardClipDesktop)',
                height: '100%',
                width: '100%',
              }}
            />
          </foreignObject>
          <path
            d={svgPaths.p3211f400}
            className="fill-[#FAFAFF]/82 dark:fill-[#191b32]/84 stroke-white dark:stroke-white/20 transition-colors duration-300"
            strokeWidth="2"
          />
          <defs>
            <clipPath id="glassCardClipDesktop" transform="translate(24 24)">
              <path d={svgPaths.p3211f400} />
            </clipPath>
          </defs>
        </svg>
      </div>

      {/* Date (Oct, 2024 / 02) */}
      <div className="absolute left-[42px] xl:left-[48px] top-[40px] xl:top-[46px]">
        <p className="text-[11px] xl:text-[12px] font-medium tracking-[1.2px] text-[#040202] dark:text-white/80">
          {event.monthYear}
        </p>
        {event.dayNumber === '02' ? (
          <Day02Glyph className="mt-1.5 w-[56px] xl:w-[65px] h-[38px] xl:h-[43px] text-[#040202] dark:text-white" />
        ) : (
          <div className="text-4xl xl:text-[46px] font-bold leading-none mt-1 text-[#040202] dark:text-white">
            {event.dayNumber}
          </div>
        )}
      </div>

      {/* Stylized Title Wordmark */}
      <div className="absolute right-[34px] xl:right-[42px] top-[34px] xl:top-[40px]">
        {event.isSvgDragonLogo ? (
          <DungeonDragonWordmark className="w-[205px] xl:w-[237px] h-[94px] xl:h-[109px] text-[#040202] dark:text-white" />
        ) : (
          <div className="text-right leading-none pt-1">
            <div className="text-2xl xl:text-3xl font-extrabold uppercase tracking-tight text-[#040202] dark:text-white">
              {event.titleTop}
            </div>
            <div
              className="text-3xl xl:text-4xl font-black uppercase tracking-tight mt-0.5"
              style={{ color: event.accentColor }}
            >
              {event.titleBottom}
            </div>
          </div>
        )}
      </div>

      {/* Glowing Crimson Book Tickets Orb */}
      <motion.button
        type="button"
        onClick={onBookTickets}
        whileHover={{ scale: 1.09, rotate: 4 }}
        whileTap={{ scale: 0.92 }}
        aria-label="Book tickets"
        title="Book VIP Tickets"
        className="group absolute left-[4px] xl:left-[6px] bottom-[22px] xl:bottom-[26px] flex h-[102px] w-[102px] xl:h-[117px] xl:w-[117px] items-center justify-center rounded-full bg-[#D53831] text-white shadow-[0_16px_42px_rgba(213,56,49,0.52)] cursor-pointer"
      >
        <motion.span
          aria-hidden="true"
          animate={{ scale: [1, 1.22, 1], opacity: [0.45, 0, 0.45] }}
          transition={{ duration: 2.3, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute inset-0 rounded-full bg-[#D53831]"
        />
        <div className="relative z-10 flex items-center justify-center">
          <BoldTicketIcon className="h-11 w-11 xl:h-[50px] xl:w-[50px]" />
          <DirectArrowIcon
            flipped
            className="absolute -right-2.5 bottom-0 h-6 w-6 text-white drop-shadow group-hover:translate-x-0.5 transition-transform"
          />
        </div>
      </motion.button>

      {/* Social Stats Pill */}
      <div className="absolute right-[20px] xl:right-[26px] bottom-[26px] xl:bottom-[32px] flex h-[100px] xl:h-[115px] w-[274px] xl:w-[308px] items-center justify-around rounded-[64px] bg-white dark:bg-[#232540] px-5 shadow-[0_4px_60px_rgba(218,220,245,0.45)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.35)]">
        <motion.button
          type="button"
          whileHover={{ scale: 1.12, y: -2 }}
          whileTap={{ scale: 0.84 }}
          onClick={onToggleLike}
          aria-label={isLiked ? 'Unlike' : 'Like'}
          className="flex flex-col items-center gap-1.5 cursor-pointer"
        >
          <HeartStatIcon filled={isLiked} className="h-7 w-7" />
          <span className="text-[12px] font-bold text-[#040202] dark:text-white">
            <AnimatedCounter value={likesCount} />
          </span>
        </motion.button>

        <div className="h-9 w-px border-r border-dashed border-black/25 dark:border-white/25" />

        <motion.button
          type="button"
          whileHover={{ scale: 1.12, y: -2 }}
          whileTap={{ scale: 0.84 }}
          onClick={onToggleStar}
          aria-label={isStarred ? 'Unrate' : 'Rate'}
          className="flex flex-col items-center gap-1.5 cursor-pointer"
        >
          <StarStatIcon filled={isStarred} className="h-7 w-7" />
          <span className="text-[12px] font-bold text-[#040202] dark:text-white">
            <AnimatedCounter value={starsCount} />
          </span>
        </motion.button>

        <div className="h-9 w-px border-r border-dashed border-black/25 dark:border-white/25" />

        <motion.button
          type="button"
          whileHover={{ scale: 1.12, y: -2 }}
          whileTap={{ scale: 0.84 }}
          onClick={onToggleSave}
          aria-label={isSaved ? 'Remove bookmark' : 'Save to collection'}
          className="flex flex-col items-center gap-1.5 cursor-pointer"
        >
          <BookmarkStatIcon filled={isSaved} className="h-7 w-7" />
          <span className="text-[12px] font-bold text-[#040202] dark:text-white">
            <AnimatedCounter value={savesCount} />
          </span>
        </motion.button>
      </div>
    </motion.div>
  );
}
