import { TestBed } from '@angular/core/testing';
import { EarthquakeVisualizerComponent } from './earthquake-visualizer.component';

describe('EarthquakeVisualizerComponent', () => {
  it('survives creation, data changes and teardown', () => {
    const fixture = TestBed.createComponent(EarthquakeVisualizerComponent);
    fixture.componentRef.setInput('planet', 'moon');
    fixture.detectChanges();
    fixture.componentRef.setInput('quakesData', [{ id: 1, lat: 10, long: 20, planet: 'moon' }]);
    fixture.componentRef.setInput('selectedId', 1);
    expect(() => fixture.detectChanges()).not.toThrow();
    expect(() => fixture.destroy()).not.toThrow();
  });
});
