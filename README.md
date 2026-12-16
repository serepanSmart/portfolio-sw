# ⚔️ SERHII VOVNA — STAR WARS PORTFOLIO

> "May the clean code be with you."

A personal developer portfolio themed after the Star Wars universe, featuring an interactive 3D Mos Eisley cityscape and a C3PO AI assistant that answers questions about Serhii.

<img width="54" height="100" alt="Screenshot 2026-03-26 at 17 08 20" src="https://github.com/user-attachments/assets/86e59825-4612-4d08-99ea-96e03e3dccee" />

🔗 **Live Demo:** https://portfolio-swtwo.vercel.app/

---

## 🚀 Quick Start

### Online
Just open the [live demo](https://portfolio-swtwo.vercel.app/)

### Local Development

```bash
# Clone the repository
git clone https://github.com/serepanSmart/portfolio-sw.git
cd portfolio-sw

# Install dependencies
npm install

# Configure environment (required for C3PO chat)
cp .env.example .env.local
# Add your Groq API key: VITE_GROQ_API_KEY=gsk_...
# Get a free key at console.groq.com

# Start dev server
npm run dev
# Open http://localhost:5173
```

```bash
# Production build
npm run build

# Preview production build
npm run preview
```

---

## 🛠️ Tech Stack

| Layer | Libraries |
|---|---|
| UI | React 19, TypeScript, CSS Modules |
| 3D World | Three.js, React Three Fiber (`@react-three/fiber`) |
| State | Zustand 5 |
| Build | Vite 7 |
| AI Chat | Groq SDK (`llama` / `qwen` models) |
| Contact Form | Formspree (`@formspree/react`) |
| GPU Detection | `detect-gpu` |

---

## 📁 Project Structure

```
portfolio-sw/
├── index.html                         # Entry HTML + FOWT prevention script
├── vite.config.ts                     # Vite + path aliases (@/)
├── tsconfig.json                      # TS project references
├── tsconfig.app.json                  # Strict app TS config
├── eslint.config.js                   # Flat ESLint config
│
├── public/
│   ├── favicon.svg                    # Lightsaber + "SV" initials
│   ├── fonts/star-jedi/               # Star Jedi .woff2 / .woff
│   ├── icons/                         # SW character SVG icons
│   └── images/portfolio/              # Project screenshots (.webp)
│
└── src/
    ├── App.tsx                        # Root layout + React.lazy sections
    ├── data.ts                        # All portfolio content (single source of truth)
    ├── main.tsx                       # Entry + synchronous theme init
    │
    ├── components/
    │   ├── features/                  # Page sections
    │   │   ├── header/                #   Fixed nav + saber/death star toggle
    │   │   ├── hero/                  #   "A long time ago..." + SW logo name
    │   │   ├── about/                 #   Bio + Jedi Traits (SW icons) + Stats
    │   │   ├── skills/                #   Grouped animated skill bars
    │   │   ├── experience/            #   Timeline with mission log cards
    │   │   ├── clients/               #   Allied Forces grid + saber accents
    │   │   ├── portfolio/             #   Filterable projects + HUD cards
    │   │   ├── certifications/        #   Holocron certification badges
    │   │   ├── contact/               #   Formspree form + contact details
    │   │   ├── chat/                  #   C3PO AI assistant modal
    │   │   └── footer/                #   Random SW quotes + social links
    │   │
    │   ├── ui/                        # Reusable primitives
    │   │   ├── star-field/            #   Hyperspace canvas animation
    │   │   ├── section/               #   SW-titled section wrapper
    │   │   ├── loader/                #   Lightsaber ignite loading animation
    │   │   ├── scroll-to-top/         #   FAB button
    │   │   ├── resizer/               #   Drag handle for split layout
    │   │   ├── badge/                 #   Tech tag pills
    │   │   ├── skill-bar/             #   Animated progress bars
    │   │   └── social-icon/           #   Inline SVG social icons
    │   │
    │   └── world/                     # 3D Mos Eisley cityscape (Three.js / R3F)
    │       ├── world-pane.tsx         #   Split-layout panel host
    │       ├── world-canvas.tsx       #   R3F Canvas + scene root
    │       ├── config/                #   District definitions, sky config
    │       ├── core/                  #   Camera input, math, frame driver, DPR
    │       ├── geometry/              #   Buildings, droids, vehicles, props
    │       ├── layout/                #   City grid, ground, routes
    │       ├── overlay/               #   HUD labels, toolbar, zoom controls
    │       └── scene/                 #   Camera rig, city, terrain, traffic, crowd
    │
    ├── hooks/
    │   ├── use-theme.ts               # Theme convenience wrapper
    │   ├── use-section-spy.ts         # Active nav section tracking
    │   ├── use-intersection-observer.ts # Scroll-triggered reveal animations
    │   ├── use-scroll-to-top.ts       # FAB visibility + scroll action
    │   └── use-random-quote.ts        # Random Star Wars quote picker
    │
    ├── models/                        # TypeScript domain types
    ├── stores/
    │   ├── theme-store.ts             # Zustand dark/light + localStorage
    │   ├── layout-store.ts            # Split-pane width ratio
    │   ├── section-store.ts           # Active section tracking
    │   └── world-store.ts             # 3D world state (quality, district)
    │
    ├── services/
    │   └── chat-service.ts            # Groq API wrapper (C3PO assistant)
    │
    ├── runtime/
    │   ├── activity.ts                # User activity / idle detection
    │   └── navigation.ts              # Section scroll helpers
    │
    ├── utils/
    │   ├── css-vars.ts                # CSS custom property helpers
    │   └── motion.ts                  # Reduced motion utilities
    │
    └── styles/
        ├── variables.css              # CSS custom properties + theme tokens
        └── reset.css                  # Modern CSS reset + SW defaults
```

---

## ⚡ Features

### 🌆 Interactive 3D Mos Eisley World
Built with Three.js and React Three Fiber. A procedurally generated Star Wars cityscape split-pane alongside the portfolio content. Left-drag to orbit, scroll to zoom, double-click to reset. Navigates to the relevant city district as you scroll through portfolio sections. Adapts rendering quality via `detect-gpu` for low-end devices. Supports 2-finger pan on touch and mobile vertical resizing.

### 🌑 Dark Side / ☀️ Light Side Toggle
Theme managed by Zustand store with localStorage persistence. Zero FOWT (Flash of Wrong Theme) — an inline script in the HTML head reads stored preference synchronously before first paint. Toggle button shows a Lightsaber SVG in dark mode and a Death Star SVG in light mode.

### 🤖 C3PO AI Chat Assistant
Powered by the Groq API (`llama`/`qwen` models). C3PO answers questions about Serhii's experience, skills and certifications in character — with Jedi wisdom and Star Wars references. Requires `VITE_GROQ_API_KEY` in `.env.local`.

### 🚀 Hyperspace Starfield
HTML5 Canvas with 200 stars using 3D→2D perspective projection. Stars fly from a central vanishing point toward the viewer. Motion streaks drawn from each star's previous position. Semi-transparent frame clearing creates natural motion blur. Static subtle dots in light mode. 60fps via `requestAnimationFrame`.

### 🎬 Opening Sequence
"A long time ago in a galaxy far, far away...." fades in (blue text) → fades out → `serhii vovna` reveals with Star Wars border lines + Star Jedi font → subtitle, tagline, CTA buttons and social links fade up.

### 📡 Working Contact Form
Powered by `@formspree/react`. Per-field validation, loading/success/error states. No backend required — works on any static host.

### ♿ Accessibility
- Semantic HTML (`section`, `nav`, `header`, `main`, `footer`)
- `aria-label`, `aria-hidden`, `aria-expanded` throughout
- `:focus-visible` keyboard navigation styles
- `prefers-reduced-motion` disables all animations
- `noscript` fallback with contact info and links

---

## 🔧 Available Scripts

```bash
npm run dev           # Start Vite dev server (port 5173)
npm run build         # tsc -b && vite build
npm run preview       # Preview production build locally
npm run lint          # ESLint on all TS/TSX files
npm run lint:fix      # ESLint with auto-fix
npm run type-check    # TypeScript check (no emit)
npm run format        # Prettier format
npm run format:check  # Prettier check (CI-safe)
```

Pre-commit hooks (husky + lint-staged) run ESLint and Prettier automatically on staged files.
