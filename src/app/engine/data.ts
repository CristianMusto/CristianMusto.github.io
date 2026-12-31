import type { EngineStrings } from '../i18n/engine-strings';
import { hexRgb } from './math';
import type { GalaxySource, GalaxyView, PlanetView, ProjectView, StarSystem } from './types';

export * from './constants';
export * from './math';

/** Engine strings in the page language. */
export let STR: EngineStrings;
/** Planets per system id, in the page language. */
export let PL: Record<string, PlanetView[]>;
/** Project detail pages (cards of the company planets), in the page language. */
export let PJ: ProjectView[] = [];
/** The star systems of the current galaxy (Home last). */
export let SYS: StarSystem[];
/** Index of the Home system in SYS. */
export let HOME = 5;
/** Every galaxy; the portfolio is the first. */
export let GALAXIES: GalaxyView[] = [];
/** Index of the current galaxy. PL, PJ, SYS and HOME belong to it. */
export let GALAXY = 0;

/** Makes another galaxy the current one. */
export function setGalaxy(index: number): void {
  const galaxy = GALAXIES[index];
  GALAXY = index;
  SYS = galaxy.systems;
  PL = galaxy.planets;
  PJ = galaxy.projects;
  HOME = SYS.length - 1;
}

/** Turns the content of an extra galaxy into engine data, with a Home star in the middle. */
function toGalaxyView(source: GalaxySource): GalaxyView {
  const systems: StarSystem[] = source.systems.map((s, i) => ({
    id: s.id,
    code: 'SYS-0' + (i + 1),
    name: s.name,
    min: s.min,
    desc: s.desc,
    meta: s.meta,
    hex: s.hex,
    tint: hexRgb(s.hex),
    core: 11,
    p: s.p,
  }));
  systems.push({
    id: 'home',
    code: 'SYS-00',
    name: 'Home',
    min: 1,
    desc: source.desc,
    meta: STR.homePlanet,
    hex: source.hex,
    tint: hexRgb(source.hex),
    core: 10,
    p: [-40, 0, 90],
  });
  return {
    id: source.id,
    name: source.name,
    desc: source.desc,
    hex: source.hex,
    tint: hexRgb(source.hex),
    mood: { main: hexRgb(source.hex), accent: hexRgb(source.accent ?? source.hex) },
    p: source.p,
    hero: source.hero,
    link: source.link,
    systems,
    planets: Object.fromEntries(source.systems.map(s => [s.id, s.planets])),
    projects: source.projects ?? [],
  };
}

/** Sets the language-dependent data. Call once before creating the engine. */
export function initData(
  dict: EngineStrings,
  planets: Record<string, PlanetView[]>,
  projects: ProjectView[] = [],
  extra: GalaxySource[] = [],
): void {
  STR = dict;
  PL = planets;
  PJ = projects;
  SYS = [
    {
      id: 'projects',
      code: 'SYS-01',
      name: STR.projects,
      min: 4,
      desc: STR.projectsDesc,
      meta: STR.projectsMeta,
      hex: '#7FE6F2',
      tint: '127,230,242',
      core: 12,
      p: [380, 40, -210],
    },
    {
      id: 'skills',
      code: 'SYS-02',
      name: STR.skills,
      min: 3,
      desc: STR.skillsDesc,
      meta: STR.skillsMeta,
      hex: '#FFD27A',
      tint: '255,210,122',
      core: 11,
      p: [-480, -25, -40],
    },
    {
      id: 'lab',
      code: 'SYS-03',
      name: STR.lab,
      min: 2,
      desc: STR.labDesc,
      meta: STR.labMeta,
      hex: '#FF7A6B',
      tint: '255,122,107',
      core: 10,
      p: [560, 60, 320],
    },
    {
      id: 'about',
      code: 'SYS-04',
      name: STR.about,
      min: 2,
      desc: STR.aboutDesc,
      meta: STR.aboutMeta,
      hex: '#8CF0A0',
      tint: '140,240,160',
      core: 10,
      p: [30, -40, 500],
    },
    {
      id: 'contact',
      code: 'SYS-05',
      name: STR.contact,
      min: 1,
      desc: STR.contactDesc,
      meta: STR.contactMeta,
      hex: '#C3A6FF',
      tint: '195,166,255',
      core: 9,
      p: [-240, 70, -560],
    },
    {
      id: 'home',
      code: 'SYS-00',
      name: 'Home',
      min: 1,
      desc: STR.whereEveryRouteStarts,
      meta: STR.homePlanet,
      hex: '#FFB38A',
      tint: '255,179,138',
      core: 10,
      p: [-40, 0, 90],
    },
  ];
  const main: GalaxyView = {
    id: '',
    name: 'NightSky',
    desc: STR.portfolioGalaxy,
    hex: '#FFB38A',
    tint: '255,179,138',
    p: [0, 0, 0],
    systems: SYS,
    planets,
    projects,
  };
  GALAXIES = [main, ...extra.map(toGalaxyView)];
  setGalaxy(0);
}
