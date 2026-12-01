import { Component } from '@angular/core';
import { PlanetExplorerComponent } from '../../planet-explorer/planet-explorer.component';
import { MarsService } from './mars.service';
import { BasePlanetComponent } from '../../shared/components/base-planet.component';
import { HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-mars',
  imports: [PlanetExplorerComponent, HttpClientModule],
  templateUrl: './mars.component.html',
  styleUrls: ['./mars.component.sass', '../planet.sass'],
  providers: [MarsService]
})
export class MarsComponent extends BasePlanetComponent {
  constructor(marsService: MarsService) {
    super(marsService);
  }

  protected getPlanetName(): string {
    return 'mars';
  }
}
