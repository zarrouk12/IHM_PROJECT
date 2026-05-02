import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';

export interface ProfilUser {
    id: number;
    nom: string;
    prenom: string;
    email: string;
    telephone: string;
    role: string;
    statut?: string;
    permis_conduire?: string | null;
}

export interface UpdateProfilPayload {
    nom?: string;
    prenom?: string;
    email?: string;
    telephone?: string;
    permis_conduire?: string | null;
}

export interface ChangePasswordPayload {
    ancien_mot_de_passe: string;
    nouveau_mot_de_passe: string;
    nouveau_mot_de_passe_confirmation: string;
}

@Injectable({ providedIn: 'root' })
export class ProfilService {

    private readonly endpoint = `${environment.apiUrl}/profil`;

    constructor(private http: HttpClient) {}

    show(): Observable<{ user: ProfilUser; role: string }> {
        return this.http.get<any>(this.endpoint).pipe(map((r) => r?.data ?? r));
    }

    update(payload: UpdateProfilPayload): Observable<{ user: ProfilUser; role: string }> {
        return this.http.put<any>(this.endpoint, payload).pipe(map((r) => r?.data ?? r));
    }

    changerMotDePasse(payload: ChangePasswordPayload): Observable<void> {
        return this.http.put<any>(`${this.endpoint}/changer-mot-de-passe`, payload).pipe(map(() => void 0));
    }

    supprimer(): Observable<void> {
        return this.http.delete<any>(this.endpoint).pipe(map(() => void 0));
    }
}
