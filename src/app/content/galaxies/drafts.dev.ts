import type { GalaxyData } from './types';

/** Replaces drafts.ts in development (angular.json). Never part of the published site. */
export const DRAFTS: GalaxyData[] = [
  {
    id: 'test-galaxy',
    name: { en: 'Test galaxy', it: 'Galassia di prova' },
    desc: { en: 'Sample content, only in development.', it: 'Contenuti finti, solo in sviluppo.' },
    hex: '#7DF0B2',
    accent: '#4FB4FF',
    p: [3700, 260, -900],
    hero: {
      title: { en: 'A product, in its own galaxy.', it: 'Un prodotto, nella sua galassia.' },
      lead: {
        en: 'Sample text: what the product does and who it is for, in two lines.',
        it: 'Testo di prova: cosa fa il prodotto e per chi è, in due righe.',
      },
    },
    link: { href: 'https://example.com/', label: { en: 'Product website', it: 'Sito del prodotto' } },
    systems: [
      {
        id: 'product',
        name: { en: 'The product', it: 'Il prodotto' },
        desc: { en: 'What it is and how it works.', it: 'Cos’è e come funziona.' },
        meta: { en: '2 planets', it: '2 pianeti' },
        min: 2,
        hex: '#FFD27A',
        p: [420, 30, -160],
        planets: [
          {
            key: 'what-it-is',
            name: { en: 'What it is', it: 'Cos’è' },
            type: 'service',
            kind: { en: 'Overview', it: 'Panoramica' },
            desc: { en: 'Sample page.', it: 'Pagina di prova.' },
            c: 'gold',
            size: 36,
            lead: { en: 'Sample lead text.', it: 'Testo introduttivo di prova.' },
          },
          {
            key: 'features',
            name: { en: 'Features', it: 'Funzioni' },
            type: 'service',
            kind: { en: 'Overview', it: 'Panoramica' },
            desc: { en: 'Sample page.', it: 'Pagina di prova.' },
            c: 'coral',
            size: 28,
            lead: { en: 'Sample lead text.', it: 'Testo introduttivo di prova.' },
          },
        ],
      },
      {
        id: 'story',
        name: { en: 'The story', it: 'La storia' },
        desc: { en: 'Why and how it was made.', it: 'Perché e come è nato.' },
        meta: { en: '1 planet', it: '1 pianeta' },
        min: 1,
        hex: '#7FE6F2',
        p: [-460, -20, 180],
        planets: [
          {
            key: 'making-of',
            name: { en: 'Making of', it: 'Dietro le quinte' },
            type: 'service',
            kind: { en: 'Process', it: 'Processo' },
            desc: { en: 'Sample page.', it: 'Pagina di prova.' },
            c: 'cyan',
            size: 34,
            lead: { en: 'Sample lead text.', it: 'Testo introduttivo di prova.' },
          },
        ],
      },
    ],
  },
];
