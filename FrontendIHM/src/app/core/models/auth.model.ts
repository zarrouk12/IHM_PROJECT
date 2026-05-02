export type UserRole = 'admin' | 'conducteur' | 'passager';

export interface LoginPayload {
    email: string;
    mot_de_passe: string;
    device_name?: string;
}

export interface RegisterPayload {
    nom: string;
    prenom: string;
    email: string;
    telephone: string;
    mot_de_passe: string;
    mot_de_passe_confirmation: string;
    permis_conduire?: string;
}

export interface AuthSession {
    token: string;
    tokenType: string;
    role: UserRole;
    user: any;
}

export interface LaravelValidationErrors {
    [key: string]: string[];
}
