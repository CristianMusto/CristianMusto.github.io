import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { galaxiesFor, planetsFor, projectsFor, type Lang } from '../../content';
import { SYSTEMS, galaxyOf, type GalaxyText } from '../../core/seo';
import { ENGINE_STRINGS } from '../../i18n/engine-strings';
import { UI_STRINGS } from '../../i18n/ui-strings';

interface Entry {
  k?: string;
  v?: string;
  n?: string;
  t?: string;
  d?: string;
  href?: string;
}

interface Shot {
  src: string;
  alt: string;
  w: number;
  h: number;
}

/** The content fields the static page prints; see content/. */
interface Content {
  key: string;
  name: string;
  desc: string;
  kind?: string;
  parent?: string;
  ghost?: boolean;
  type?: string;
  lead?: string;
  body?: string;
  challenge?: string;
  solution?: string;
  result?: string;
  itemsTitle?: string;
  cover?: string;
  coverAlt?: string;
  facts?: Entry[];
  rows?: Entry[];
  items?: Entry[];
  blocks?: Entry[];
  gallery?: Shot[];
  link?: { href: string; label: string };
}

interface PageLink {
  href: string;
  name: string;
  desc: string;
}

/**
 * The content of a URL as plain HTML, rendered only at build time: it is what search engines and
 * visitors without JavaScript read. The app replaces it as soon as it starts.
 */
@Component({
  selector: 'sky-static-page',
  templateUrl: './static-page.html',
  styleUrl: './static-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StaticPage {
  private readonly lang: Lang = inject(ActivatedRoute).snapshot.paramMap.get('lang') === 'it' ? 'it' : 'en';
  private readonly names = ENGINE_STRINGS[this.lang];
  protected readonly t = UI_STRINGS[this.lang];
  private readonly path = inject(Router).url.split(/[?#]/)[0].split('/').filter(Boolean).slice(1);
  private readonly galaxies = galaxiesFor(this.lang) as unknown as GalaxyText[];
  private readonly place = galaxyOf(this.lang, this.path.join('/'));
  private readonly galaxy = this.place.galaxy;
  /** Path inside the current galaxy: system, planet, project. */
  private readonly inner = this.place.rest;
  private readonly planets = (this.galaxy
    ? Object.fromEntries(this.galaxy.systems.map(s => [s.id, s.planets]))
    : planetsFor(this.lang)) as unknown as Record<string, Content[]>;
  private readonly projects = (this.galaxy
    ? (this.galaxy.projects ?? [])
    : projectsFor(this.lang)) as unknown as Content[];
  /** Unknown addresses fall back to the home text; the app shows its own 404. */
  private readonly system = this.planets[this.inner[0]] || this.path[0] === 'universe' ? this.inner[0] : '';
  private readonly planet = this.planets[this.system]?.find(p => p.key === this.inner[1]);

  protected readonly home = !this.system;
  protected readonly page: Content = this.current();
  protected readonly menu: PageLink[] = (this.galaxy
    ? this.galaxy.systems.map(s => s.id)
    : Object.keys(SYSTEMS)
  ).map(id => this.systemLink(id));
  protected readonly links: PageLink[] = this.children();
  protected readonly homeHref = `/${this.lang}/`;
  protected readonly otherLang = this.lang === 'it' ? 'en' : 'it';
  protected readonly otherHref = '/' + [this.otherLang, ...this.path].join('/') + '/';
  /** The case study keeps its text in the UI strings. */
  protected readonly caseText: [string, string][] =
    this.page.type === 'case'
      ? [
          [this.t.theBrief, this.t.caseBrief],
          [this.t.aMarkThatDraws, this.t.theLogoIsMade],
          [this.t.oneColorPerSystem, this.t.everySectionHasIts],
          [this.t.theSiteBecomesA, this.t.insteadOfAMenu],
          [this.t.travelingBetweenSections, this.t.movingBetweenSectionsIs],
          [this.t.aSharedLanguage, this.t.colorsTypeRadiiAnd],
        ]
      : [];

  private current(): Content {
    const project = this.projects.find(p => p.key === this.inner[2] && p.parent === this.inner[1]);
    if (project ?? this.planet) return (project ?? this.planet) as Content;
    if (this.galaxy && this.home) {
      const { hero, link } = this.galaxy;
      return { key: '', name: hero.title, desc: hero.lead, link };
    }
    if (this.home) return { key: '', name: this.t.heroTitle, desc: this.t.heroLead };
    if (this.system === 'universe') return { key: '', name: this.t.universe, desc: this.t.universeHint };
    const { name, desc } = this.systemLink(this.system);
    return { key: this.system, name, desc };
  }

  private systemLink(id: string): PageLink {
    const own = this.galaxy?.systems.find(s => s.id === id);
    if (own) return { href: this.href(this.galaxy?.id ?? '', id), name: own.name, desc: own.desc };
    const [name, desc] = SYSTEMS[id];
    return { href: this.href(id), name: this.names[name], desc: this.names[desc] };
  }

  /** Pages one level below: sections of a system, projects of a company. */
  private children(): PageLink[] {
    if (!this.galaxy && this.system === 'universe')
      return this.galaxies.map(g => ({ href: this.href(g.id), name: g.name, desc: g.desc }));
    if (this.home) return this.menu;
    if (this.inner[2]) return [];
    const below = this.planet
      ? this.projects.filter(
          p => (this.galaxy || this.system === 'projects') && p.parent === this.planet?.key,
        )
      : (this.planets[this.system] ?? []).filter(p => !p.ghost);
    return below.map(p => ({ href: this.href(...this.path, p.key), name: p.name, desc: p.desc }));
  }

  private href(...path: string[]): string {
    return '/' + [this.lang, ...path].join('/') + '/';
  }
}
