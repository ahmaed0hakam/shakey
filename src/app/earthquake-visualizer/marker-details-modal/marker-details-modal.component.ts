import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogActions, MatDialogClose, MatDialogContent, MatDialogTitle } from '@angular/material/dialog';
import { QuakeData } from '../../shared/interfaces/planet.interface';
import { PlanetUtilityService } from '../../shared/services/planet-utility.service';

export interface MarkerDetailsData {
  quake: QuakeData;
  planetName: string;
  imageUrl: string;
}

@Component({
  selector: 'app-marker-details-modal',
  templateUrl: './marker-details-modal.component.html',
  styleUrl: './marker-details-modal.component.sass',
  imports: [MatDialogTitle, MatDialogContent, MatDialogActions, MatDialogClose]
})
export class MarkerDetailsModal {
  readonly data = inject<MarkerDetailsData>(MAT_DIALOG_DATA);
  readonly format = inject(PlanetUtilityService);
}
