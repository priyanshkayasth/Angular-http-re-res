import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';

import { Place } from '../place.model';
import { PlacesContainerComponent } from '../places-container/places-container.component';
import { PlacesComponent } from '../places.component';
import { finalize } from 'rxjs';
import { PlacesService } from '../places.service';

@Component({
  selector: 'app-user-places',
  standalone: true,
  templateUrl: './user-places.component.html',
  styleUrl: './user-places.component.css',
  imports: [PlacesContainerComponent, PlacesComponent],
})
export class UserPlacesComponent  implements OnInit{

  isFetching = signal(false)
  error = signal('')

  private placesService=inject(PlacesService)
  private destroyRef = inject(DestroyRef)
  places=this.placesService.loadedUserPlaces

  ngOnInit() {
    this.isFetching.set(true)
    const subscription = 
    this.placesService.loadUserPlaces()
      .pipe(
        finalize(() => this.isFetching.set(false))
      )
      .subscribe({
        error: (error: Error) => {
          this.error.set(error.message)
        }
      })
    this.destroyRef.onDestroy(() => {
      subscription.unsubscribe()
    })
  }

  onRemovePlace(place: Place) {
    const subscription = this.placesService.removeUserPlace(place.id).subscribe({
      error: (error: Error) => {
        this.error.set(error.message);
      }
    });
    this.destroyRef.onDestroy(() => {
      subscription.unsubscribe();
    });
  }
}
