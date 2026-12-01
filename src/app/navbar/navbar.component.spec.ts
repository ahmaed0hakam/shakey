import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NavbarComponent } from './navbar.component';
import { PLANET_CONFIGS } from '../shared/constants/planet.constants';

describe('NavbarComponent', () => {
  it('links to every configured planet', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(NavbarComponent);
    fixture.detectChanges();
    const links: HTMLAnchorElement[] = Array.from(fixture.nativeElement.querySelectorAll('nav a'));
    expect(links.map((a) => a.getAttribute('href'))).toEqual(Object.keys(PLANET_CONFIGS).map((key) => `/${key}`));
  });
});
