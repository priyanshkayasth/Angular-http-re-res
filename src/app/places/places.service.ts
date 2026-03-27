import { inject, Injectable, signal } from '@angular/core';

import { Place } from './place.model';
import { HttpClient } from '@angular/common/http';
import { catchError, map, tap, throwError } from 'rxjs';
import { ErrorService } from '../shared/error.service';

@Injectable({
  providedIn: 'root',
})
export class PlacesService {
  private errorService=inject(ErrorService)
  private httpClient = inject(HttpClient)
  private userPlaces = signal<Place[]>([]);

  loadedUserPlaces = this.userPlaces.asReadonly();

  loadAvailablePlaces() {
    return this.fetchPlaces('http://localhost:3000/places', 'Something goes wrong fetching availabel places,Please try again')
  }

  loadUserPlaces() {
    return this.fetchPlaces('http://localhost:3000/user-places', 'Something goes wrong fetching your fav places,Please try again').pipe(tap({
      next:((userPlaces)=>{this.userPlaces.set(userPlaces)})
    }))
  }

 addPlaceToUserPlaces(placeId: string) {
  return this.httpClient.put<{ userPlaces: Place[] }>('http://localhost:3000/user-places', {
    placeId,
  }).pipe(
    tap((resData) => {
      this.userPlaces.set(resData.userPlaces);
    }),
    catchError(() => {
      return throwError(() => new Error('Failed to add place. Please try again.'));
    })
  );
}

  removeUserPlace(placeId: string) {
    return this.httpClient.delete<{ userPlaces: Place[] }>(`http://localhost:3000/user-places/${placeId}`).pipe(
      tap((resData) => {
        this.userPlaces.set(resData.userPlaces);
      }),
      catchError(() => {
        return throwError(() => new Error('Failed to remove place. Please try again.'));
      })
    );
  }

  private fetchPlaces(url: string, errorMessage: string) {
    return this.httpClient.get<{ places: Place[] }>(url)
      .pipe(
        map((resData) => resData.places),
        catchError(() => {
          return throwError(() => new Error(errorMessage))
        })
      )
  }
}
