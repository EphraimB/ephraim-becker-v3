// The museum's five exhibits and what each stop says. The page shows the stops in this order. The first one is the
// entrance, which isn't part of an exhibit.
//
// `scene` picks what changes on the site at that stop (see header.css and the component named after each exhibit).
// `view` is the background behind it: a sector's route or a name from `oldViews`. Without one, it's the museum's own.
// `stages` are the steps a scene goes through: a name and the time it starts, in milliseconds. A step can also change
// the `view`, and the `place` the Dynamic Island shows. `repeat` is when the steps start over.
// `wholePage` means an older website covers everything, including the header.
export const exhibits = [
  { name: 'How it works', about: 'The city, the clock and the bike ride' },
  { name: 'Easter eggs', about: 'Small surprises you may have missed' },
  { name: 'Experiments', about: 'Ideas I tried that didn’t stay' },
  { name: 'History', about: 'How this website used to look' },
  { name: 'Before Ares City', about: 'My first two websites' },
];

// Backgrounds of places that are no longer in the city.
export const oldViews = {
  'old-suite': '/assets/images/museum/old-suite.webp',
  'old-park': '/assets/images/museum/old-park.webp',
  'old-sensory-garden': '/assets/images/museum/old-sensory-garden.webp',
  'old-campfire': '/assets/images/museum/old-campfire.webp',
  'old-research-lab': '/assets/images/museum/old-research-lab.webp',
};

export const stops = [
  {
    scene: 'entrance',
    title: 'Ares City Museum',
    text: 'This is where I show how my website works and what came before it. Press Start, and I’ll show you around, one thing at a time.',
  },
  {
    exhibit: 0, scene: 'city',
    title: 'Welcome to Ares City',
    text: 'This whole website is a city on Mars, because I’ve loved science fiction all my life. Each page is a place in the city, and the picture is the view from where you’re standing.',
  },
  {
    exhibit: 0, scene: 'island',
    title: 'The Dynamic Island',
    text: 'I love the Dynamic Island, the black pill at the top of newer iPhones that changes with what you’re doing. Mine always shows where you are, and when you go somewhere else, the name and the view change with it.',
  },
  {
    exhibit: 0, scene: 'clock',
    title: 'The Ares City clock',
    text: 'It shows the year on Mars, the sol and how much of the sol has passed. A sol is a day on Mars, and it’s about 40 minutes longer than a day on Earth.',
  },
  {
    exhibit: 0, scene: 'clock-idea', stages: [['hours', 0], ['part', 3400]],
    title: 'How I came up with the clock',
    text: 'I wanted the time here to belong to Mars. My first version split the sol into hours, minutes and seconds, but hours come from Earth. So I dropped them, and now it shows how far along the sol is.',
  },
  {
    exhibit: 0, scene: 'where-to', stages: [['page', 0], ['above', 900]],
    title: 'Where to?',
    text: 'Press “Where to?” and you step back until you can see the whole city. Every place is there, with how long it takes to bike to it. Pick one, and you’re on your way. It was inspired by the iPhone’s app switcher and Google Maps.',
  },
  {
    exhibit: 0, scene: 'ride',
    title: 'The bike ride',
    text: 'When you pick a place, the page opens right away while I bike there inside the island. The minutes count down until I arrive.',
  },
  {
    exhibit: 0, scene: 'plain-text',
    title: 'What search engines see',
    text: 'Search engines like Google can’t see inside heavy 3D worlds. So I built Ares City in 2D with Next.js, a toolkit for making websites, and underneath the city, every page is text they can read.',
  },
  {
    exhibit: 0, scene: 'archives', view: '/portfolio', stages: [['rack', 0], ['peek', 2200]],
    title: 'The Portfolio Archives',
    text: 'My projects are glass slates on a rack, so you can see them all at a glance. Pull one out for a peek, or open it to see the full project. The shelves sort them into apps, 3D and VR, and gadgets.',
  },
  {
    exhibit: 0, scene: 'marks', view: '/portfolio',
    title: 'By hand and with AI',
    text: 'I vibe coded this website: I told AI what I wanted, and it wrote the structure and first styles. On the slates, a hand marks what I made by hand and a spark marks what I made with AI.',
  },
  {
    exhibit: 1, scene: 'two-clocks',
    title: 'One clock, two planets',
    text: 'Tap the clock and it opens into the time in Ares City and the time where you are on Earth. It was inspired by HomeView.',
  },
  {
    exhibit: 1, scene: 'age', view: '/',
    title: 'My age on Mars',
    text: 'The Citizen Suite shows my age in Mars years. Mars takes 687 days to go around the Sun, so I’m a lot younger there 🤣',
  },
  {
    exhibit: 1, scene: 'search', view: '/portfolio',
    title: 'Search in your own words',
    text: 'The search in the Portfolio Archives understands sentences. Try “oldest projects first”.',
  },
  {
    exhibit: 2, scene: 'ask', view: 'old-suite',
    title: 'Ask me anything',
    text: 'For a while, you could only learn about me by picking questions from a list. It was slow and tiring, and it hid my work.',
  },
  {
    exhibit: 2, scene: 'park', repeat: 9900,
    stages: [
      ['park', 0, { view: 'old-park', place: 'Ares City Park' }],
      ['garden', 3300, { view: 'old-sensory-garden', place: 'Sensory Garden' }],
      ['campfire', 6600, { view: 'old-campfire', place: 'Meetup Campfire' }],
    ],
    title: 'The neurodiversity park',
    text: 'This started as a story, then became a museum exhibit, and then a park with a sensory garden and a campfire. I kept redesigning it for six days, but it never felt right.',
  },
  {
    exhibit: 2, scene: 'lab', view: 'old-research-lab',
    stages: [
      ['pill', 0, { place: 'Research Lab' }],
      ['brain', 3000, { place: 'Research Lab' }],
      ['free', 6000, { place: 'Research Lab' }],
    ],
    title: 'The Research Lab',
    text: 'I had a cool idea: you swallow a pill, and it builds a computer inside your brain. You wouldn’t need a phone or any other device. The page looked ugly, and the idea could turn people away.',
  },
  {
    exhibit: 2, scene: 'noticing', view: '/',
    title: 'The homepage that noticed you',
    text: 'A brain-computer interface lets you use a computer with your thoughts. I tried to imitate one by guessing what you were thinking from how you moved your mouse or scrolled on your phone. It was too complex for me, but I may come back to it.',
  },
  {
    exhibit: 3, scene: 'old-clock',
    title: 'The old clock',
    text: 'Before the globe, the time was one line of text at the top of every page. I replaced it in December 2026.',
  },
  {
    exhibit: 3, scene: 'old-map', stages: [['tab', 0], ['drawer', 2000]],
    title: 'The tactical map',
    text: 'A tab on the left opened this drawer, but it wasn’t obvious to other people that they could click it. I replaced the tab and the drawer with a “Where to?” signpost, which was easier and faster.',
  },
  {
    exhibit: 3, scene: 'old-signpost', stages: [['signpost', 0], ['list', 2200]],
    title: 'The signpost',
    text: '“Where to?” used to be a small signpost beside the island, and pressing it opened this list. It was easy to miss, so I made the button bigger and replaced the list with a view of the whole city.',
  },
  {
    exhibit: 3, scene: 'old-labels', stages: [['today', 0], ['before', 1300]],
    title: 'Slashes and brackets',
    text: 'Headings used to start with // and buttons were wrapped in [ ]. I got rid of them because they were ugly.',
  },
  {
    exhibit: 3, scene: 'old-cards', view: '/portfolio', stages: [['front', 0], ['back', 1700], ['grid', 4300], ['rack', 7800]],
    title: 'The old project cards',
    text: 'My projects started as cards you flipped over. Then they were a grid under a panel of filters. I replaced it with the rack so employers, friends, family and curious strangers can see everything at a glance.',
  },
  {
    exhibit: 3, scene: 'old-hologram', view: '/portfolio',
    title: 'The old project hologram',
    text: '“Activate hologram” opened this window, with glowing borders and headings like “System description”. The button’s name was confusing, so now it says “See the full project”, and the whole project fits in one view.',
  },
  {
    exhibit: 3, scene: 'old-slates', view: '/portfolio', stages: [['shiny', 0], ['flat', 3600]],
    title: 'The first glass slates',
    text: 'My first glass slates had shiny edges, a glare and a copper glow. They reminded me of Android 2.3 Gingerbread, the phone software from 2010, so I made them flat.',
  },
  {
    exhibit: 4, scene: 'first-plan', stages: [['plan', 0], ['map', 4600]],
    title: 'The first plan',
    text: 'I love sci-fi, and I love imagining life on Mars. My first plan was a Mars base where every page was a room. A month later, it became a city.',
  },
  {
    exhibit: 4, scene: 'mega-plan',
    stages: [['split', 0], ['app', 3600], ['gone', 9200, { view: '/', place: 'Citizen Suite' }]],
    title: 'The mega website I planned',
    text: 'Version three was going to be a mega website, with each old feature as its own app, packed in its own box with Docker. A year and a half alone on the budgeting app wore me out, and I was back in college. So in summer 2026, I made Ares City, a static website: just pages, with no apps running behind them.',
  },
  {
    exhibit: 4, scene: 'second-site', wholePage: true,
    title: 'My second website',
    text: 'I made it in 2024 to get a better look and to learn Next.js, the toolkit I still use for this website. Everything was glass, and my name at the top was in my own handwriting.',
  },
  {
    exhibit: 4, scene: 'pi-age', wholePage: true,
    title: 'My age in pi',
    text: 'Before Mars years, my second website showed my age in pi. The border filled up as my next pi birthday got closer.',
  },
  {
    exhibit: 4, scene: 'wheel', wholePage: true,
    title: 'The wheel',
    text: 'My first website had a wheel for a menu, with my face in the middle. I still love it.',
  },
  {
    exhibit: 4, scene: 'whole-life', wholePage: true,
    title: 'My whole life in one place',
    text: 'My first website was about my life with autism. It had my diary, my college classes and a budget planner. PHP, the language I wrote it in, got painful and the website got too personal, so I left it in January 2023.',
  },
  {
    exhibit: 4, scene: 'budget', wholePage: true,
    title: 'The budget that ran itself',
    text: 'I had a cool budgeting app. Every expense I added became a cron job, a timer on the server, so my balance updated by itself. It even scheduled my wishlist for days I could afford it.',
  },
  {
    exhibit: 4, scene: 'day-one', wholePage: true,
    title: 'Day one',
    text: 'I started my first website on July 31, 2021, to learn web coding, share my life and have a place of my own. I called it finished the next day, then kept working on it for a year and a half.',
  },
];

export const stopsOf = (index) => stops.filter(({ exhibit }) => exhibit === index);
