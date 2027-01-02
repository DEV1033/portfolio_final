// ─────────────────────────────────────────────────────────────────────────────
//  PORTFOLIO CONTENT — edit this file to make the studio yours.
//  Every panel that opens in the room is defined here. Section types:
//    text, list, tags, links, stats, timeline, contrib (github grid), github-stats,
//    clock, music, image, video, gallery (photos / phone screens / short videos), quotes
//  Media lives in assets/media/. Content migrated from the main portfolio site.
// ─────────────────────────────────────────────────────────────────────────────
window.CONTENT = {
  profile: {
    name: 'Dev Chaudhary',
    role: 'Product Designer · UI/UX',
    greeting: "Hey, I'm Dev! Nice to meet you. Look around my studio.",
  },

  about: {
    title: 'About Me', icon: '◆',
    subtitle: 'Product designer with a taste of tech, aesthetics & product thinking',
    sections: [
      { type: 'image', src: 'assets/media/dev-1.webp', alt: 'Dev giving a thumbs up' },
      { type: 'text', body: "Hi, I'm Dev, a self-taught product designer who found design through frontend development in the 2nd year of college." },
      { type: 'text', title: 'A moment of curiosity', body: 'I was doing frontend development when suddenly a few questions struck me: "How are these interfaces made?" "Is there any way to do this?" That\'s when I researched it and came to know about UI/UX design. From 2nd year till now, my journey has been full of learning, gaining exposure to AI methodologies in the field, developing interfaces and so on. Tbh, it\'s very fun!' },
      { type: 'list', title: 'The loop I live by', items: [
        '🛠  BUILD — interfaces, prototypes and, these days, the front-end too.',
        '📖  LEARN — self-taught, always exploring AI-assisted workflows.',
        '👟  RUN — longest run so far is 15 km. 21 km counting soon.',
        '🔁  REPEAT — still learning and exploring, every day.',
      ] },
      { type: 'tags', title: 'Also', items: ['2× design hackathon winner 🏆', 'Talks about Figma', 'Motion design', 'Micro-interactions', 'Design systems'] },
      { type: 'text', body: 'Tip: walk up to things and press E (or just click them). Try petting the cat.' },
    ],
  },

  contact: {
    title: "Let's Talk", icon: '✉',
    subtitle: 'Have a project in mind? Say hello.',
    sections: [
      { type: 'text', body: "Let's design something thoughtful together. The fastest way to reach me is LinkedIn." },
      { type: 'links', items: [
        { label: 'LinkedIn', href: 'https://www.linkedin.com/in/dev-chaudhary-7983a822a', note: 'Dev Chaudhary' },
        { label: 'Instagram', href: 'https://www.instagram.com/iamdc5203/', note: '@iamdc5203' },
        { label: 'Dribbble', href: 'https://dribbble.com/DevChaudhary523', note: 'DevChaudhary523' },
        { label: 'GitHub', href: 'https://github.com/DEV1033', note: '@DEV1033' },
      ] },
    ],
  },

  trustyy: {
    title: 'Trustyy', icon: '🛡',
    subtitle: 'Shopify app revamp · UI/UX Designer · 1 month',
    sections: [
      { type: 'video', src: 'assets/media/trustyy.mp4' },
      { type: 'text', body: "A revamp that reached 497 merchants in July. I redesigned Trustyy Reviews from the user's point of view. Not just a UI makeover: I spent a month rethinking the experience, simplifying flows and removing friction." },
      { type: 'stats', items: [
        { value: '497', label: 'merchants (from 390)' },
        { value: '260', label: 'installs in July' },
        { value: '+22%', label: 'merchant growth' },
      ] },
      { type: 'text', title: 'Biggest takeaway', body: "Good UX isn't about adding more. It's about making the right things easier. From messy flows to clearer experiences." },
      { type: 'tags', items: ['Shopify App', 'UI/UX Design'] },
    ],
  },

  gooddex: {
    title: 'Goodex', icon: '●',
    subtitle: 'AI-powered candidate search · Goodspace AI',
    sections: [
      { type: 'video', src: 'assets/media/goodex.mp4', poster: 'assets/media/goodex-poster.webp' },
      { type: 'text', body: 'Helping recruiters discover the right talent, faster. Find the right talent in one sentence.' },
      { type: 'list', title: 'How it works', items: [
        'Natural-language search: just describe who you need.',
        'Filters auto-detected: role, experience, location, skills.',
        'Review & tweak the filters before you search.',
        'Rich, scannable candidate cards to unlock & save top talent.',
      ] },
      { type: 'tags', items: ['Internal Tool', 'Early Stage Startup', '0 → 1'] },
    ],
  },

  skills: {
    title: 'Skills & Tools', icon: '📚',
    subtitle: 'Skilled in the tools that matter',
    sections: [
      { type: 'tags', title: 'Practice', items: ['Prototyping', 'AI Assisted Workflow', 'User Research', 'Design Thinking', 'Product Thinking'] },
      { type: 'tags', title: 'Tools', items: ['Figma', 'Claude', 'Gemini', 'LottieFiles', 'Framer', 'VS Code', 'GitHub'] },
      { type: 'list', title: 'Favourites', items: [
        'Figma — intermediate-level UI/UX design, prototyping, auto-layout, component libraries and design systems.',
        'Claude — designed and built my website from scratch using Claude chat and design, from design system to deployment.',
      ] },
    ],
  },

  ideas: {
    title: 'Kind Words', icon: '💬',
    subtitle: 'What teammates say',
    sections: [
      { type: 'quotes', items: [
        { text: 'We gave Dev a messy mix of ideas, screenshots, references, and “can we try this?” moments… and somehow, he turned it all into a UI we absolutely love.\n\nHe designed the entire app and website, kept everything consistent, and paid attention to details we didn’t even think about. The best part? He didn’t just make it look pretty; he made it make sense.\n\nHonestly, one of those decisions where you finish the project and think, “Yep, we picked the right person”.\n\nWorth it, having a UI/UX designer who can read our minds and bring exactly what we imagined to life.', name: 'Falguni Dangi', org: 'Partnership Manager at Easy Subscriptions Shopify App' },
        { text: 'Working with Dev has been a game-changer for our product. Their eye for detail, user-first mindset, and ability to turn complex ideas into clean, intuitive designs greatly improved our user experience.', name: 'Arvind Tiwari', org: 'NetApp' },
        { text: 'Dev is a highly reliable and creative teammate. He brings strong UI/UX expertise to the table and always ensures that designs are not only visually appealing but also user-friendly.', name: 'Ashutosh Patel', org: 'NuageBiz Tech' },
        { text: 'Dev is a pleasure to work with. While working with us he showed the ability to think outside the box and handle unforeseen challenges with creative solutions. He helped us bring our ideas to reality.', name: 'Santosh Yadav', org: 'Anubit Solutions' },
      ] },
    ],
  },

  music: {
    title: 'Now Playing', icon: '♪',
    subtitle: 'What keeps me in flow',
    sections: [
      // live from Spotify (scrobbled to Last.fm) via /api/now-playing: playing now, else the last song played
      { type: 'spotify', title: "On Dev's Spotify" },
      { type: 'music', title: 'Studio radio' },
      { type: 'text', body: 'A little lo-fi loop for the studio. Every note is generated in code.' },
    ],
  },

  github: {
    username: 'DEV1033', // the room's GitHub board and this panel show this account's real activity
    title: 'GitHub', icon: '⌥',
    subtitle: 'Owning the front-end too',
    sections: [
      // live data: contributions from github-contributions-api.jogruber.de, repos/followers from api.github.com
      { type: 'github-stats' },
      { type: 'contrib' },
      { type: 'links', items: [{ label: 'View my GitHub', href: 'https://github.com/DEV1033', note: '@DEV1033' }] },
    ],
  },

  experience: {
    title: 'Experience', icon: '⌘',
    subtitle: 'My design journey so far',
    sections: [
      { type: 'timeline', items: [
        { when: 'Apr 2026 — Now', what: 'UI/UX Designer · Easycomm Innovations' },
        { when: 'Jan 2026 — Mar 2026', what: 'Product Designer · Goodspace AI', note: 'Designed Goodex, an AI-powered candidate search (0 → 1).' },
        { when: 'Oct 2025 — Nov 2025', what: 'Freelance Designer · Stealth' },
        { when: 'Oct 2024 — Sept 2025', what: 'UI/UX Design Intern · GeeksforGeeks' },
      ] },
      { type: 'links', items: [{ label: 'Full resume (PDF)', href: 'resume.pdf', note: 'DevChaudhary2026.pdf' }] },
    ],
  },

  running: {
    title: 'Run Log', icon: '👟',
    subtitle: 'I like to run as well',
    sections: [
      { type: 'stats', items: [
        { value: '15 km', label: 'longest run' },
        { value: '31:53', label: '5 km · 6:22/km' },
        { value: '16:13', label: '3 km · ISA Marathon' },
      ] },
      { type: 'gallery', items: [
        { src: 'assets/media/marathon.webp', alt: 'Dev at the ISA Marathon 2026', caption: 'ISA Marathon 2026 · finished strongly' },
        { src: 'assets/media/run-5k.webp', alt: 'Strava screenshot of a 5 km run', caption: '5 km run · it was a nice feeling' },
      ] },
      { type: 'text', body: 'My highest distance is 15 km. 21 km counting soon!' },
    ],
  },

  resume: {
    title: 'Resume', icon: '▤',
    subtitle: 'The one-page version',
    sections: [
      { type: 'text', body: 'Aspiring Product Designer with a taste of Tech, Aesthetics & Product Thinking. Currently @ Easycomm.io, previously @ Goodspace.ai and GeeksforGeeks.' },
      { type: 'links', items: [{ label: 'Open resume (PDF)', href: 'resume.pdf', note: 'DevChaudhary2026.pdf' }] },
    ],
  },

  location: {
    title: 'Where I Am', icon: '🌍',
    subtitle: 'Based in India',
    sections: [
      { type: 'clock', tz: 'Asia/Kolkata', label: 'My local time' },
    ],
  },

  reading: {
    title: 'Design Shelf', icon: '🎨',
    subtitle: 'Featured designs & motion experiments',
    sections: [
      { type: 'gallery', title: 'Some featured design', tall: true, items: [
        { src: 'assets/media/screen-1.webp', alt: 'VyanEx landing screen' },
        { src: 'assets/media/screen-5.webp', alt: 'Check-in timeline screen (light)' },
        { src: 'assets/media/screen-6.webp', alt: 'Check-in timeline screen (dark)' },
        { src: 'assets/media/screen-2.webp', alt: 'VyanEx patient records screen' },
        { src: 'assets/media/screen-7.webp', alt: 'Check-in screen' },
        { src: 'assets/media/screen-3.webp', alt: 'VyanEx team management screen' },
        { src: 'assets/media/screen-4.webp', alt: 'VyanEx dashboard screen' },
      ] },
      { type: 'gallery', title: 'Some motion experiments', items: [
        { src: 'assets/media/motion-1.mp4' },
        { src: 'assets/media/motion-2.mp4' },
        { src: 'assets/media/motion-3.mp4' },
        { src: 'assets/media/motion-4.mp4' },
        { src: 'assets/media/motion-5.mp4' },
      ] },
    ],
  },

  // ───────────────────────────────────────────────────────────────────────────
  //  NORMAL MODE (normal.html). Most of the page is built from the sections
  //  above (experience, trustyy, gooddex, reading, ideas, running, skills,
  //  contact); this block only holds what the calm page needs on top.
  // ───────────────────────────────────────────────────────────────────────────
  normal: {
    photo: 'assets/media/dev-avatar.webp',
    headline: ['Dev Chaudhary.'],
    role: 'Product designer',
    // hero: **bold** = name, __text__ = underlined with a squiggle
    heroTitle: 'An engineer turned into designer and loves building stuff.',
    // the About book: left page is the CV side, right page is a desk of things about me
    about: {
      name: 'Dev Chaudhary',
      role: 'Product Designer',
      circled: 'engineer → designer',
      timeline: [
        { name: 'Easycomm Innovations', when: '2026 – Now' },
        { name: 'Goodspace AI', when: '2026' },
        { name: 'Freelance · Stealth', when: '2025' },
        { name: 'GeeksforGeeks', when: '2024 – 2025' },
      ],
      contact: [
        { label: 'linkedin.com/in/dev-chaudhary', href: 'https://www.linkedin.com/in/dev-chaudhary-7983a822a' },
        { label: '@iamdc5203', href: 'https://www.instagram.com/iamdc5203/' },
        { label: 'India · IST' },
      ],
      intro: "Hii, I'm Dev. An engineer who turned into a product designer, and still loves building the things I design. Lately I'm exploring the line between tech and design (tbh it's fun tho).",
      cta: { label: 'See my work', href: '#work' },
      cards: [
        { title: '@iamdc5203', src: 'assets/media/normal/about-me.webp', alt: 'Dev, taking a mirror selfie', href: 'https://www.instagram.com/iamdc5203/' },
        { title: 'Gym', src: 'assets/media/normal/about-gym.webp', alt: 'Dev at the gym' },
        { title: 'Running', src: 'assets/media/marathon.webp', alt: 'Dev showing a finisher medal at the ISA Marathon 2026' },
        { title: 'Gaming · play me', pixel: 'assets/media/normal/hero-head.png', alt: 'Dev as a pixel character', href: 'game.html', hot: true },
      ],
    },
    heroSub: "Hii, I am **Dev**. An engineer turned into __Product Designer__ and loves __designing experiences__. Currently exploring the line between __tech and design__ (tbh it's fun tho).",
    place: 'india', tz: 'Asia/Kolkata',
    intro: [
      "I'm a self-taught product designer. I found design through frontend development in my 2nd year of college, when one question wouldn't leave me alone: how are these interfaces made?",
      "Since then I've designed apps, websites and internal tools for startups and Shopify merchants. These days I build the front-end too, with AI-assisted workflows.",
      'Good projects usually start with a simple hello. So…',
    ],
    message: { label: 'Message me', href: 'https://www.linkedin.com/in/dev-chaudhary-7983a822a' },
    // company → website, used to fetch each logo automatically (no site = lettered badge)
    companies: {
      'Easycomm Innovations': 'easycomm.io',
      'Goodspace AI': 'goodspace.ai',
      'GeeksforGeeks': 'geeksforgeeks.org',
    },
    // recent work cards, in order. `panel` reuses that section's video + text.
    work: [
      { panel: 'trustyy', caption: 'Shopify app revamp, Trustyy', tint: 'linear-gradient(135deg, #2a2114, #2a161e)',
        desc: "Redesigned the Trustyy Reviews Shopify app from the user's point of view, simplifying flows and removing friction.",
        pills: ['Shopify App', '+22% Merchant Growth'] },
      { panel: 'gooddex', caption: 'AI candidate search, Goodex', tint: 'linear-gradient(135deg, #141c30, #16232f)',
        desc: 'Designed Goodex, an AI-powered candidate search that helps recruiters find the right talent in one sentence.',
        pills: ['Internal Tool', '0 → 1'] },
    ],
    // playground clips, in order. The right side of each label shows `href` as "Visit" if there is one, else the year.
    playground: [
      { src: 'assets/media/normal/iphone16-focus.mp4', poster: 'assets/media/normal/iphone16-focus-poster.webp', name: 'Memory stamps', desc: 'Hold-to-delete on iPhone 16', year: '2026', what: 'A photo memory kept as a stamp on iPhone 16. Press and hold to delete it.' },
      { src: 'assets/media/normal/ai-orb.mp4', poster: 'assets/media/normal/ai-orb-poster.webp', name: 'AI orb', desc: 'A living, breathing assistant orb', year: '2026', what: 'A soft 3D orb that breathes and shifts colour, a resting state for an AI assistant.' },
      { src: 'assets/media/normal/blue-blob.mp4', poster: 'assets/media/normal/blue-blob-poster.webp', name: 'Blob tracking', desc: 'Blue blobs tagged and tracked live', year: '2026', what: 'Blue blobs drift across the frame while each one gets an ID box and live X/Y coordinates.' },
      { src: 'assets/media/normal/hero-cursor-focus.mp4', poster: 'assets/media/normal/hero-cursor-focus-poster.webp', name: 'Cursor focus', desc: 'Particle hero that reveals where you point', year: '2026', what: 'A particle figure that sharpens around the cursor, so the hero reveals where you point.' },
      { src: 'assets/media/motion-2.mp4', name: 'Subscription order', desc: 'Order details flow', year: '', what: 'The order details of a subscription, animated step by step.' },
      { src: 'assets/media/normal/labyrinth-balls.mp4', poster: 'assets/media/normal/labyrinth-balls-poster.webp', name: 'Labyrinth balls', desc: '3D wooden maze with rolling balls', year: '2026', href: 'https://put-the-balls.vercel.app/', what: 'A 3D wooden maze: tilt it and roll the balls into the holes. You can play it on the web.' },
    ],
    // more clips that only live on the "View all" canvas (js/yard.js), after the playground ones
    yardMore: [
      { src: 'assets/media/normal/motion-1.mp4', poster: 'assets/media/normal/motion-1-poster.webp', name: 'Why run?', desc: 'Run club poster', what: 'A kinetic poster for a run club: bold type and a little runner.' },
      { src: 'assets/media/normal/login.mp4', poster: 'assets/media/normal/login-poster.webp', name: 'Hawkeye login', desc: 'Welcome screen on a real phone', what: 'A welcome and login screen for Hawkeye, running on a real phone.' },
      { src: 'assets/media/normal/motion-4.mp4', poster: 'assets/media/normal/motion-4-poster.webp', name: 'App embed', desc: 'Trustyy in a Shopify theme', what: 'Switching on the Trustyy Rating app embed inside a Shopify theme.' },
      { src: 'assets/media/normal/goodex.mp4', poster: 'assets/media/goodex-poster.webp', name: 'Goodex', desc: 'AI-powered candidate search', what: 'A showcase of Goodex, AI-powered candidate search at Goodspace AI.' },
      { src: 'assets/media/normal/motion-3.mp4', poster: 'assets/media/normal/motion-3-poster.webp', name: 'Write a review', desc: 'Review flow', what: 'The flow for leaving a product review.' },
      { src: 'assets/media/normal/trustyy.mp4', poster: 'assets/media/normal/trustyy-poster.webp', name: 'Trustyy', desc: 'Shopify app revamp', what: 'A walkthrough of the Trustyy Shopify app revamp.' },
      { src: 'assets/media/normal/motion-5.mp4', poster: 'assets/media/normal/motion-5-poster.webp', name: 'Star styles', desc: 'Rating star styles', what: 'Different star rating styles, animated.' },
    // my Dribbble shots (dribbble.com/DevChaudhary523), minus the ones that repeat a clip above
      { src: 'assets/media/dribbble/hero-wip.mp4', poster: 'assets/media/dribbble/hero-wip.webp', name: 'Hero in progress', desc: 'Work in progress', what: 'Working on a hero section: my name typed out, key by key.', href: 'https://dribbble.com/shots/27910911-Working-on-the-hero-section', link: 'Dribbble' },
      { src: 'assets/media/dribbble/integrations-motion.mp4', poster: 'assets/media/dribbble/integrations-motion.webp', name: 'Integrations in motion', desc: 'Motion UI', what: 'The integrations screen brought to life with motion, made with LottieLab.', href: 'https://dribbble.com/shots/26568226-Integration-screen-Motion-UI', link: 'Dribbble' },
      { src: 'assets/media/dribbble/unicorn-studio.mp4', poster: 'assets/media/dribbble/unicorn-studio.webp', name: 'Unicorn Studio', desc: 'Shader experiment', what: 'Playing with glowing shader effects in Unicorn Studio.', href: 'https://dribbble.com/shots/27273532-Experimenting-with-Unicorn-Studio', link: 'Dribbble' },
      { src: 'assets/media/dribbble/smart-dunning.mp4', poster: 'assets/media/dribbble/smart-dunning.webp', name: 'Smart dunning', desc: 'Subscriptions dashboard', what: 'A subscriptions dashboard for smart dunning management, with revenue at a glance.', href: 'https://dribbble.com/shots/27625855-Smart-Dunning-Management', link: 'Dribbble' },
      { img: 'assets/media/dribbble/crypto-app.webp', name: 'Crypto app', desc: 'Wallet screens', what: 'A crypto wallet app: balance, tokens and an explore feed.', href: 'https://dribbble.com/shots/26666249-Crypto-App', link: 'Dribbble' },
      { img: 'assets/media/dribbble/payment-success.webp', name: 'Payment successful', desc: 'Buy flow', what: 'The buy flow of the crypto app, ending on a payment confirmed screen.', href: 'https://dribbble.com/shots/26666250-Payment-Successful-confirmed', link: 'Dribbble' },
      { img: 'assets/media/dribbble/coins.webp', name: 'Coin illustrations', desc: '3D coins', what: 'Glossy 3D coin illustrations for the crypto app.', href: 'https://dribbble.com/shots/26666245-Coin-Illustrations', link: 'Dribbble' },
      { img: 'assets/media/dribbble/watch.webp', name: 'Watch design', desc: 'Made in Figma', what: 'A smartwatch face, made entirely in Figma.', href: 'https://dribbble.com/shots/26452585-Watch-design-Made-in-figma', link: 'Dribbble' },
      { img: 'assets/media/dribbble/mindfulness.webp', name: 'Mindfulness app', desc: 'Daily check-ins', what: 'Check-in cards for a mindfulness app, set over a painted landscape.', href: 'https://dribbble.com/shots/26835063-Mindfulness-App', link: 'Dribbble' },
      { img: 'assets/media/dribbble/hero-exploration.webp', name: 'Hero exploration', desc: 'Dark hero', what: 'A dark, moody hero: "Enter the Grid. Own the Night."', href: 'https://dribbble.com/shots/26364831-Hero-section-exploration-1', link: 'Dribbble' },
      { img: 'assets/media/dribbble/gcc-hero.webp', name: 'GCC hero', desc: 'Landing hero', what: 'Hero section for a platform that helps companies build their Global Capability Center in India.', href: 'https://dribbble.com/shots/26831141-Hero-section-on-Global-Capability-Center', link: 'Dribbble' },
      { img: 'assets/media/dribbble/agency-hero.webp', name: 'Agency hero', desc: 'Website hero', what: 'Hero section for a software agency website.', href: 'https://dribbble.com/shots/26327375-Agency-website-hero-section', link: 'Dribbble' },
      { img: 'assets/media/dribbble/integrations-dark.webp', name: 'Integrations, dark', desc: 'Dark mode UI', what: 'An integrations and workflows screen in dark mode.', href: 'https://dribbble.com/shots/26561870-Integrations-UI-dark-mode', link: 'Dribbble' },
      { img: 'assets/media/dribbble/ai-workflow.webp', name: 'AI in the workflow', desc: 'Job opening form', what: 'Bringing AI into a job opening form, shown in perspective.', href: 'https://dribbble.com/shots/26543131-Integrating-AI-in-the-workflow', link: 'Dribbble' },
      { img: 'assets/media/dribbble/ai-hrms.webp', name: 'AI in HRMS', desc: 'HR system', what: 'AI helpers inside an HR system\'s job creation flow.', href: 'https://dribbble.com/shots/26561862-AI-In-HRMS', link: 'Dribbble' },
      { img: 'assets/media/dribbble/bentos.webp', name: 'Bentos', desc: 'Bento cards', what: 'Bento cards explaining a company that helps businesses scale.', href: 'https://dribbble.com/shots/26635409-Bentos', link: 'Dribbble' },
      { img: 'assets/media/dribbble/bento-card.webp', name: 'Bento card', desc: 'Notifications card', what: 'A soft, minimal bento card for managing notifications across apps.', href: 'https://dribbble.com/shots/26303137-Minimal-bento-design-card', link: 'Dribbble' },
      { img: 'assets/media/dribbble/graph-component.webp', name: 'Graph component', desc: 'Made in Figma', what: 'A stock status bar chart built as a Figma component, with a hover tooltip.', href: 'https://dribbble.com/shots/26291420-Graph-component-made-in-figma', link: 'Dribbble' },
      { img: 'assets/media/dribbble/popup-ui.webp', name: 'Pop-up UI', desc: 'Event host card', what: 'A pop-up introducing the host of an event, with a short bio.', href: 'https://dribbble.com/shots/26496325-PopUP-UI-Design', link: 'Dribbble' },
      { img: 'assets/media/dribbble/component-design.webp', name: 'Component design', desc: 'Delete confirm', what: 'A small delete confirmation pop-over with clear actions.', href: 'https://dribbble.com/shots/26409502-Component-Design', link: 'Dribbble' },
      { img: 'assets/media/dribbble/social-proof.webp', name: 'Social proof', desc: 'Trust strip', what: 'A compact social proof strip: student avatars and trust badges.', href: 'https://dribbble.com/shots/26441474-Social-proof', link: 'Dribbble' },
    ],
    // a short tag on the right of each tool's card
    toolKinds: { Figma: 'Design', Claude: 'AI', Gemini: 'AI', LottieFiles: 'Motion', Framer: 'Web', 'VS Code': 'Code', GitHub: 'Code' },
    // one line under each tool's name in the tools list
    toolNotes: {
      Figma: 'Interface design and prototyping',
      Claude: 'My AI pair for thinking, writing and code',
      Gemini: 'Research and quick explorations',
      LottieFiles: 'Lightweight motion for products',
      Framer: 'Interactive sites and high-fidelity prototypes',
      'VS Code': 'Building and tweaking front-end code',
      GitHub: 'Version control for my side projects',
    },
    // tools grid: name → website for the logo
    tools: {
      Figma: 'figma.com', Claude: 'claude.ai', Gemini: 'gemini.google.com', LottieFiles: 'lottiefiles.com',
      Framer: 'framer.com', 'VS Code': 'code.visualstudio.com', GitHub: 'github.com',
    },
  },
};
