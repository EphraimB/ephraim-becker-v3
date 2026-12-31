# 🪐 Ares City OS — Architecture Rules

## 🎯 Core Principle
This project is an immersive **spatial operating system simulation of a futuristic Mars city (Ares City)**, not a traditional website. 

Each page represents a physical, highly advanced sector of a Martian dome city. The system must feel pristine, utopian, and modular.

---

## 🧱 Folder Structure Rules (STRICT)

The site is a Next.js App Router project, exported as static files. These top-level directories are in use:

- `/app` ➔ One folder per sector route (`/`, `/portfolio`, `/museum`), with page-specific CSS beside its page
- `/components` ➔ Reusable UI components shared between sectors (e.g., `DynamicIsland.js`, `SolClock.js`). Section titles use `SectionHeader.js` and windows close with `CloseButton.js`
- `/lib` ➔ Shared logic with no UI (navigation, portfolio search, Mars time)
- `/data` ➔ JSON content: `personal.json`, `interests.json`, `projects.json`
- `/styles` ➔ `global.css`: design tokens and styles shared by every sector
- `/public` ➔ Files the live site serves. Only put a file here if a page uses it
- `/assets/images` ➔ Source artwork that no page currently uses
- `/assets/ai-prompts` ➔ Prompt library for generating Ares City artwork
- `/docs` ➔ Core system documentation, with the README's screenshots in `/docs/images`

---

## 🚫 Forbidden Actions

- **Do NOT create new top-level folders** (stick strictly to the structure above).
- **Do NOT inject dirty or grungy visual assets**. Ares City is clean, optimistic, and utopian.
- **Do NOT mix presentation styles** arbitrarily—always use CSS variables defined in a global design token sheet.
- **Do NOT add dependencies** beyond Next.js and React unless explicitly requested.
- **Do NOT leave replaced code behind**. When a feature is replaced, delete its old components, styles, data and images in the same change.

---

## 🧠 Design Philosophy

- **Spatial UI Canvas**: The application behaves like an interactive game dashboard or a tactical command HUD.
- **Atmospheric Depth**: Beautiful, high-resolution full-screen background cityscapes (e.g., glass biosphere domes, floating cyber-botanical sectors) sit behind a sharp floating UI layer.
- **Holographic Glassmorphism**: Use translucent glass effects, fine cyan/amber neon borders, clean shadows, and soft ambient glow backdrops. 
- **User-Centric Hub**: The **Citizen Suite** acts as a personalized terminal for showcasing your professional bio, skills, and portfolio projects.

---

## 🏙 Sector System Rules

Each sector page must adhere to these rules:
- **Prism Background**: A single high-definition, full-screen background image portraying the clean utopian sector.
- **Distinct System Role**: A clear operational interface (e.g., transit control, atmosphere metrics, quantum comms, or portfolio cards).
- **Translucent HUD Panels**: Floating data windows that never crowd or dominate the scenic background environment.

---

## 🗺 Navigation

- **Primary Navigation**: The **Dynamic Island** header and the city view that its "Where to?" button opens. Destinations are listed in `lib/city-navigation.js`.
- **Spatial Transitions**: Moving between sectors should feel like travel, not a sudden page reload.

---

## ⚙️ Coding Guidelines

- Use React components, plain CSS with variables, and modern JavaScript.
- Maintain documentation integrity: do not strip comments or architectural descriptions.
- Optimize and compress background images to ensure smooth rendering and rapid loading.
