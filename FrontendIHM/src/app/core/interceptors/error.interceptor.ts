import { Injectable } from '@angular/core';
import {
    HttpErrorResponse,
    HttpEvent,
    HttpHandler,
    HttpInterceptor,
    HttpRequest
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { ApiErrorService } from '../services/api-error.service';
import { AuthService } from '../services/auth.service';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {

    constructor(
        private apiErrorService: ApiErrorService,
        private authService: AuthService,
        private router: Router
    ) {
    }

    intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        return next.handle(req).pipe(
            catchError((error: HttpErrorResponse) => {
                const isAuthEntryPoint = req.url.includes('/auth/login') || req.url.includes('/auth/register');

                if (error.status === 422) {
                    return throwError(() => error);
                }

                if (error.status === 401) {
                    if (isAuthEntryPoint) {
                        return throwError(() => error);
                    }

                    this.authService.clearSession();
                    this.apiErrorService.setError('Votre session a expire. Veuillez vous reconnecter.');
                    this.router.navigate(['/auth/login']);
                } else if (error.status === 403) {
                    this.apiErrorService.setError('Acces refuse. Vos droits ne permettent pas cette operation.');
                } else if (error.status >= 500) {
                    this.apiErrorService.setError('Erreur serveur. Merci de reessayer plus tard.');
                } else if (error.status === 0) {
                    this.apiErrorService.setError('Le backend Laravel est inaccessible. Verifiez l API.');
                } else {
                    this.apiErrorService.setError(this.readErrorMessage(error));
                }

                return throwError(() => error);
            })
        );
    }

    private readErrorMessage(error: HttpErrorResponse): string {
        const payload = error.error;
        if (!payload) {
            return 'Une erreur est survenue.';
        }

        if (typeof payload === 'string') {
            return payload;
        }

        return payload.message || 'Une erreur est survenue.';
    }
}
