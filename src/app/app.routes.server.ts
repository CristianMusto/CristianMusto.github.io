import { RenderMode, type ServerRoute } from '@angular/ssr';
import { CONTENT, GALAXIES, PROJECTS } from './content';

const LANGS = ['en', 'it'];
const SYSTEMS = Object.keys(CONTENT);

// Every real URL is prerendered, so deep links work on GitHub Pages without a server.
/** The universe view and every page of the extra galaxies. */
const universeRoutes: ServerRoute[] = GALAXIES.length
  ? [
      {
        path: ':lang/universe',
        renderMode: RenderMode.Prerender,
        getPrerenderParams: async () => LANGS.map(lang => ({ lang })),
      },
      ...GALAXIES.flatMap(({ id, systems, projects = [] }): ServerRoute[] => {
        const planets = systems.flatMap(s =>
          s.planets.filter(p => !p.ghost).map(p => ({ system: s.id, planet: p.key })),
        );
        const pages = (path: string, params: Record<string, string>[]): ServerRoute => ({
          path: `:lang/${id}${path}`,
          renderMode: RenderMode.Prerender,
          getPrerenderParams: async () => LANGS.flatMap(lang => params.map(p => ({ lang, ...p }))),
        });
        return [
          pages('', [{}]),
          pages(
            '/:system',
            systems.map(s => ({ system: s.id })),
          ),
          pages('/:system/:planet', planets),
          pages(
            '/:system/:planet/:project',
            projects.flatMap(q =>
              planets.filter(p => p.planet === q.parent).map(p => ({ ...p, project: q.key })),
            ),
          ),
        ];
      }),
    ]
  : [];

export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  {
    path: ':lang',
    renderMode: RenderMode.Prerender,
    async getPrerenderParams() {
      return LANGS.map(lang => ({ lang }));
    },
  },
  ...universeRoutes,
  {
    path: ':lang/:system',
    renderMode: RenderMode.Prerender,
    async getPrerenderParams() {
      return LANGS.flatMap(lang => SYSTEMS.map(system => ({ lang, system })));
    },
  },
  {
    path: ':lang/:system/:planet',
    renderMode: RenderMode.Prerender,
    async getPrerenderParams() {
      return LANGS.flatMap(lang =>
        SYSTEMS.flatMap(system =>
          CONTENT[system].filter(p => !p.ghost).map(p => ({ lang, system, planet: p.key })),
        ),
      );
    },
  },
  {
    path: ':lang/:system/:planet/:project',
    renderMode: RenderMode.Prerender,
    async getPrerenderParams() {
      return LANGS.flatMap(lang =>
        PROJECTS.map(p => ({ lang, system: 'projects', planet: p.parent, project: p.key })),
      );
    },
  },
  // Unknown paths inside a language (/:lang/** in app.routes.ts): rendered in the browser,
  // where the engine shows the 404. Must be listed explicitly, otherwise it inherits
  // the prerender settings of ':lang' and fails on the '**' parameter.
  { path: ':lang/**', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Client },
];
