import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { AuthSession, LoginPayload, RegisterPayload, UserRole } from '../models/auth.model';
import { AuthSessionService } from './auth-session.service';

interface AuthResponsePayload {
    user: any;
    role: UserRole;
    token?: string;
    token_type?: string;
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {

    private readonly sessionSubject = new BehaviorSubject<AuthSession | null>(this.authSessionService.getSession());
    readonly session$ = this.sessionSubject.asObservable();

    constructor(private http: HttpClient, private authSessionService: AuthSessionService) {
    }

    login(payload: LoginPayload): Observable<AuthSession> {
        return this.http
            .post<ApiResponse<AuthResponsePayload>>(`${environment.apiUrl}/auth/login`, payload)
            .pipe(
                map((response) => {
                    const role = response.data.role;
                    const session: AuthSession = {
                        token: response.data.token,
                        tokenType: response.data.token_type || 'Bearer',
                        role,
                        user: response.data.user
                    };

                    return session;
                }),
                tap((session) => this.updateSession(session))
            );
    }

    register(role: 'passager' | 'conducteur', payload: RegisterPayload): Observable<void> {
        return this.http
            .post<ApiResponse<AuthResponsePayload>>(`${environment.apiUrl}/auth/register/${role}`, payload)
            .pipe(
                map(() => void 0)
            );
    }

    me(): Observable<any> {
        const session = this.sessionSubject.value;
        if (!session) {
            return of(null);
        }

        return this.http
            .get<ApiResponse<{ user: any; role: UserRole }>>(`${environment.apiUrl}/auth/me`)
            .pipe(
                map((response) => response.data),
                tap((payload) => {
                    this.updateSession({
                        ...session,
                        role: payload.role || session.role,
                        user: payload.user
                    });
                })
            );
    }

    logout(): Observable<void> {
        const session = this.sessionSubject.value;
        if (!session) {
            return of(void 0);
        }

        return this.http
            .post(`${environment.apiUrl}/auth/logout`, {})
            .pipe(
                map(() => void 0),
                catchError(() => of(void 0)),
                tap(() => this.clearSession())
            );
    }

    getSession(): AuthSession | null {
        return this.sessionSubject.value;
    }

    getToken(): string | null {
        return this.sessionSubject.value?.token || null;
    }

    isAuthenticated(): boolean {
        return !!this.getToken();
    }

    hasRole(roles: UserRole[]): boolean {
        const currentRole = this.sessionSubject.value?.role;
        return !!currentRole && roles.includes(currentRole);
    }

    clearSession(): void {
        this.authSessionService.clearSession();
        this.sessionSubject.next(null);
    }

    private updateSession(session: AuthSession): void {
        this.authSessionService.setSession(session);
        this.sessionSubject.next(session);
    }
}
