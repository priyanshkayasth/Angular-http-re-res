import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';

import { Place } from '../place.model';
import { PlacesComponent } from '../places.component';
import { PlacesContainerComponent } from '../places-container/places-container.component';
import { HttpClient } from '@angular/common/http';
import { catchError, finalize, map, throwError } from 'rxjs';
import { PlacesService } from '../places.service';

@Component({
  selector: 'app-available-places',
  standalone: true,
  templateUrl: './available-places.component.html',
  styleUrl: './available-places.component.css',
  imports: [PlacesComponent, PlacesContainerComponent],
})
export class AvailablePlacesComponent implements OnInit {

  isFetching = signal(false)
  error = signal('')
  private placesService = inject(PlacesService)
  places = signal<Place[] | undefined>(undefined);
  // places1:Place[]= []

  private destroyRef = inject(DestroyRef)
  // constructor(private httpClient:HttpClient){}
  ngOnInit() {
    this.isFetching.set(true)
    const subscription = this.placesService.loadAvailablePlaces()
      .pipe(
        finalize(() => this.isFetching.set(false))
      )
      .subscribe({
        next: (places) => {
          this.places.set(places);
          // this.places1 = places;
        },
        error: (error: Error) => {
          this.error.set(error.message)
        }
      })
    this.destroyRef.onDestroy(() => {
      subscription.unsubscribe()
    })

  }

onSelectPlace(selectedPlace: Place) {
  const subscription = this.placesService.addPlaceToUserPlaces(selectedPlace.id).subscribe({
    error: (error: Error) => {
      this.error.set(error.message);
    }
  });

  this.destroyRef.onDestroy(() => subscription.unsubscribe());
}
}
