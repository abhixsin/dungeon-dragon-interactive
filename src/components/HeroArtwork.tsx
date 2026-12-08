import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import type { EventItem } from '../types/app';

interface HeroArtworkProps {
  event: EventItem;
  dragonSrc: string;
  guardianSrc: string;
  nullSrc: string;
  eclipseSrc: string;
  isDarkMode: boolean;
}

const FLOATING_EMBERS = [
  { id: 1, x: '18%', y: '24%', size: 8, delay: 0, dur: 4.2 },
  { id: 2, x: '78%', y: '18%', size: 6, delay: 0.9, dur: 3.8 },
  { id: 3, x: '62%', y: '34%', size: 10, delay: 1.5, dur: 5.0 },
  { id: 4, x: '28%', y: '62%', size: 7, delay: 0.4, dur: 4.5 },
  { id: 5, x: '84%', y: '56%', size: 9, delay: 2.1, dur: 4.8 },
];

export function HeroArtwork({
  event,
  dragonSrc,
  guardianSrc,
  nullSrc,
  eclipseSrc,
  isDarkMode,
}: HeroArtworkProps) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 20 });

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [4, -4]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-5, 5]);
  const translateX = useTransform(smoothX, [-0.5, 0.5], [-14, 14]);
  const translateY = useTransform(smoothY, [-0.5, 0.5], [-10, 10]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const activeArtSrc =
    event.artworkMode === 'dragon'
      ? dragonSrc
      : event.artworkMode === 'guardian'
        ? guardianSrc
        : event.artworkMode === 'null-void'
          ? nullSrc
          : eclipseSrc;

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative h-full w-full overflow-hidden select-none"
      style={{ perspective: 1100 }}
    >
      {/* Dynamic Ambient Aura */}
      <motion.div
        animate={{
          scale: [1, 1.08, 1],
          opacity: isDarkMode ? [0.35, 0.52, 0.35] : [0.22, 0.36, 0.22],
        }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-16 right-1/4 h-72 w-72 sm:h-96 sm:w-96 rounded-full blur-3xl"
        style={{ backgroundColor: event.glowColor }}
      />
      <motion.div
        animate={{
          scale: [1.05, 0.95, 1.05],
          opacity: isDarkMode ? [0.28, 0.45, 0.28] : [0.18, 0.3, 0.18],
        }}
        transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute bottom-10 left-1/3 h-64 w-64 sm:h-80 sm:w-80 rounded-full blur-3xl"
        style={{ backgroundColor: event.accentColor }}
      />

      {/* Floating ambient particles */}
      {FLOATING_EMBERS.map((ember) => (
        <motion.span
          key={ember.id}
          aria-hidden="true"
          className="pointer-events-none absolute rounded-full z-20"
          style={{
            left: ember.x,
            top: ember.y,
            width: ember.size,
            height: ember.size,
            backgroundColor: ember.id % 2 === 0 ? event.accentColor : event.glowColor,
            boxShadow: `0 0 14px ${ember.id % 2 === 0 ? event.accentColor : event.glowColor}`,
          }}
          animate={{
            y: [0, -18, 0],
            opacity: [0.3, 0.9, 0.3],
            scale: [0.85, 1.25, 0.85],
          }}
          transition={{
            duration: ember.dur,
            delay: ember.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}

      {event.artworkMode === 'dragon' ? (
        <motion.div
          style={{ rotateX, rotateY, x: translateX, y: translateY }}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative h-full w-full flex items-center justify-center"
        >
          <motion.img
            src={dragonSrc}
            alt="Dungeon & Dragon Illustrated Hero"
            animate={{ y: [0, -7, 0] }}
            transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
            className="h-full w-full object-cover object-center scale-[1.12] lg:scale-100 lg:object-contain xl:object-cover pointer-events-none"
            style={{
              filter: isDarkMode
                ? 'drop-shadow(0 20px 55px rgba(213,56,49,0.35)) contrast(1.04)'
                : 'drop-shadow(0 18px 36px rgba(15,23,42,0.12))',
            }}
          />
        </motion.div>
      ) : (
        <motion.div
          style={{ rotateX, rotateY, x: translateX, y: translateY }}
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative h-full w-full flex items-center justify-center p-3 sm:p-6"
        >
          {/* Rotating kinetic orbital ring behind artwork */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 38, repeat: Infinity, ease: 'linear' }}
            className="pointer-events-none absolute h-[280px] w-[280px] sm:h-[460px] sm:w-[460px] rounded-full border-2 border-dashed opacity-35"
            style={{ borderColor: event.accentColor }}
          />
          <motion.img
            src={activeArtSrc}
            alt={`${event.titleTop} ${event.titleBottom} Illustrated Hero`}
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className={`relative z-10 pointer-events-none ${
              event.artworkMode === 'guardian'
                ? 'h-[86%] max-h-[680px] w-auto rounded-[42px] object-contain shadow-2xl ring-4 ring-white/40 dark:ring-white/15'
                : 'h-[88%] max-h-[700px] w-auto max-w-[92%] rounded-[48px] object-contain shadow-[0_24px_70px_rgba(15,23,42,0.18)] ring-4 ring-white/50 dark:ring-white/15'
            }`}
          />
        </motion.div>
      )}
    </div>
  );
}
