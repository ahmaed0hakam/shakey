import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NEVER, of, throwError } from 'rxjs';
import { MoonComponent } from './moon.component';
import { MoonService } from './moon.service';
import { QuakeData } from '../../shared/interfaces/planet.interface';

describe('MoonComponent', () => {
  let component: MoonComponent;
  let fixture: ComponentFixture<MoonComponent>;
  let service: jasmine.SpyObj<MoonService>;
  const quakes: QuakeData[] = [{ id: 1, lat: 10, long: 20, planet: 'moon' }];

  beforeEach(async () => {
    service = jasmine.createSpyObj('MoonService', ['getQuakes', 'getFallbackDataPublic'], { usingFallback: false });
    service.getQuakes.and.returnValue(of(quakes));
    TestBed.overrideComponent(MoonComponent, {
      set: { template: '', imports: [], providers: [{ provide: MoonService, useValue: service }] }
    });
    fixture = TestBed.createComponent(MoonComponent);
    component = fixture.componentInstance;
  });

  it('loads quakes for its planet', () => {
    fixture.detectChanges();
    expect(service.getQuakes).toHaveBeenCalledWith({ planet: 'moon' });
    expect(component.quakesData).toEqual(quakes);
    expect(component.isLoading).toBeFalse();
  });

  it('is loading until the request settles', () => {
    service.getQuakes.and.returnValue(NEVER);
    fixture.detectChanges();
    expect(component.isLoading).toBeTrue();
  });

  it('uses fallback data on error', () => {
    service.getQuakes.and.returnValue(throwError(() => new Error('down')));
    service.getFallbackDataPublic.and.returnValue(quakes);
    fixture.detectChanges();
    expect(component.quakesData).toEqual(quakes);
  });
});
