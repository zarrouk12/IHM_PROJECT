import { Injectable } from '@angular/core';
import { AuthSession } from '../models/auth.model';

@Injectable({
    providedIn: 'root'
})
export class AuthSessionService {

    private readonly storageKey = 'projetihm_auth_session';

    getSession(): AuthSession | null {
        const rawSession = localStorage.getItem(this.storageKey);
        if (!rawSession) {
            return null;
        }

        try {
            return JSON.parse(rawSession) as AuthSession;
        } catch (error) {
            localStorage.removeItem(this.storageKey);
            return null;
        }
    }

    setSession(session: AuthSession): void {
        localStorage.setItem(this.storageKey, JSON.stringify(session));
    }

    clearSession(): void {
        localStorage.removeItem(this.storageKey);
    }
}
