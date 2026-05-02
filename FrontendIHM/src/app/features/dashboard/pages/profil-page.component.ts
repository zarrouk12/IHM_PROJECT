import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { finalize } from 'rxjs/operators';
import { AuthService } from '../../../core/services/auth.service';
import { ProfilService, ProfilUser } from '../../../core/services/api/profil.service';

@Component({
    selector: 'app-profil-page',
    templateUrl: './profil-page.component.html',
    styleUrls: ['./profil-page.component.scss', './trajecto-dashboard.shared.scss'],
    providers: [ConfirmationService, MessageService]
})
export class ProfilPageComponent implements OnInit {

    user: ProfilUser | null = null;
    role: string = '';
    loading = true;
    savingProfile = false;
    savingPassword = false;
    deleting = false;
    apiError: string | null = null;

    readonly profileForm = this.fb.group({
        nom: ['', [Validators.required, Validators.maxLength(255)]],
        prenom: ['', [Validators.required, Validators.maxLength(255)]],
        email: ['', [Validators.required, Validators.email]],
        telephone: ['', [Validators.required, Validators.maxLength(50)]],
        permis_conduire: ['']
    });

    readonly passwordForm = this.fb.group({
        ancien_mot_de_passe: ['', [Validators.required]],
        nouveau_mot_de_passe: ['', [Validators.required, Validators.minLength(8)]],
        nouveau_mot_de_passe_confirmation: ['', [Validators.required]]
    });

    constructor(
        private fb: FormBuilder,
        private profilService: ProfilService,
        private authService: AuthService,
        private confirmationService: ConfirmationService,
        private messageService: MessageService,
        private router: Router
    ) {}

    ngOnInit(): void {
        this.load();
    }

    get fullName(): string {
        if (!this.user) { return ''; }
        return `${this.user.prenom || ''} ${this.user.nom || ''}`.trim();
    }

    get initials(): string {
        if (!this.user) { return '?'; }
        const p = (this.user.prenom || '').charAt(0);
        const n = (this.user.nom || '').charAt(0);
        return (p + n).toUpperCase() || '?';
    }

    get isConducteur(): boolean {
        return this.role === 'conducteur';
    }

    private load(): void {
        this.loading = true;
        this.apiError = null;
        this.profilService.show().pipe(finalize(() => (this.loading = false))).subscribe({
            next: (data) => {
                this.user = data.user;
                this.role = data.role || data.user.role;
                this.profileForm.patchValue({
                    nom: this.user.nom,
                    prenom: this.user.prenom,
                    email: this.user.email,
                    telephone: this.user.telephone,
                    permis_conduire: this.user.permis_conduire || ''
                });
            },
            error: (err) => {
                this.apiError = err?.error?.message || 'Impossible de charger le profil.';
            }
        });
    }

    saveProfile(): void {
        if (this.profileForm.invalid) {
            this.profileForm.markAllAsTouched();
            return;
        }

        this.savingProfile = true;
        const payload: any = { ...this.profileForm.value };
        if (!this.isConducteur) {
            delete payload.permis_conduire;
        } else if (!payload.permis_conduire) {
            payload.permis_conduire = null;
        }

        this.profilService.update(payload).pipe(finalize(() => (this.savingProfile = false))).subscribe({
            next: (data) => {
                this.user = data.user;
                this.messageService.add({ severity: 'success', summary: 'Profil', detail: 'Informations mises à jour.' });
            },
            error: (err) => {
                const msg = err?.error?.message || 'Erreur lors de la mise à jour.';
                this.messageService.add({ severity: 'error', summary: 'Erreur', detail: msg });
            }
        });
    }

    changePassword(): void {
        if (this.passwordForm.invalid) {
            this.passwordForm.markAllAsTouched();
            return;
        }
        const v = this.passwordForm.value;
        if (v.nouveau_mot_de_passe !== v.nouveau_mot_de_passe_confirmation) {
            this.messageService.add({ severity: 'warn', summary: 'Mot de passe', detail: 'La confirmation ne correspond pas.' });
            return;
        }

        this.savingPassword = true;
        this.profilService.changerMotDePasse(v as any).pipe(finalize(() => (this.savingPassword = false))).subscribe({
            next: () => {
                this.passwordForm.reset();
                this.messageService.add({ severity: 'success', summary: 'Mot de passe', detail: 'Mot de passe modifié avec succès.' });
            },
            error: (err) => {
                const msg = err?.error?.message || 'Erreur lors du changement de mot de passe.';
                this.messageService.add({ severity: 'error', summary: 'Erreur', detail: msg });
            }
        });
    }

    confirmDelete(): void {
        this.confirmationService.confirm({
            header: 'Supprimer mon compte',
            message: 'Cette action est irréversible. Confirmez-vous la suppression définitive de votre compte ?',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Supprimer',
            rejectLabel: 'Annuler',
            acceptButtonStyleClass: 'p-button-danger',
            accept: () => this.deleteAccount()
        });
    }

    private deleteAccount(): void {
        this.deleting = true;
        this.profilService.supprimer().pipe(finalize(() => (this.deleting = false))).subscribe({
            next: () => {
                this.authService.clearSession();
                this.router.navigate(['/']);
            },
            error: (err) => {
                const msg = err?.error?.message || 'Erreur lors de la suppression.';
                this.messageService.add({ severity: 'error', summary: 'Erreur', detail: msg });
            }
        });
    }

    roleLabel(): string {
        switch (this.role) {
            case 'admin': return 'Administrateur';
            case 'conducteur': return 'Conducteur';
            case 'passager': return 'Passager';
            default: return this.role;
        }
    }
}
