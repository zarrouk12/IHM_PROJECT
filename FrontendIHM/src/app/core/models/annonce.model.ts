export interface Annonce {
    id: number;
    conducteur_id: number;
    admin_id: number;
    validated_by?: number | null;
    ville_depart: string;
    ville_destination: string;
    date_heure: string;
    prix_par_place: number;
    nb_places: number;
    conditions: string;
    statut: string;
    conducteur?: any;
    validateur?: any;
}

export interface AnnoncePayload {
    ville_depart: string;
    ville_destination: string;
    date_heure: string;
    prix_par_place: number;
    nb_places: number;
    conditions: string;
    statut?: string;
}
