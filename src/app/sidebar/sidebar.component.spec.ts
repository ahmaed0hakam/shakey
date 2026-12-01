import { TestBed } from '@angular/core/testing';
import { SidebarComponent } from './sidebar.component';

describe('SidebarComponent', () => {
  let component: SidebarComponent;
  let emitted: unknown[];

  beforeEach(() => {
    const fixture = TestBed.createComponent(SidebarComponent);
    component = fixture.componentInstance;
    emitted = [];
    component.filtersChange.subscribe((value) => emitted.push(value));
    fixture.detectChanges();
  });

  it('emits the picked days as UTC boundaries, whichever order they are picked in', () => {
    component.selectedDateChange(new Date(1970, 0, 14));
    component.selectedDateChange(new Date(1970, 0, 5));
    component.search();
    expect(emitted).toEqual([
      { startDate: new Date('1970-01-05T00:00:00.000Z'), endDate: new Date('1970-01-14T23:59:59.999Z') }
    ]);
  });

  it('emits only a start date until an end is picked', () => {
    component.selectedDateChange(new Date(1970, 0, 5));
    component.search();
    expect(emitted).toEqual([{ startDate: new Date('1970-01-05T00:00:00.000Z') }]);
  });

  it('does nothing without a start date', () => {
    component.search();
    expect(emitted).toEqual([]);
  });

  it('clears the range', () => {
    component.selectedDateChange(new Date(1970, 0, 5));
    component.clear();
    expect(component.range).toBeNull();
    expect(emitted).toEqual([null]);
  });
});
