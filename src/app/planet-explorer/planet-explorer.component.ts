import { ChangeDetectorRef, Component, DOCUMENT, ElementRef, EventEmitter, HostListener, Input, OnChanges, OnDestroy, Output, SimpleChanges, ViewChild, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { EarthquakeVisualizerComponent } from '../earthquake-visualizer/earthquake-visualizer.component';
import { MarkerDetailsModal } from '../earthquake-visualizer/marker-details-modal/marker-details-modal.component';
import { FooterComponent } from '../footer/footer.component';
import { DateFilters, SidebarComponent } from '../sidebar/sidebar.component';
import { DEFAULT_ACCENT, PLANET_CONFIGS } from '../shared/constants/planet.constants';
import { PlanetConfig, PlanetFilters, QuakeData } from '../shared/interfaces/planet.interface';
import { PlanetUtilityService } from '../shared/services/planet-utility.service';

type PanelView = 'list' | 'detail' | 'filter';

/** Globe plus the panel that lists, filters and describes its quakes. The panel is a bottom sheet on phones. */
@Component({
  selector: 'app-planet-explorer',
  imports: [DatePipe, EarthquakeVisualizerComponent, FooterComponent, SidebarComponent],
  templateUrl: './planet-explorer.component.html',
  styleUrl: './planet-explorer.component.sass'
})
export class PlanetExplorerComponent implements OnChanges, OnDestroy {
  @Input({ required: true }) planet = '';
  @Input() quakes: QuakeData[] = [];
  @Input() loading = false;
  @Input() sampleData = false;
  @Output() filtersChange = new EventEmitter<PlanetFilters>();

  @ViewChild('panel', { static: true }) private panelRef!: ElementRef<HTMLElement>;
  @ViewChild('panelBody', { static: true }) private bodyRef!: ElementRef<HTMLElement>;

  readonly format = inject(PlanetUtilityService);
  private readonly dialog = inject(MatDialog);
  private readonly root = inject(DOCUMENT).documentElement;
  private readonly cdr = inject(ChangeDetectorRef);

  view: PanelView = 'list';
  selected: QuakeData | null = null;
  recordMissing = false;
  filters: DateFilters | null = null;

  sheetOpen = false;
  dragging = false;
  private dragStartY = 0;
  private dragStartOffset = 0;
  private dragOffset = 0;
  private dragMoved = false;

  get config(): PlanetConfig | undefined {
    return PLANET_CONFIGS[this.planet];
  }

  get planetName(): string {
    return this.config?.name ?? this.planet;
  }

  get recordUrl(): string | null {
    return this.selected && this.config?.recordsPath
      ? `${this.config.recordsPath}/${this.selected.id}.jpg`
      : null;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['planet']) {
      this.root.style.setProperty('--accent', this.config?.accent ?? DEFAULT_ACCENT);
    }
    if (changes['quakes'] && this.selected && !this.quakes.includes(this.selected)) {
      this.selected = null;
      if (this.view === 'detail') this.view = 'list';
    }
  }

  ngOnDestroy(): void {
    this.root.style.removeProperty('--accent');
  }

  select(quake: QuakeData): void {
    this.selected = quake;
    this.recordMissing = false;
    this.show('detail');
    // Uncover the globe so the camera move is visible on phones.
    this.sheetOpen = false;
  }

  step(direction: 1 | -1): void {
    if (!this.selected) return;
    const index = this.quakes.indexOf(this.selected);
    this.select(this.quakes[(index + direction + this.quakes.length) % this.quakes.length]);
  }

  back(): void {
    this.selected = null;
    this.show('list');
  }

  openFilters(): void {
    this.selected = null;
    this.show('filter');
    this.sheetOpen = true;
  }

  applyFilters(filters: DateFilters | null): void {
    this.filters = filters;
    this.filtersChange.emit({ ...filters, planet: this.planet });
    this.show('list');
    this.sheetOpen = false;
  }

  openRecord(): void {
    this.dialog.open(MarkerDetailsModal, {
      data: { quake: this.selected, planetName: this.planetName, imageUrl: this.recordUrl },
      panelClass: 'record-dialog',
      width: 'min(960px, calc(100vw - 24px))',
      maxWidth: 'none'
    });
  }

  // The collapsed sheet hides part of its content; reveal it when keyboard focus lands there.
  @HostListener('focusin', ['$event'])
  onFocusIn(event: FocusEvent): void {
    const target = event.target as HTMLElement;
    if (this.isSheet() && !this.sheetOpen && target.matches(':focus-visible')
      && target.getBoundingClientRect().bottom > window.innerHeight) {
      this.sheetOpen = true;
    }
  }

  dragStart(event: PointerEvent): void {
    if (!this.isSheet() || (event.target as HTMLElement).closest('.head button')) return;
    this.dragging = true;
    this.dragMoved = false;
    this.dragStartY = event.clientY;
    this.dragStartOffset = this.dragOffset = this.sheetOpen ? 0 : this.collapsedOffset();
    this.setOffset(this.dragOffset);
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  }

  dragMove(event: PointerEvent): void {
    if (!this.dragging) return;
    const delta = event.clientY - this.dragStartY;
    if (Math.abs(delta) > 6) this.dragMoved = true;
    this.dragOffset = Math.min(Math.max(this.dragStartOffset + delta, 0), this.collapsedOffset());
    this.setOffset(this.dragOffset);
  }

  dragEnd(): void {
    if (!this.dragging) return;
    this.dragging = false;
    if (this.dragMoved) {
      // A short flick in either direction is enough to change state.
      const travelled = this.dragOffset - this.dragStartOffset;
      this.sheetOpen = travelled < -40 || (travelled <= 40 && this.sheetOpen);
    } else {
      this.sheetOpen = !this.sheetOpen;
    }
    this.panelRef.nativeElement.style.removeProperty('--offset');
    this.cdr.markForCheck();
  }

  /** Keyboard and screen-reader activation; pointer taps are handled by dragEnd. */
  handleClick(event: MouseEvent): void {
    if (event.detail === 0) this.sheetOpen = !this.sheetOpen;
  }

  private show(view: PanelView): void {
    this.view = view;
    this.bodyRef.nativeElement.scrollTop = 0;
  }

  private isSheet(): boolean {
    return getComputedStyle(this.panelRef.nativeElement).getPropertyValue('--sheet').trim() === '1';
  }

  private collapsedOffset(): number {
    const panel = this.panelRef.nativeElement;
    return panel.offsetHeight - parseFloat(getComputedStyle(panel).getPropertyValue('--peek'));
  }

  private setOffset(px: number): void {
    this.panelRef.nativeElement.style.setProperty('--offset', `${px}px`);
  }
}
