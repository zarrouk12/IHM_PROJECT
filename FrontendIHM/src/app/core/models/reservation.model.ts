export interface Reservation {
    id: number;
    annonce_id: number;
    passager_id: number;
    date_reservation: string;
    nb_places_reservees: number;
    statut: string;
    annonce?: any;
    passager?: any;
}

export interface ReservationPayload {
    annonce_id: number;
    passager_id?: number;
    date_reservation: string;
    nb_places_reservees: number;
    statut?: string;
}
