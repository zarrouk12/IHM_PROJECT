import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BaseApiService } from './base-api.service';
import { Reservation } from '../../models/reservation.model';
import { ApiResponse } from '../../models/api-response.model';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ReservationsService extends BaseApiService<Reservation> {
    protected endpoint = 'reservations';

    constructor(http: HttpClient) {
        super(http);
    }

    reserveAnnonce(annonceId: number, payload: { nb_places_reservees: number }): Observable<ApiResponse<Reservation>> {
        return this.http.post<ApiResponse<Reservation>>(
            `${environment.apiUrl}/passager/annonces/${annonceId}/reserver`,
            payload
        );
    }

    mesReservationsPassager(): Observable<ApiResponse<Reservation[]>> {
        return this.http.get<ApiResponse<Reservation[]>>(`${environment.apiUrl}/passager/reservations`);
    }

    annulerReservation(reservationId: number): Observable<ApiResponse<Reservation>> {
        return this.http.patch<ApiResponse<Reservation>>(
            `${environment.apiUrl}/passager/reservations/${reservationId}/annuler`,
            {}
        );
    }

    mesReservationsConducteur(): Observable<ApiResponse<Reservation[]>> {
        return this.http.get<ApiResponse<Reservation[]>>(`${environment.apiUrl}/conducteur/reservations`);
    }

    accepterReservation(reservationId: number): Observable<ApiResponse<Reservation>> {
        return this.http.patch<ApiResponse<Reservation>>(
            `${environment.apiUrl}/conducteur/reservations/${reservationId}/accepter`,
            {}
        );
    }

    refuserReservation(reservationId: number): Observable<ApiResponse<Reservation>> {
        return this.http.patch<ApiResponse<Reservation>>(
            `${environment.apiUrl}/conducteur/reservations/${reservationId}/refuser`,
            {}
        );
    }
}
