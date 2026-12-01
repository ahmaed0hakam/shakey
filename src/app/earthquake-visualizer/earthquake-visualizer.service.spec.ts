import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { EarthquakeVisualizerService } from './earthquake-visualizer.service';

describe('EarthquakeVisualizerService', () => {
  let service: EarthquakeVisualizerService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(EarthquakeVisualizerService);
  });

  it('filters by date range', () => {
    let ids: number[] = [];
    service
      .getEarthquakesByDate(new Date('2023-09-28T00:00:00Z'), new Date('2023-09-30T00:00:00Z'))
      .subscribe((quakes) => (ids = quakes.map((q) => q.id)));
    expect(ids).toEqual([2, 3]);
  });

  it('falls back to sample data when the API fails', () => {
    let count = 0;
    service.fetchEarthquakesFromApi().subscribe((quakes) => (count = quakes.length));
    TestBed.inject(HttpTestingController).expectOne('/earthquakes').error(new ProgressEvent('error'));
    expect(count).toBe(3);
  });
});
