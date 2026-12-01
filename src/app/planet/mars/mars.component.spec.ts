import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NEVER, of, throwError } from 'rxjs';
import { MarsComponent } from './mars.component';
import { MarsService } from './mars.service';
import { QuakeData } from '../../shared/interfaces/planet.interface';

describe('MarsComponent', () => {
  let component: MarsComponent;
  let fixture: ComponentFixture<MarsComponent>;
  let service: jasmine.SpyObj<MarsService>;
  const quakes: QuakeData[] = [{ id: 1, lat: 10, long: 20, planet: 'mars' }];

  beforeEach(async () => {
    service = jasmine.createSpyObj('MarsService', ['getQuakes', 'getFallbackDataPublic'], { usingFallback: false });
    service.getQuakes.and.returnValue(of(quakes));
    TestBed.overrideComponent(MarsComponent, {
      set: { template: '', imports: [], providers: [{ provide: MarsService, useValue: service }] }
    });
    fixture = TestBed.createComponent(MarsComponent);
    component = fixture.componentInstance;
  });

  it('loads quakes for its planet', () => {
    fixture.detectChanges();
    expect(service.getQuakes).toHaveBeenCalledWith({ planet: 'mars' });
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
