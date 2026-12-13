/** Site-wide constants. Lists of things (projects, events, experience...) live in src/content/*.json. */
export const site = {
  name: 'Tania Ortiz',
  role: 'Security Engineer',
  tagline: 'The mindset of an analyst, the abilities of an engineer.',
  email: 'taniaiortiz@protonmail.com',
  location: 'San Antonio, TX',
  resumeUrl: '/Tania-Ortiz-Resume.pdf', // drop the PDF in /public
  socials: {
    github: 'https://github.com/by-tayo',
    linkedin: 'https://www.linkedin.com/in/tania--ortiz/',
    tryhackme: 'https://tryhackme.com/p/bytayo',
    // Paste your Hack The Box profile link here (app.hackthebox.com/users/<number>); it stays hidden while empty.
    hackthebox: '',
    medium: 'https://medium.com/@bytayo',
    substack: 'https://tayeotan.substack.com/',
    mintlify: 'https://bytayo.mintlify.site/introduction',
    layerd: 'https://lay-erd.vercel.app',
  },
} as const

/** Original music, files live in /public/music. */
export const tracks = [
  { title: 'Stargaze', src: '/music/stargaze.mp3' },
  { title: 'Clear My Mistakes', src: '/music/clear-my-mistakes.mp3' },
] as const
