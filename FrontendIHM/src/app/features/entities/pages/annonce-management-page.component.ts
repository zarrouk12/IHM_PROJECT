import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { BreadcrumbService } from '../../../breadcrumb.service';
import { AnnoncesService } from '../../../core/services/api/annonces.service';
import { AdminsService } from '../../../core/services/api/admins.service';
import { ConducteursService } from '../../../core/services/api/conducteurs.service';
import { AuthService } from '../../../core/services/auth.service';
import { Annonce, AnnoncePayload } from '../../../core/models/annonce.model';
import { TUNISIA_REGION_OPTIONS } from '../../../shared/constants/tunisia-regions';

interface Laravel422Payload {
    errors?: { [key: string]: string[] };
    data?: {
        errors?: { [key: string]: string[] };
    };
    message?: string;
}

@Component({
    selector: 'app-annonce-management-page',
    templateUrl: './annonce-management-page.component.html',
    styleUrls: ['./annonce-management-page.component.scss']
})
export class AnnonceManagementPageComponent implements OnInit {

    annonces: Annonce[] = [];
    admins: any[] = [];
    conducteurs: any[] = [];
    loading = true;
    dialogVisible = false;
    saving = false;
    deleting = false;
    apiMessage: string | null = null;
    apiError: string | null = null;
    editingAnnonceId: number | null = null;
    serverValidationErrors: { [key: string]: string[] } = {};

    readonly statutOptions = [
        { label: 'Ouverte', value: 'ouverte' },
        { label: 'Fermee', value: 'fermee' },
        { label: 'Annulee', value: 'annulee' }
    ];

    readonly regionOptions = TUNISIA_REGION_OPTIONS;

    readonly form = this.formBuilder.group({
        conducteur_id: [null as number | null, [Validators.required, Validators.min(1)]],
        admin_id: [null as number | null, [Validators.required, Validators.min(1)]],
        ville_depart: ['', [Validators.required, Validators.maxLength(255)]],
        ville_destination: ['', [Validators.required, Validators.maxLength(255)]],
        date_heure: ['', [Validators.required]],
        prix_par_place: [null as number | null, [Validators.required, Validators.min(0)]],
        nb_places: [null as number | null, [Validators.required, Validators.min(1)]],
        conditions: ['', [Validators.required, Validators.maxLength(255)]],
        statut: ['ouverte', [Validators.required, Validators.maxLength(100)]]
    });

    constructor(
        private formBuilder: FormBuilder,
        private breadcrumbService: BreadcrumbService,
        private annoncesService: AnnoncesService,
        private adminsService: AdminsService,
        private conducteursService: ConducteursService,
        private authService: AuthService
    ) {
        this.breadcrumbService.setItems([
            { label: 'Dashboard', routerLink: ['/dashboard'] },
            { label: 'Annonces', routerLink: ['/entities/annonces'] }
        ]);
    }

    ngOnInit(): void {
        this.loadAll();
    }

    openCreateDialog(): void {
        this.apiError = null;
        this.apiMessage = null;
        this.serverValidationErrors = {};
        this.editingAnnonceId = null;
        this.form.reset({
            conducteur_id: null,
            admin_id: null,
            ville_depart: '',
            ville_destination: '',
            date_heure: '',
            prix_par_place: null,
            nb_places: null,
            conditions: '',
            statut: 'ouverte'
        });
        this.dialogVisible = true;
    }

    openEditDialog(annonce: Annonce): void {
        this.apiError = null;
        this.apiMessage = null;
        this.serverValidationErrors = {};
        this.editingAnnonceId = annonce.id;
        this.form.reset({
            conducteur_id: annonce.conducteur_id,
            admin_id: annonce.admin_id,
            ville_depart: annonce.ville_depart,
            ville_destination: annonce.ville_destination,
            date_heure: this.toDatetimeLocalValue(annonce.date_heure),
            prix_par_place: annonce.prix_par_place,
            nb_places: annonce.nb_places,
            conditions: annonce.conditions,
            statut: annonce.statut
        });
        this.dialogVisible = true;
    }

    closeDialog(): void {
        this.dialogVisible = false;
    }

    saveAnnonce(): void {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        this.saving = true;
        this.apiError = null;
        this.apiMessage = null;
        this.serverValidationErrors = {};

        const payload = this.buildPayload();

        const request$ = this.editingAnnonceId
            ? this.annoncesService.update(this.editingAnnonceId, payload)
            : this.annoncesService.create(payload);

        request$
            .pipe(finalize(() => this.saving = false))
            .subscribe({
                next: () => {
                    this.apiMessage = this.editingAnnonceId
                        ? 'Annonce mise a jour avec succes.'
                        : 'Annonce creee avec succes.';
                    this.dialogVisible = false;
                    this.loadAnnonces();
                },
                error: (error) => {
                    if (error.status === 422) {
                        const validationPayload = error.error as Laravel422Payload;
                        this.serverValidationErrors = this.readServerErrors(validationPayload);
                        this.apiError = validationPayload.message || 'Veuillez verifier les champs du formulaire.';
                        return;
                    }

                    this.apiError = error?.error?.message || 'Erreur lors de la sauvegarde de l annonce.';
                }
            });
    }

    deleteAnnonce(annonce: Annonce): void {
        const confirmed = window.confirm(`Supprimer l annonce #${annonce.id} ?`);
        if (!confirmed) {
            return;
        }

        this.deleting = true;
        this.apiError = null;
        this.apiMessage = null;

        this.annoncesService
            .delete(annonce.id)
            .pipe(finalize(() => this.deleting = false))
            .subscribe({
                next: () => {
                    this.apiMessage = 'Annonce supprimee avec succes.';
                    this.loadAnnonces();
                },
                error: (error) => {
                    this.apiError = error?.error?.message || 'Erreur lors de la suppression de l annonce.';
                }
            });
    }

    fieldError(name: string): string | null {
        if (this.serverValidationErrors[name]?.length) {
            return this.serverValidationErrors[name][0];
        }

        const field = this.form.get(name);
        if (!field || !field.touched) {
            return null;
        }

        if (field.hasError('required')) {
            return 'Ce champ est obligatoire.';
        }

        if (field.hasError('maxlength')) {
            return 'La longueur maximale autorisee est depassee.';
        }

        if (field.hasError('min')) {
            return 'La valeur saisie est trop faible.';
        }

        return null;
    }

    private loadAll(): void {
        this.loading = true;
        this.apiError = null;

        this.adminsService.list().subscribe({
            next: (admins) => {
                this.admins = admins || [];
            },
            error: () => {
                this.apiError = 'Impossible de charger la liste des admins.';
            }
        });

        this.conducteursService.list().subscribe({
            next: (conducteurs) => {
                this.conducteurs = conducteurs || [];
            },
            error: () => {
                this.apiError = 'Impossible de charger la liste des conducteurs.';
            }
        });

        this.loadAnnonces();
    }

    private loadAnnonces(): void {
        this.loading = true;
        this.annoncesService
            .list()
            .pipe(finalize(() => this.loading = false))
            .subscribe({
                next: (annonces) => {
                    const list = annonces || [];
                    const session = this.authService.getSession();
                    if (session?.role === 'conducteur' && session.user?.id) {
                        const myId = session.user.id;
                        this.annonces = list.filter((a) => a.conducteur_id === myId);
                    } else {
                        this.annonces = list;
                    }
                },
                error: (error) => {
                    this.apiError = error?.error?.message || 'Impossible de charger les annonces.';
                }
            });
    }

    private buildPayload(): AnnoncePayload {
        const raw = this.form.getRawValue();

        return {
            ville_depart: (raw.ville_depart || '').trim(),
            ville_destination: (raw.ville_destination || '').trim(),
            date_heure: raw.date_heure || '',
            prix_par_place: Number(raw.prix_par_place),
            nb_places: Number(raw.nb_places),
            conditions: (raw.conditions || '').trim(),
            statut: (raw.statut || '').trim()
        };
    }

    private toDatetimeLocalValue(value: string): string {
        if (!value) {
            return '';
        }

        const date = new Date(value);
        if (Number.isNaN(date.getTime())) {
            return '';
        }

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');

        return `${year}-${month}-${day}T${hours}:${minutes}`;
    }

    private readServerErrors(payload: Laravel422Payload): { [key: string]: string[] } {
        if (payload?.errors) {
            return payload.errors;
        }

        if (payload?.data?.errors) {
            return payload.data.errors;
        }

        return {};
    }
}
