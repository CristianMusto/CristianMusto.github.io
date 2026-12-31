import type { PlanetData } from '../types';

export const personalProjects: PlanetData = {
  key: 'personal-projects',
  name: {
    en: 'Personal projects',
    it: 'Progetti personali',
  },
  type: 'company',
  kind: {
    en: 'Design and code · 2022 – today',
    it: 'Design e codice · 2022 – oggi',
  },
  desc: {
    en: 'What I design and build on my own time.',
    it: 'Quello che progetto e sviluppo nel mio tempo.',
  },
  c: 'cyan',
  size: 34,
  lead: {
    en: 'Projects I design and build outside of work, to try ideas, tools and design.',
    it: 'Progetti che progetto e sviluppo fuori dal lavoro, per provare idee, strumenti e design.',
  },
  body: {
    en: 'NightSky is this site. Before it came my first portfolio, built in React after the front-end course.',
    it: 'NightSky è questo sito. Prima c’era il mio primo portfolio, sviluppato in React dopo il corso front-end.',
  },
  facts: [
    {
      k: {
        en: 'Role',
        it: 'Ruolo',
      },
      v: {
        en: 'Design and development',
        it: 'Design e sviluppo',
      },
    },
    {
      k: {
        en: 'Period',
        it: 'Periodo',
      },
      v: {
        en: '2022 – today',
        it: '2022 – oggi',
      },
    },
    {
      k: 'Stack',
      v: 'Angular, React, TypeScript, Figma',
    },
  ],
  cardsTitle: {
    en: 'Projects',
    it: 'Progetti',
  },
  factsTitle: {
    en: 'Details',
    it: 'Dettagli',
  },
};
