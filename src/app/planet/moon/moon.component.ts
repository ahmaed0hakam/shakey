import { Component } from '@angular/core';
import { PlanetExplorerComponent } from '../../planet-explorer/planet-explorer.component';
import { MoonService } from './moon.service';
import { BasePlanetComponent } from '../../shared/components/base-planet.component';
import { HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-moon',
  imports: [PlanetExplorerComponent, HttpClientModule],
  templateUrl: './moon.component.html',
  styleUrls: ['./moon.component.sass', '../planet.sass'],
  providers: [MoonService],
})
export class MoonComponent extends BasePlanetComponent {
  constructor(moonService: MoonService) {
    super(moonService);
  }

  protected getPlanetName(): string {
    return 'moon';
  }
}
