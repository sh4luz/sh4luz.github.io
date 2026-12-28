export interface SocialLink {
  name: string;
  label: string;
  url: string;
  handle?: string;
}

export const SITE = {
  title: "Shaluka Gimhan's Blog",
  shortTitle: "Shaluka's Blog",
  footerName: 'Shaluka Gimhan blog',
  tagline: 'Thoughts, code, and everything in between.',
  description:
    "Shaluka Gimhan's personal tech blog — AI, Machine Learning, Computer Vision, සහ Agentic AI ගැන සිංහලෙන් ලිවූ ලිපි. Interactive demos, real projects සහ personal experiments ඇතුළත්.",
  ogDescription: 'Personal blog of Shaluka Gimhan.',
  keywords:
    'Shaluka Gimhan, Blog, Shaluka Gimhan Blog, Shaluka Blog, Gimhan Blog, Tech Blog, sh4luz Blog',
  author: 'Shaluka Gimhan',
  url: 'https://sh4luz.github.io',
  ogImage: 'https://sh4luz.github.io/assets/logo.png',
  twitterHandle: '@sh4luz',
  twitterMetaHandle: '@sh4luz',
  oneSignalAppId: '4436d79b-58af-4568-ac20-62578c4be3b5',
  googleSiteVerifications: [
    'xi3ahPasoM8R563_VGC0vB5x0A5eymB_HOqI6YTXZaE',
    '89bkCsdcFYVtbp_j6NGnXgrnrDFkcXbMU9ADl1d0WR0',
  ],
  adminEmails: ['shalukagimhan13@gmail.com', 'sh4lu.z@gmail.com'],
  portfolioUrl: 'https://sh4lu-z.vercel.app/',
  avatarUrl: 'https://github.com/sh4luz.png',
  devToUsername: 'shaluka',
  mediumRssUrl: 'https://medium.com/feed/@shalukagimhan',
  ai: {
    embedQueryEndpoint: 'https://embed-api.sh4lu.workers.dev/query',
    // Public 0-coin key strictly for free /query search (never put a coin-bearing key here)
    embedQueryApiKey: 'sg-7540be25-48d4-41e0-bb3e-26e362cf00a3',
  },
  about: {
    metaDescription:
      'About Shaluka Gimhan — Passionate developer exploring the web, building tools, and sharing journey.',
    keywords: 'Shaluka Gimhan, About, Portfolio',
    greeting: "Hi, I'm Shaluka Gimhan! 👋",
    paragraphs: [
      "I'm a passionate developer exploring the web, building tools, and sharing my journey along the way. I love experimenting with new frontend technologies, vanilla JS, and modern UI architectures.",
      'When I\'m not coding, you can find me diving into new tech stacks or writing about my programming adventures.',
    ],
  },
  legal: {
    lastUpdated: 'April 2026',
  },
  social: {
    github: {
      name: 'GitHub',
      label: 'sh4luz',
      url: 'https://github.com/sh4luz',
    },
    linkedin: {
      name: 'LinkedIn',
      label: 'shalukagimhan',
      url: 'https://linkedin.com/in/shalukagimhan',
    },
    twitter: {
      name: 'X (Twitter)',
      label: 'sh4luz',
      url: 'https://x.com/sh4luz',
    },
    medium: {
      name: 'Medium',
      label: '@shalukagimhan',
      url: 'https://medium.com/@shalukagimhan',
    },
    devto: {
      name: 'DEV Community',
      label: 'shaluka',
      url: 'https://dev.to/shaluka',
    },
  } satisfies Record<string, SocialLink>,
} as const;
