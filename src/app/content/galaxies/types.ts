import type { PlanetData, ProjectData, Text } from '../types';

/** A star system of an extra galaxy: a section with its pages. */
export interface GalaxySystem {
  /** URL segment, unique inside the galaxy. */
  id: string;
  name: Text;
  desc: Text;
  /** Short line in the list view, e.g. '3 planets'. */
  meta: Text;
  /** Reading time in minutes, also the jump length. */
  min: number;
  /** '#rrggbb' */
  hex: string;
  /** Position in the galaxy, within about 700 units of the centre: [x, y, z]. */
  p: [number, number, number];
  planets: PlanetData[];
}

/**
 * A galaxy next to the portfolio, for a product or a large project. Lives at /:lang/:id.
 * Its Home star is added automatically.
 */
export interface GalaxyData {
  /** URL segment. Cannot be the id of a portfolio system, 'home' or 'universe'. */
  id: string;
  name: Text;
  /** One line under the name in the universe view. */
  desc: Text;
  /**
   * Main colour: its nebulae, core and stars, and the main button, whose text is dark. Pick a light one.
   */
  hex: string;
  /** Second colour, mixed with the first in the sky of the galaxy. */
  accent: string;
  /** Position in the universe; the portfolio is at [0, 0, 0]. Keep about 3500 units between galaxies. */
  p: [number, number, number];
  hero: { title: Text; lead: Text };
  /** Main action of the galaxy: website, store page or download. */
  link?: { href: string; label: Text };
  systems: GalaxySystem[];
  /** Project pages; `parent` is the key of a planet of type 'company'. */
  projects?: ProjectData[];
}
