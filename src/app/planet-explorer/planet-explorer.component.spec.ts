import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EarthquakeVisualizerComponent } from '../earthquake-visualizer/earthquake-visualizer.component';
import { QuakeData } from '../shared/interfaces/planet.interface';
import { PlanetExplorerComponent } from './planet-explorer.component';

@Component({ selector: 'app-earthquake-visualizer', template: '' })
class VisualizerStub {
  @Input() planet = '';
  @Input() quakesData: QuakeData[] = [];
  @Input() selectedId: number | null = null;
  @Output() markerSelect = new EventEmitter<QuakeData>();
}

describe('PlanetExplorerComponent', () => {
  let fixture: ComponentFixture<PlanetExplorerComponent>;
  let component: PlanetExplorerComponent;
  const quakes: QuakeData[] = [
    { id: 1, lat: 10, long: 20, planet: 'moon' },
    { id: 2, lat: -10, long: -20, planet: 'moon' }
  ];

  beforeEach(() => {
    TestBed.overrideComponent(PlanetExplorerComponent, {
      remove: { imports: [EarthquakeVisualizerComponent] },
      add: { imports: [VisualizerStub] }
    });
    fixture = TestBed.createComponent(PlanetExplorerComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('planet', 'moon');
    fixture.componentRef.setInput('quakes', quakes);
    fixture.detectChanges();
  });

  it('lists quakes and opens one', () => {
    const rows = fixture.nativeElement.querySelectorAll('.row');
    expect(rows.length).toBe(2);
    rows[1].click();
    fixture.detectChanges();
    expect(component.selected).toBe(quakes[1]);
    expect(fixture.nativeElement.querySelector('.detail').textContent).toContain('10.0000°S, 20.0000°W');
  });

  it('wraps when stepping past either end', () => {
    component.select(quakes[0]);
    component.step(-1);
    expect(component.selected).toBe(quakes[1]);
    component.step(1);
    expect(component.selected).toBe(quakes[0]);
  });

  it('returns to the list when the selected quake is no longer present', () => {
    component.select(quakes[0]);
    fixture.componentRef.setInput('quakes', []);
    fixture.detectChanges();
    expect(component.view).toBe('list');
    expect(component.selected).toBeNull();
  });

  it('adds the planet to emitted filters', () => {
    const spy = spyOn(component.filtersChange, 'emit');
    const startDate = new Date(0);
    component.applyFilters({ startDate });
    expect(spy).toHaveBeenCalledWith({ startDate, planet: 'moon' });
  });
});
