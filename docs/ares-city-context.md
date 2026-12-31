# 🪐 Ares City OS — System Context

## 🌌 What This Project Is

**Ares City OS** is a fictional, immersive spatial operating system simulation designed as a modern web-based showcase. 

It represents the central system interface of a highly advanced, utopian future Mars city (**Ares City**), where each key sector acts as an interactive node in the city's grid.

---

## 🏗 Core Concept

The website is structured as a **spatial city grid of interconnected sectors**:

- **Each Page = One Functional Sector** in Ares City.
- **Each Sector Features**:
  - A unique civic or personal function.
  - A dedicated immersive background environment representing pristine, high-tech Martian city architecture and lush biospheres.
  - A floating, glassmorphic interactive HUD overlay.

---

## 🏙 Current Sectors

- **Citizen Suite** (`/`): Ephraim's home and personal profile, with his biography, social links and interests.
- **Portfolio Archives** (`/portfolio`): Ephraim's nameplate above a rack of slates, one for each project, cut from the same smoked glass as the control room behind them. The glass is flat, without shine or glow, and cream marks whatever is active. Pulling one out gives a peek, and "See the full project" projects it as a hologram with everything in one view. Shelves group the slates, and maker's marks show whether a project was made by hand, with AI or both.
- **Ares City Museum** (`/museum`): Five exhibits, in this order: how the website works, its easter eggs, experiments that didn't stay, its history, and what came before Ares City, going back in time to the first website. A label at the bottom works like the guide a museum lends out: it says where someone is, and its Next and Back buttons, or scrolling, move them from stop to stop. “All exhibits” opens a list to jump around. The website itself changes to show what each label explains: the real Dynamic Island grows, the page steps back to show the city, in History one part at a time goes back to its old look, and in Before Ares City the older websites cover the whole page. Nothing points at the background artwork, so it can be replaced.

---

## 🧭 Navigation Concept

- The **city view** (`CityView.js`) is how people choose where to go. "Where to?" steps back until the page is a card beside previews of the other sectors, above the city. Each one has its plain name, biking time and distance. It opens by itself only on someone's first visit to the homepage. The previews are made from the pages' own parts (`PlacePreview.js`), not screenshots.
- The **Dynamic Island** shows what's happening right now: the current sector, the city view's question, the bike ride, or a search. Opening an interest or a project, or moving through the museum, doesn't change it.
- During a trip, the island shows the bike ride and counts down the minutes (`IslandRide.js`). The new page never waits for the ride.
- Navigation uses plain names (Home, Projects, Museum) so it makes sense to people who have never been here. The sector names come second.
- Sector transitions should feel smooth, avoiding harsh traditional web-page reloads.

---

## 🎨 Visual Philosophy (Utopian Futurism)

- **Pristine & Elegant**: Avoids grungy, industrial, or decaying "low-life cyberpunk" aesthetics. Ares City is a clean, bright, highly successful Martian civilization.
- **Glassmorphism & Holographics**: Floating translucent panels with subtle backdrops, crisp borders, and soft cyber-luminescent glow lines.
- **Modern Typography**: High-readability technical fonts (e.g., Outfit, Inter, or Orbitron) that look sleek and futuristic. Pages made of longer text, such as the museum, use Atkinson Hyperlegible Next (`--font-reading`).
- **Layered UI**: Dashboards float above the environment, preserving a beautiful depth-of-field between the UI and the high-fidelity cityscape.

---

### Solar Clock globe imagery

The Solar Clock uses a locally resized 768 × 768 WebP of *Global Color Views of Mars* (PIA00407), credited to NASA/JPL/USGS. Lighting and text contrast are added in CSS. [Image and credit](https://www.jpl.nasa.gov/images/pia00407-global-color-views-of-mars/) · [JPL Image Use Policy](https://www.jpl.nasa.gov/jpl-image-use-policy/)

The Earth clock uses a locally cropped and resized 768 × 768 WebP of NASA’s Apollo 17 *Blue Marble* photograph (AS17-148-22727). [Image and credit](https://www.nasa.gov/image-article/blue-marble-view-from-apollo-17/) · [NASA media usage guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/)

## 🧠 Interaction Philosophy

- **Functional Sophistication**: Interface panels look realistic, informative, and interactive, encouraging visitors to click around and explore datasets.
- **Micro-Animations**: Hover states, glowing pulses, and loading sequences respond organically to user interaction.
- **Subtle Feedback**: Clean auditory and visual cues reinforce a satisfying futuristic user experience.

---

## ⚙️ Technical Philosophy

- **Next.js and React**: Built with the App Router and exported as a static site (`output: 'export'`).
- **Plain CSS**: Shared styles live in `/styles/global.css`; page-specific styles live beside their page in `/app`.
- **Zero Bulk**: Prioritize beautiful codecrafting without bloated external dependencies.

---

## 🚀 Long-Term Vision

Ares City OS serves as a premier, immersive canvas to:
- Show off your engineering portfolio in an unforgettable, interactive format.
- Serve as a platform for rich spatial simulators and Mars-themed interactive experiences.
- Scale to a full XR/3D exploration environment.
