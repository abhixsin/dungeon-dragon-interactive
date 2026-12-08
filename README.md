# C4 × Dungeon & Dragon — Interactive Experience

An animated, responsive, full-featured event showcase and ticketing web application crafted from a Figma Make prototype using **React 19**, **TypeScript**, **Tailwind CSS v4**, and **Motion (`motion/react`)**.

## Screenshots

### Desktop Showcase (Light Mode)
![Desktop Showcase](./screenshots/desktop-showcase.png)

### Dark Mode · The Null World
![Dark Mode Showcase](./screenshots/dark-the-null.png)

## Features

- **4 Interactive Event Worlds**: *Dungeon & Dragon*, *The Null*, *Guardian Spirits*, and *Crimson Eclipse* with bespoke anime-fantasy artwork, pointer-driven 3D parallax, floating ember particles, and `AnimatePresence` transitions.
- **Email Authentication Hub**: Sign in with Email + Password, 6-Digit Email Code (OTP with inbox preview), Create Account, or Instant Demo (`explorer@c4dragon.io`). Sessions, VIP tier, saved items, and wallet persist in `localStorage`.
- **Interactive Seat Booking & QR Digital Passes**: Showtime selector, tiered arena seat map (`Row A` Front VIP & `Row B` Standard), manual & click-to-apply promo codes (`DRAGON20`, `NULL15`, `SPIRIT25`, `ECLIPSE20`), SVG QR pass generation, `.svg` pass download, and ticket cancellation with automatic coin refunds.
- **Wallet & Transaction Ledger**: Instant coin top-ups (`+25`, `+50`, `+100`) and full transaction history.
- **Showtimes, Venue Guide & Verified Reviews**: Slide-over Event Guide drawer with showtime availability and interactive 1–5 star attendee reviews.
- **Search, Filter & Sort**: `Ctrl+K` / `Cmd+K` Spotlight search modal plus live filtering and sorting in Events & Grid views.
- **Responsive Across All Screens**: Curvilinear sidebar artboard on Desktop (`1024px+`) and adaptive sticky header + floating bottom dock on Tablet and Mobile (`320px–1023px`), honoring `prefers-reduced-motion`.

## Local Development

```bash
npm install
npm run dev
```

Build for production / GitHub Pages (`docs/`):

```bash
npm run build
```
