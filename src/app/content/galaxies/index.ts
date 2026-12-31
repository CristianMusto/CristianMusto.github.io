import { DRAFTS } from './drafts';
import type { GalaxyData } from './types';

export type { GalaxyData, GalaxySystem } from './types';

/** Published galaxies, besides the portfolio. With none, the universe view does not exist. */
const PUBLISHED: GalaxyData[] = [];

export const GALAXIES: GalaxyData[] = [...PUBLISHED, ...DRAFTS];
