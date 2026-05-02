import { Component } from '@angular/core';
import { AbstractControl, FormBuilder, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { LaravelValidationErrors } from '../../../core/models/auth.model';
import { AuthService } from '../../../core/services/auth.service';

type RegisterRole = 'passager' | 'conducteur';

@Component({
    selector: 'app-register-page',
    templateUrl: './register-page.component.html',
    styleUrls: ['./register-page.component.scss']
})
export class RegisterPageComponent {

    loading = false;
    apiError: string | null = null;
    serverValidationErrors: LaravelValidationErrors = {};
    successMessage: string | null = null;

    get loginQueryParams(): { redirect: string | null } {
        return {
            redirect: this.route.snapshot.queryParamMap.get('redirect')
        };
    }

    readonly roleOptions = [
        { label: 'Passager', value: 'passager' as RegisterRole },
        { label: 'Conducteur', value: 'conducteur' as RegisterRole }
    ];

    readonly form = this.formBuilder.group({
        role: ['passager' as RegisterRole, [Validators.required]],
        nom: ['', [Validators.required, Validators.maxLength(255)]],
        prenom: ['', [Validators.required, Validators.maxLength(255)]],
        email: ['', [Validators.required, Validators.email]],
        telephone: ['', [Validators.required, Validators.maxLength(50)]],
        mot_de_passe: ['', [Validators.required, Validators.minLength(8)]],
        mot_de_passe_confirmation: ['', [Validators.required]],
        permis_conduire: ['']
    }, {
        validators: [this.passwordMatchValidator()]
    });

    constructor(
        private formBuilder: FormBuilder,
        private authService: AuthService,
        private router: Router,
        private route: ActivatedRoute
    ) {
        this.form.get('role')?.valueChanges.subscribe((role) => {
            const permisControl = this.form.get('permis_conduire');
            if (role === 'conducteur') {
                permisControl?.setValidators([Validators.required, Validators.maxLength(255)]);
            } else {
                permisControl?.clearValidators();
                permisControl?.setValue('');
            }

            permisControl?.updateValueAndValidity({ emitEvent: false });
        });
    }

    submit(): void {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        this.apiError = null;
        this.successMessage = null;
        this.serverValidationErrors = {};
        this.loading = true;

        const raw = this.form.getRawValue();
        const role = raw.role || 'passager';
        const payload: any = {
            nom: (raw.nom || '').trim(),
            prenom: (raw.prenom || '').trim(),
            email: (raw.email || '').trim(),
            telephone: (raw.telephone || '').trim(),
            mot_de_passe: raw.mot_de_passe || '',
            mot_de_passe_confirmation: raw.mot_de_passe_confirmation || ''
        };
        if (role === 'conducteur') {
            payload.permis_conduire = (raw.permis_conduire || '').trim();
        }

        this.authService
            .register(role, payload)
            .pipe(finalize(() => this.loading = false))
            .subscribe({
                next: () => {
                    this.router.navigate(['/auth/login'], {
                        queryParams: {
                            redirect: this.route.snapshot.queryParamMap.get('redirect'),
                            registered: '1'
                        }
                    });
                },
                error: (error) => {
                    if (error.status === 422) {
                        this.serverValidationErrors = this.readValidationErrors(error.error);
                        const firstError = ([] as string[])
                            .concat(...Object.values(this.serverValidationErrors))
                            .find((m) => !!m);
                        this.apiError = error?.error?.message
                            || firstError
                            || 'Veuillez vérifier les informations saisies.';
                        return;
                    }

                    this.apiError = error?.error?.message || "La création du compte a échoué. Merci de réessayer.";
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

        if (name === 'mot_de_passe_confirmation' && this.form.hasError('passwordMismatch') && field.touched) {
            return 'Les mots de passe ne correspondent pas.';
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

        if (field.hasError('maxlength')) {
            return 'La valeur saisie est trop longue.';
        }

        if (field.hasError('minlength')) {
            return 'Le mot de passe doit contenir au moins 8 caractères.';
        }

        return null;
    }

    private passwordMatchValidator(): ValidatorFn {
        return (control: AbstractControl): ValidationErrors | null => {
            const password = control.get('mot_de_passe')?.value;
            const confirmation = control.get('mot_de_passe_confirmation')?.value;

            if (!password || !confirmation) {
                return null;
            }

            return password === confirmation ? null : { passwordMismatch: true };
        };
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