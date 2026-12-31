import type { Routes } from '@angular/router';
import { GALAXIES } from './content/galaxies';
import { langMatch } from './core/lang.guard';

const galaxyPage = () => import('./pages/galaxy/galaxy').then(m => m.GalaxyPage);
const systemPage = () => import('./pages/system/system').then(m => m.SystemPage);
const planetPage = () => import('./pages/planet/planet').then(m => m.PlanetPage);

/** The universe view and the extra galaxies, with the same pages as the portfolio one level deeper. */
const universeRoutes: Routes = GALAXIES.length
  ? [
      { path: 'universe', loadComponent: galaxyPage },
      ...GALAXIES.flatMap(({ id }) => [
        { path: id, loadComponent: galaxyPage },
        { path: `${id}/:system`, loadComponent: systemPage },
        { path: `${id}/:system/:planet`, loadComponent: planetPage },
        { path: `${id}/:system/:planet/:project`, loadComponent: planetPage },
      ]),
    ]
  : [];

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'en' },
  {
    path: ':lang',
    canMatch: [langMatch],
    loadComponent: () => import('./layout/shell/shell').then(m => m.Shell),
    children: [
      { path: '', loadComponent: galaxyPage },
      ...universeRoutes,
      { path: ':system', loadComponent: systemPage },
      { path: ':system/:planet', loadComponent: planetPage },
      {
        // Project detail on top of its company planet (projects system only)
        path: ':system/:planet/:project',
        loadComponent: planetPage,
      },
      // Unknown deeper paths: the engine shows the 404 overlay over the galaxy.
      { path: '**', loadComponent: galaxyPage },
    ],
  },
  { path: '**', redirectTo: 'en' },
];
