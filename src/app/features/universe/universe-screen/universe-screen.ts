import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SkyRef } from '../../../shared/sky-ref';
import { ViewPart } from '../../../shared/view-part';

/** Universe view: a button over each galaxy, placed every frame by the engine (see engine/universe.ts). */
@Component({
  selector: 'sky-universe-screen',
  imports: [SkyRef],
  templateUrl: './universe-screen.html',
  styleUrl: './universe-screen.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
})
export class UniverseScreen extends ViewPart {}
