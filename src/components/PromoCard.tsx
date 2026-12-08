import { motion } from 'motion/react';
import { Check } from 'lucide-react';
import svgPaths from '../imports/svg-29p7dayutm';
import { TagIcon } from './FigmaIcons';
import type { PromoOffer } from '../types/app';

interface PromoCardProps {
  promos: PromoOffer[];
  readyCount: number;
  claimedPromos: string[];
  onClaimPromo: (promo: PromoOffer) => void;
  variant?: 'desktop' | 'mobile';
}

const PILL_ROTATIONS = [-2.5, 0.5, 11];

export function PromoCard({
  promos,
  readyCount,
  claimedPromos,
  onClaimPromo,
  variant = 'desktop',
}: PromoCardProps) {
  if (variant === 'mobile') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.16, duration: 0.45 }}
        className="relative rounded-[32px] bg-white/95 dark:bg-[#1a1b30]/95 p-5 shadow-xl border border-black/5 dark:border-white/10 space-y-4"
      >
        <div className="flex items-center justify-between">
          <div>
            <span className="text-sm font-medium text-[#8A8AAA]">Promo</span>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-semibold leading-none">{readyCount}</span>
              <span className="text-sm text-[#8A8AAB]">ready</span>
            </div>
          </div>
          <motion.div
            whileHover={{ rotate: 15, scale: 1.08 }}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-[#040202] dark:bg-white text-white dark:text-[#040202] shadow-md"
          >
            <TagIcon className="h-6 w-6" />
          </motion.div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {promos.map((promo, i) => {
            const isClaimed = claimedPromos.includes(promo.code);
            return (
              <motion.button
                key={promo.id}
                type="button"
                whileHover={{ scale: 1.06, rotate: 0 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => onClaimPromo(promo)}
                style={{ rotate: `${PILL_ROTATIONS[i % PILL_ROTATIONS.length] / 2}deg` }}
                className={`relative overflow-hidden rounded-full border px-4 py-2.5 text-sm font-medium shadow-sm transition-colors cursor-pointer ${
                  isClaimed
                    ? 'border-[#9122FF] bg-[#9122FF]/12 text-[#9122FF] dark:text-[#d2a3ff]'
                    : 'border-[#d5d5eb] dark:border-white/15 bg-white dark:bg-[#23253f] text-[#040202] dark:text-white'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  {isClaimed && <Check className="h-3.5 w-3.5" />}
                  {promo.label}
                </span>
              </motion.button>
            );
          })}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 26, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4 }}
      className="relative w-[275px] xl:w-[305px] h-[250px] xl:h-[275px] select-none"
    >
      {/* Curvilinear Figma Card SVG Shape */}
      <svg
        className="block size-full drop-shadow-[0_14px_40px_rgba(24,25,60,0.08)]"
        fill="none"
        preserveAspectRatio="none"
        viewBox="0 0 305 275"
      >
        <path
          d={svgPaths.p18876500}
          className="fill-white dark:fill-[#1d1e33] transition-colors duration-300"
        />
      </svg>

      {/* Top-Right Dark Tag Orb */}
      <motion.div
        whileHover={{ rotate: 18, scale: 1.08 }}
        transition={{ type: 'spring', stiffness: 300, damping: 18 }}
        className="absolute right-[19px] top-[18px] flex h-[50px] w-[50px] xl:h-[58px] xl:w-[58px] items-center justify-center rounded-full bg-[#040202] dark:bg-white text-white dark:text-[#040202] shadow-lg"
      >
        <TagIcon className="h-6 w-6 xl:h-7 xl:w-7" />
      </motion.div>

      {/* Tilted Interactive Promo Pills */}
      <div className="absolute left-[26px] xl:left-[34px] top-[30px] xl:top-[36px] right-[72px] flex flex-col items-start gap-2">
        {promos[0] && (
          <motion.button
            type="button"
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0, rotate: -2 }}
            transition={{ delay: 0.25, type: 'spring', stiffness: 280 }}
            whileHover={{ scale: 1.08, rotate: 0 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => onClaimPromo(promos[0])}
            className={`relative overflow-hidden rounded-full border px-4 py-2 xl:px-5 xl:py-2.5 text-sm xl:text-[15px] font-medium shadow-[0_6px_28px_rgba(218,220,245,0.45)] dark:shadow-none cursor-pointer transition-colors ${
              claimedPromos.includes(promos[0].code)
                ? 'border-[#9122FF] bg-[#9122FF] text-white'
                : 'border-[#d5d5eb] dark:border-white/15 bg-white dark:bg-[#262845] text-[#040202] dark:text-white'
            }`}
          >
            <span className="pointer-events-none absolute inset-y-0 w-10 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer" />
            <span className="relative flex items-center gap-1.5 whitespace-nowrap">
              {claimedPromos.includes(promos[0].code) && <Check className="h-3.5 w-3.5" />}
              {promos[0].label}
            </span>
          </motion.button>
        )}

        <div className="flex items-center gap-1.5">
          {promos[1] && (
            <motion.button
              type="button"
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0, rotate: 0 }}
              transition={{ delay: 0.32, type: 'spring', stiffness: 280 }}
              whileHover={{ scale: 1.08, rotate: -2 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => onClaimPromo(promos[1])}
              className={`rounded-full border px-3.5 py-2 xl:px-4 xl:py-2.5 text-sm xl:text-[15px] font-medium shadow-[0_6px_28px_rgba(218,220,245,0.45)] dark:shadow-none cursor-pointer transition-colors ${
                claimedPromos.includes(promos[1].code)
                  ? 'border-[#9122FF] bg-[#9122FF] text-white'
                  : 'border-[#d5d5eb] dark:border-white/15 bg-white dark:bg-[#262845] text-[#040202] dark:text-white'
              }`}
            >
              <span className="flex items-center gap-1 whitespace-nowrap">
                {claimedPromos.includes(promos[1].code) && <Check className="h-3.5 w-3.5" />}
                {promos[1].label}
              </span>
            </motion.button>
          )}

          {promos[2] && (
            <motion.button
              type="button"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0, rotate: 14 }}
              transition={{ delay: 0.38, type: 'spring', stiffness: 280 }}
              whileHover={{ scale: 1.08, rotate: 0 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => onClaimPromo(promos[2])}
              className={`rounded-full border px-3.5 py-2 xl:px-4 xl:py-2.5 text-sm xl:text-[15px] font-medium shadow-[0_6px_28px_rgba(218,220,245,0.45)] dark:shadow-none cursor-pointer transition-colors ${
                claimedPromos.includes(promos[2].code)
                  ? 'border-[#9122FF] bg-[#9122FF] text-white'
                  : 'border-[#d5d5eb] dark:border-white/15 bg-white dark:bg-[#262845] text-[#040202] dark:text-white'
              }`}
            >
              <span className="flex items-center gap-1 whitespace-nowrap">
                {claimedPromos.includes(promos[2].code) && <Check className="h-3.5 w-3.5" />}
                {promos[2].label}
              </span>
            </motion.button>
          )}
        </div>
      </div>

      {/* Bottom Promo Ready Counter */}
      <div className="absolute left-[36px] xl:left-[44px] bottom-[24px] xl:bottom-[28px]">
        <div className="text-xl xl:text-[24px] font-medium text-[#8A8AAA] leading-tight">
          Promo
        </div>
        <div className="mt-0.5 flex items-baseline gap-2.5">
          <span className="text-4xl xl:text-[48px] font-medium leading-none text-[#040202] dark:text-white">
            {readyCount}
          </span>
          <span className="text-sm xl:text-[16px] text-[#8A8AAB]">ready</span>
        </div>
      </div>
    </motion.div>
  );
}
