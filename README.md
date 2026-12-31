# Ares City OS

My personal website, set in a city on Mars. Instead of scrolling through a standard developer portfolio, you travel around Ares City: visit my home, search the project archives and see how the city was built at the museum.

**Visit it at [ephraimbecker.com](https://ephraimbecker.com).**

![The Citizen Suite, with my profile and interests in front of a domed city on Mars](docs/images/citizen-suite.webp)

## Places to visit

| Sector | Page | What's there |
| --- | --- | --- |
| Citizen Suite | `/` | My bio, social links and interests |
| Portfolio Archives | `/portfolio` | My projects, on a rack of glass slates you can pull out for a peek |
| Ares City Museum | `/museum` | How the site works, its easter eggs, experiments and history, and the websites before it |

![The city view, with previews of the projects, home and museum above Ares City and the biking time to each one](docs/images/city-view.webp)

![The Portfolio Archives, with a rack of glass project slates and one pulled out for a peek](docs/images/portfolio-archives.webp)

![The Ares City Museum, with the Dynamic Island enlarged above a label that explains it](docs/images/museum.webp)

## Highlights

- **The city view.** Press "Where to?" and you step back until you can see the whole city, with a preview of each place and how long it takes to bike there. Pick one to zoom in. It opens by itself the first time someone visits the homepage.
- **A Dynamic Island for Ares City.** The bar at the top shows where you are. Between pages, it shows me biking there and counts down the minutes, while the new page opens right away.
- **A working Mars clock.** It shows the Mars year, the sol (a day on Mars) and how much of the sol has passed. Open it to compare Mars and Earth time.
- **Search that understands phrases.** Try "projects using Blender" or "projects between 2014 and 2016" in the archives.
- **Shareable views.** Archive searches, shelves and open projects are saved in the URL, so you can link straight to them.
- **Reduced motion support.** Animations are cut back for visitors who ask their device for less motion.

## Built with

Next.js 16 (App Router), React 19 and plain CSS, with no other runtime dependencies. The site is exported as static files and hosted on Cloudflare Pages.

I vibe coded Ares City with AI: I directed the work, checked the math, and refined the navigation and colors. The museum covers how it works, how it changed along the way and what I made before it.

## Running it locally

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Then open [localhost:3000](http://localhost:3000).

To build the static site and preview the result:

```bash
npm run build   # writes the site to out/
npm start       # serves out/ at localhost:3000
```

## Updating the content

Most of the text lives in `data/`, so it can change without touching any components:

| File | What it holds |
| --- | --- |
| `data/personal.json` | Name, studies, bio, birth date, profile photo and social links |
| `data/interests.json` | Interests and their slides |
| `data/projects.json` | Projects and what their slates show |

The museum's labels are in `app/museum/stops.js`, in the order visitors see them. Each exhibit has its own component and stylesheet beside it.

### Adding a project

Add an entry to `data/projects.json`. These fields control its slate in the rack:

| Field | What it does |
| --- | --- |
| `shelf` | The shelf it sits on. A new name adds a new shelf |
| `technologies` | What it was built with. `name` is the tool, and `use` finishes the sentence for people who don't know it: "MediaPipe to follow your face" |
| `made` | Its maker's mark: `"hand"`, `"ai"`, or `["hand", "ai"]` for both. Leave it out for no mark |
| `hook` | The few words on the slate's edge. About 36 characters fit on a phone |
| `story` | What I did, shown in the peek |
| `front` | Its place at the front of the rack. Slates without a number follow, newest first |
| `award` | Optional. Adds a star and a label |
| `cover` | Optional. The peek's picture, if it isn't `image` or the first of `images` |
| `thumb` | Optional. A 192 × 128 WebP for the slate's edge, in `public/projects/thumbs/` |

The rack shows 10 slates at a time once a shelf has more than 12.

## Project structure

```text
app/          One folder per sector, with its CSS beside it
components/   UI shared between sectors
lib/          Navigation, portfolio search and Mars time
data/         Site content as JSON
styles/       Design tokens and shared styles
public/       Files the live site serves
assets/       Unused source artwork and the AI image prompts
docs/         Concept, project rules and README screenshots
```

- [City concept](docs/ares-city-context.md): the idea and the visual style
- [Project rules](docs/ares-city-rules.md): the folder structure and coding guidelines

## Credits

The clock's globes use NASA imagery: [Global Color Views of Mars](https://www.jpl.nasa.gov/images/pia00407-global-color-views-of-mars/) (NASA/JPL/USGS) and Apollo 17's [Blue Marble](https://www.nasa.gov/image-article/blue-marble-view-from-apollo-17/) (NASA).
