import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { DateRange, MatCalendar } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';
import { PlanetFilters } from '../shared/interfaces/planet.interface';

export type DateFilters = Pick<PlanetFilters, 'startDate' | 'endDate'>;

/** Date-range picker for the quake list. */
@Component({
  selector: 'app-sidebar',
  providers: [provideNativeDateAdapter()],
  imports: [MatCalendar, DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.sass'
})
export class SidebarComponent {
  /** The filters in effect; clearing them elsewhere also clears the calendar. */
  @Input() set applied(filters: DateFilters | null) {
    if (!filters) this.range = null;
  }
  @Output() filtersChange = new EventEmitter<DateFilters | null>();

  range: DateRange<Date> | null = null;
  readonly pastDate = new Date(1970, 0, 1);

  selectedDateChange(date: Date | null): void {
    if (!date) return;
    const start = this.range?.start;
    if (!start || this.range?.end) {
      this.range = new DateRange<Date>(date, null);
    } else {
      this.range = date < start ? new DateRange(date, start) : new DateRange(start, date);
    }
  }

  clear(): void {
    this.range = null;
    this.filtersChange.emit(null);
  }

  search(): void {
    const { start, end } = this.range ?? {};
    if (!start) return;
    // Use UTC day boundaries so the API receives the calendar day that was picked.
    const filters: DateFilters = { startDate: utcDay(start) };
    if (end) filters.endDate = new Date(utcDay(end).getTime() + 86_400_000 - 1);
    this.filtersChange.emit(filters);
  }
}

function utcDay(date: Date): Date {
  return new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
}
