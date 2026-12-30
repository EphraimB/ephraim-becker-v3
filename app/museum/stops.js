// The museum's three exhibits and what each stop says. The page shows the stops in this order.
//
// `scene` picks what changes on the site at that stop (see HowItWorks.js, EasterEggs.js, History.js and header.css).
// `view` is the sector whose background shows behind it. Without one, it's the museum's own.
// `stages` are the steps a scene goes through: a name and the time it starts, in milliseconds.
export const exhibits = ['How it works', 'Easter eggs', 'History'];

export const stops = [
  {
    exhibit: 0, scene: 'city',
    title: 'Welcome to Ares City',
    text: 'This whole website is a city on Mars, because I’ve loved science fiction all my life. Each page is a place in the city, and the picture is the view from where you’re standing.',
  },
  {
    exhibit: 0, scene: 'island',
    title: 'The Dynamic Island',
    text: 'I love the Dynamic Island. It always shows where you are, and when you go somewhere else, the name and the view change with it.',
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
    exhibit: 0, scene: 'signpost', stages: [['list', 0], ['map', 3000]],
    title: 'The “Where to?” signpost',
    text: 'Press it to see every place in the city and how long the bike ride takes. Pick one, and you’re on your way.',
  },
  {
    exhibit: 0, scene: 'ride',
    title: 'The bike ride',
    text: 'When you pick a place, the clock, island and signpost merge into one and I bike across the city inside. The next page opens right away, so the ride never slows you down.',
  },
  {
    exhibit: 0, scene: 'plain-text',
    title: 'What search engines see',
    text: 'Search engines can’t see inside heavy 3D worlds. So Ares City is a 2D website built with Next.js, and underneath the city, every page is text they can read.',
  },
  {
    exhibit: 0, scene: 'archives', view: '/portfolio', stages: [['rack', 0], ['peek', 2200]],
    title: 'The Portfolio Archives',
    text: 'My projects are glass slates on a rack, so you can see them all at a glance. Pull one out for a peek, or open it to see the full project. The shelves sort them into apps, 3D and VR, and gadgets.',
  },
  {
    exhibit: 0, scene: 'marks', view: '/portfolio',
    title: 'By hand and with AI',
    text: 'I vibe coded this website: I directed the work, and AI generated the structure and first styles. On the slates, a hand marks what I made by hand and a spark marks what I made with AI.',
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
    exhibit: 2, scene: 'old-clock',
    title: 'The old clock',
    text: 'Before the globe, the time was one line of text at the top of every page. I replaced it in December 2026.',
  },
  {
    exhibit: 2, scene: 'old-map', stages: [['tab', 0], ['drawer', 2000], ['list', 7000]],
    title: 'The tactical map',
    text: 'A tab on the left opened this drawer, but it wasn’t obvious to other people that they could click it. I replaced the tab and the drawer with “Where to?”, which is easier and faster.',
  },
  {
    exhibit: 2, scene: 'old-labels', stages: [['today', 0], ['before', 1300]],
    title: 'Slashes and brackets',
    text: 'Headings used to start with // and buttons were wrapped in [ ]. I got rid of them because they were ugly.',
  },
  {
    exhibit: 2, scene: 'old-cards', view: '/portfolio', stages: [['front', 0], ['back', 1700], ['grid', 4300], ['rack', 7800]],
    title: 'The old project cards',
    text: 'My projects started as cards you flipped over. Then they were a grid under a panel of filters. I replaced it with the rack so employers, friends, family and curious strangers can see everything at a glance.',
  },
  {
    exhibit: 2, scene: 'old-slates', view: '/portfolio', stages: [['shiny', 0], ['flat', 3600]],
    title: 'The first glass slates',
    text: 'My first glass slates had shiny edges, a glare and a copper glow. They reminded me of Android 2.3 Gingerbread, so I made them flat.',
  },
];
