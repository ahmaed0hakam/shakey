import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MarkerDetailsModal } from './marker-details-modal.component';

describe('MarkerDetailsModal', () => {
  it('receives the quake to show', () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: MatDialogRef, useValue: { _containerInstance: {} } },
        {
          provide: MAT_DIALOG_DATA,
          useValue: { quake: { id: 1, lat: 10, long: 20, planet: 'moon' }, planetName: 'Moon', imageUrl: 'x/1.jpg' }
        }
      ]
    });
    const fixture = TestBed.createComponent(MarkerDetailsModal);
    expect(fixture.componentInstance.data.planetName).toBe('Moon');
  });
});
