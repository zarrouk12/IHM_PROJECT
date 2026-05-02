import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { AuthService } from '../../../core/services/auth.service';
import { AuthSession, LaravelValidationErrors } from '../../../core/models/auth.model';

@Component({
    selector: 'app-login-page',
    templateUrl: './login-page.component.html',
    styleUrls: ['./login-page.component.scss']
})
export class LoginPageComponent {

    loading = false;
    apiError: string | null = null;
    infoMessage: string | null = null;
    serverValidationErrors: LaravelValidationErrors = {};

    get registerQueryParams(): { redirect: string | null } {
        return {
            redirect: this.route.snapshot.queryParamMap.get('redirect')
        };
    }

    readonly form = this.formBuilder.group({
        email: ['', [Validators.required, Validators.email]],
        mot_de_passe: ['', [Validators.required, Validators.minLength(6)]]
    });

    constructor(
        private formBuilder: FormBuilder,
        private authService: AuthService,
        private router: Router,
        private route: ActivatedRoute
    ) {
        if (this.route.snapshot.queryParamMap.get('registered') === '1') {
            this.infoMessage = 'Compte créé avec succès ! Connectez-vous pour continuer.';
        }
    }

    submit(): void {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        this.apiError = null;
        this.serverValidationErrors = {};
        this.loading = true;

        const raw = this.form.getRawValue();

        this.authService
            .login({
                email: raw.email || '',
                mot_de_passe: raw.mot_de_passe || '',
                device_name: 'projetihm-web'
            })
            .pipe(finalize(() => this.loading = false))
            .subscribe({
                next: (session) => {
                    this.infoMessage = null;
                    this.router.navigateByUrl(this.resolveRedirect(session));
                },
                error: (error) => {
                    if (error.status === 422) {
                        this.serverValidationErrors = this.readValidationErrors(error.error);
                        this.apiError = error?.error?.message || 'Veuillez vérifier les informations saisies.';
                        return;
                    }

                    this.apiError = error?.error?.message || 'Email ou mot de passe incorrect.';
                }
            });
    }

    fieldError(name: string): string | null {
        const field = this.form.get(name);
        if (!field) {
            return null;
        }

        if (this.serverValidationErrors[name]?.length) {
            return this.serverValidationErrors[name][0];
        }

        if (!field.touched) {
            return null;
        }

        if (field.hasError('required')) {
            return 'Ce champ est obligatoire.';
        }

        if (field.hasError('email')) {
            return "Format d'email invalide.";
        }

        if (field.hasError('minlength')) {
            return 'Le mot de passe doit contenir au moins 6 caractères.';
        }

        return null;
    }

    private resolveRedirect(session: AuthSession): string {
        const redirect = this.route.snapshot.queryParamMap.get('redirect');
        if (redirect) {
            return redirect;
        }

        switch (session.role) {
            case 'admin':
                return '/dashboard/admin';
            case 'conducteur':
                return '/dashboard/conducteur';
            case 'passager':
                return '/dashboard/passager';
            default:
                return '/dashboard';
        }
    }

    private readValidationErrors(payload: any): LaravelValidationErrors {
        if (!payload) {
            return {};
        }

        if (payload.errors && typeof payload.errors === 'object') {
            return payload.errors;
        }

        if (payload.data?.errors && typeof payload.data.errors === 'object') {
            return payload.data.errors;
        }

        return {};
    }
}
