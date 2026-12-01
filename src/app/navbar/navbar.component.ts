import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { DEFAULT_ACCENT, PLANET_CONFIGS } from '../shared/constants/planet.constants';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.sass'
})
export class NavbarComponent {
  readonly planets = Object.entries(PLANET_CONFIGS).map(([key, config]) => ({
    path: `/${key}`,
    name: config.name,
    accent: config.accent ?? DEFAULT_ACCENT
  }));
}
