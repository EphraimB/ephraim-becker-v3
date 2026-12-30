# Ares City OS

My personal website, set in a city on Mars. Instead of scrolling through a standard developer portfolio, you travel around Ares City: visit my home, search the project archives and see how the city was built at the museum.

**Visit it at [ephraimbecker.com](https://ephraimbecker.com).**

![The Citizen Suite, with my profile and interests in front of a domed city on Mars](docs/images/citizen-suite.webp)

## Places to visit

| Sector | Page | What's there |
| --- | --- | --- |
| Citizen Suite | `/` | My bio, social links and interests |
| Portfolio Archives | `/portfolio` | My projects, with search, filters and featured work |
| Ares City Museum | `/museum` | How and why I built the site |

![The Portfolio Archives, with featured projects above the full list](docs/images/portfolio-archives.webp)

![The Ares City Museum, with five exhibits about how the site was made](docs/images/museum.webp)

## Highlights

- **Dynamic Island navigation.** The bar at the top shows where you are. Its "Where to?" signpost lists each destination with its biking time and distance. Between pages, the bar merges into one piece and shows me biking there, while the new page loads right away.
- **A working Mars clock.** It shows the Mars year, the sol (a day on Mars) and how much of the sol has passed. Open it to compare Mars and Earth time.
- **Search that understands phrases.** Try "projects using Blender" or "projects between 2014 and 2016" in the archives.
- **Shareable views.** Archive searches, filters and open projects are saved in the URL, so you can link straight to them.
- **Reduced motion support.** Animations are cut back for visitors who ask their device for less motion.

## Built with

Next.js 16 (App Router), React 19 and plain CSS, with no other runtime dependencies. The site is exported as static files and hosted on Cloudflare Pages.

I vibe coded Ares City with AI: I directed the work, checked the math, and refined the navigation and colors. The museum's fifth exhibit covers how that went.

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
| `data/personal.json` | Name, bio, birth date, profile photo and social links |
| `data/interests.json` | Interests and their slides |
| `data/projects.json` | Projects, including which ones are featured |

The museum exhibits are written directly in `app/museum/page.js`.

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
