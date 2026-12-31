# Ares City OS

Ephraim Becker's personal website, presented as a city on Mars. Live at https://ephraimbecker.com.

The structure, design and coding rules are here, and they apply to every change:

@docs/ares-city-rules.md

Read `docs/ares-city-context.md` before designing anything new.

## Commands

- `npm run dev`: local development
- `npm run build`: static export to `out/`
- `npm start`: preview the export with `serve`. Don't change it back to `next start`, which doesn't support `output: 'export'`.

There are no tests or linter. Check a change by running the build, then looking at the affected pages at phone and desktop widths. The main mobile breakpoint is 900px.

## World building

New UI must be something that exists inside Ares City: a place, a device or a city service. Matching the colors isn't enough. A "View projects" button and featured project cards were removed from the homepage for this reason, so don't propose them there again. For a new visible element, describe the idea or show a mockup before building it.

Write site text in plain, first-person sentences. Visitors include people who have never coded, so a sentence with a technical term has to make sense without knowing the term, and still name it: “Next.js, a toolkit for making websites”. Explain it right there, not in a tooltip or glossary.

## Things that are easy to miss

- **Adding a sector** takes four changes: the page in `app/`, an entry with its names, spot in the city and background in `lib/city-navigation.js`, its theme in `components/ClientLayoutWrapper.js`, and its preview in `components/PlacePreview.js`.
- **The museum describes the site.** When navigation, the clock or the way the site is built changes, update the matching stop in `app/museum/stops.js`. Its How it works and Easter eggs scenes use the site's real header, clock, ride and project data. If the slates' look changes, restyle the copy in `app/museum/how-it-works.css` too. Experiments, History and Before Ares City show old versions, so leave them as they are.
- **How it works says what something does now.** Why something was replaced belongs in the museum's History, and ideas that were dropped belong in Experiments.
- **The first website was very personal.** The museum names its topics but never shows its entries, and the budget scenes use made-up amounts. Keep it that way.
- **Pages are prerendered at build time.** Anything based on the current time or the browser must be set in an effect, as `useMarsTime` does, or it will be stale or cause a hydration mismatch.
- **Portfolio search and the open shelf live in the URL.** Read them with `usePortfolioCriteria` and change them through the URL, not separate React state, so links and the back button keep working.
- **Adding a project** only takes an entry in `data/projects.json`; the README lists its slate fields. Set `made` only when it's known how the project was made.
- **Interest artwork is cached by version.** After editing an interest slide's SVG, raise the `?v=` number in `components/InterestVisuals.js`.
- **The Dynamic Island stays the same while someone reads.** Showing the open interest, project or museum stop in it was tried and removed, so don't add it back. Only the museum's demonstrations change it, with `previewIsland` (`lib/island-content.js`).
- **City view previews use the pages' own components**, so those must work twice on one page: no fixed ids that matter, and nothing that changes the whole document while closed.
- **Motion** needs a `prefers-reduced-motion` fallback, in both CSS and JavaScript animations.
- **Page images** should be WebP, sized for how large they display.

## Git

- Branch from `dev` as `feature/<name>` and open pull requests into `dev`.
- `main` is the live site. Merging `dev` into `main` deploys it through Cloudflare Pages, so only do that when asked.
- Start commit subjects with `feat:`, `fix:`, `perf:` or `chore:`.
