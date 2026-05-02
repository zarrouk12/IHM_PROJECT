import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { BreadcrumbService } from '../../../breadcrumb.service';
import { ReservationsService } from '../../../core/services/api/reservations.service';
import { AnnoncesService } from '../../../core/services/api/annonces.service';
import { Reservation, ReservationPayload } from '../../../core/models/reservation.model';
import { AuthService } from '../../../core/services/auth.service';

interface Laravel422Payload {
    errors?: { [key: string]: string[] };
    data?: {
        errors?: { [key: string]: string[] };
    };
    message?: string;
}

@Component({
    selector: 'app-reservation-management-page',
    templateUrl: './reservation-management-page.component.html',
    styleUrls: ['./reservation-management-page.component.scss']
})
export class ReservationManagementPageComponent implements OnInit {

    reservations: Reservation[] = [];
    annonces: any[] = [];
    loading = true;
    dialogVisible = false;
    saving = false;
    deleting = false;
    apiMessage: string | null = null;
    apiError: string | null = null;
    editingReservationId: number | null = null;
    serverValidationErrors: { [key: string]: string[] } = {};

    readonly statutOptions = [
        { label: 'En attente', value: 'en_attente' },
        { label: 'Confirmée', value: 'confirmee' },
        { label: 'Annulée', value: 'annulee' },
        { label: 'Refusée', value: 'refusee' }
    ];

    readonly form = this.formBuilder.group({
        annonce_id: [null as number | null, [Validators.required, Validators.min(1)]],
        nb_places: [1 as number | null, [Validators.required, Validators.min(1)]]
    });

    constructor(
        private formBuilder: FormBuilder,
        private breadcrumbService: BreadcrumbService,
        private reservationsService: ReservationsService,
        private annoncesService: AnnoncesService,
        private authService: AuthService
    ) {
        this.breadcrumbService.setItems([
            { label: 'Dashboard', routerLink: ['/dashboard'] },
            { label: 'Reservations', routerLink: ['/entities/reservations'] }
        ]);
    }

    ngOnInit(): void {
        this.loadAll();
    }

    openCreateDialog(): void {
        this.apiError = null;
        this.apiMessage = null;
        this.serverValidationErrors = {};
        this.editingReservationId = null;
        this.form.reset({
            annonce_id: null,
            nb_places: 1
        });
        this.dialogVisible = true;
    }

    openEditDialog(reservation: Reservation): void {
        this.apiError = null;
        this.apiMessage = null;
        this.serverValidationErrors = {};
        this.editingReservationId = reservation.id;
        this.form.reset({
            annonce_id: reservation.annonce_id,
            nb_places: reservation.nb_places_reservees
        });
        this.dialogVisible = true;
    }

    closeDialog(): void {
        this.dialogVisible = false;
    }

    saveReservation(): void {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        this.saving = true;
        this.apiError = null;
        this.apiMessage = null;
        this.serverValidationErrors = {};

        const payload = this.buildPayload();

        const request$ = this.editingReservationId
            ? this.reservationsService.update(this.editingReservationId, payload)
            : this.reservationsService.create(payload);

        request$
            .pipe(finalize(() => this.saving = false))
            .subscribe({
                next: () => {
                    this.apiMessage = this.editingReservationId
                        ? 'Reservation mise a jour avec succes.'
                        : 'Reservation creee avec succes.';
                    this.dialogVisible = false;
                    this.loadReservations();
                },
                error: (error) => {
                    if (error.status === 422) {
                        const validationPayload = error.error as Laravel422Payload;
                        this.serverValidationErrors = this.readServerErrors(validationPayload);
                        this.apiError = validationPayload.message || 'Veuillez verifier les champs du formulaire.';
                        return;
                    }

                    this.apiError = error?.error?.message || 'Erreur lors de la sauvegarde de la reservation.';
                }
            });
    }

    deleteReservation(reservation: Reservation): void {
        const confirmed = window.confirm(`Supprimer la reservation #${reservation.id} ?`);
        if (!confirmed) {
            return;
        }

        this.deleting = true;
        this.apiError = null;
        this.apiMessage = null;

        this.reservationsService
            .delete(reservation.id)
            .pipe(finalize(() => this.deleting = false))
            .subscribe({
                next: () => {
                    this.apiMessage = 'Reservation supprimee avec succes.';
                    this.loadReservations();
                },
                error: (error) => {
                    this.apiError = error?.error?.message || 'Erreur lors de la suppression de la reservation.';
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

    annonceLabel(annonce: any): string {
        if (!annonce) {
            return '';
        }
        const depart = annonce?.ville_depart || 'N/A';
        const destination = annonce?.ville_destination || 'N/A';
        const date = annonce?.date_heure ? new Date(annonce.date_heure).toLocaleString('fr-FR') : '';
        const prix = annonce?.prix_par_place != null ? `${annonce.prix_par_place} DT` : '';
        const parts = [`${depart} → ${destination}`];
        if (date) { parts.push(date); }
        if (prix) { parts.push(prix); }
        return parts.join(' | ');
    }

    conducteurLabel(conducteur: any): string {
        if (!conducteur) {
            return '—';
        }
        const nom = conducteur?.nom || conducteur?.name || 'Conducteur';
        const prenom = conducteur?.prenom || '';
        return `${nom} ${prenom}`.trim();
    }

    selectedAnnonce(): any {
        const id = this.form.get('annonce_id')?.value;
        if (!id) {
            return null;
        }
        return this.annonces.find(a => Number(a?.id) === Number(id)) || null;
    }

    maxPlaces(): number {
        const annonce = this.selectedAnnonce();
        const n = Number(annonce?.nb_places);
        return Number.isFinite(n) && n > 0 ? n : 99;
    }

    get isAdmin(): boolean {
        return this.authService.getSession()?.role === 'admin';
    }

    get isConducteur(): boolean {
        return this.authService.getSession()?.role === 'conducteur';
    }

    get isPassager(): boolean {
        return this.authService.getSession()?.role === 'passager';
    }

    canAcceptOrRefuse(reservation: Reservation): boolean {
        if (!this.isConducteur && !this.isAdmin) {
            return false;
        }
        return reservation?.statut === 'en_attente';
    }

    accepter(reservation: Reservation): void {
        this.apiError = null;
        this.apiMessage = null;
        this.reservationsService.accepterReservation(reservation.id).subscribe({
            next: () => {
                this.apiMessage = 'Réservation acceptée.';
                this.loadReservations();
            },
            error: (error) => {
                this.apiError = error?.error?.message || 'Erreur lors de l\'acceptation.';
            }
        });
    }

    refuser(reservation: Reservation): void {
        this.apiError = null;
        this.apiMessage = null;
        this.reservationsService.refuserReservation(reservation.id).subscribe({
            next: () => {
                this.apiMessage = 'Réservation refusée.';
                this.loadReservations();
            },
            error: (error) => {
                this.apiError = error?.error?.message || 'Erreur lors du refus.';
            }
        });
    }

    statutLabel(statut: string): string {
        const found = this.statutOptions.find(o => o.value === statut);
        return found ? found.label : statut;
    }

    private loadAll(): void {
        this.loading = true;
        this.apiError = null;

        this.annoncesService.list().subscribe({
            next: (annonces) => {
                this.annonces = annonces || [];
            },
            error: () => {
                this.apiError = 'Impossible de charger la liste des annonces.';
            }
        });

        this.loadReservations();
    }

    private loadReservations(): void {
        this.loading = true;
        this.reservationsService
            .list()
            .pipe(finalize(() => this.loading = false))
            .subscribe({
                next: (reservations) => {
                    const list = reservations || [];
                    const session = this.authService.getSession();
                    if (session?.role === 'conducteur' && session.user?.id) {
                        const myId = Number(session.user.id);
                        this.reservations = list.filter((r: any) => {
                            const cidFromAnnonce = Number(r?.annonce?.conducteur_id);
                            if (Number.isFinite(cidFromAnnonce)) {
                                return cidFromAnnonce === myId;
                            }
                            const matched = this.annonces.find((a: any) => Number(a?.id) === Number(r?.annonce_id));
                            return Number(matched?.conducteur_id) === myId;
                        });
                    } else {
                        this.reservations = list;
                    }
                },
                error: (error) => {
                    this.apiError = error?.error?.message || 'Impossible de charger les reservations.';
                }
            });
    }

    private buildPayload(): ReservationPayload {
        const raw = this.form.getRawValue();
        const today = new Date();
        const pad = (n: number) => String(n).padStart(2, '0');
        const dateNow = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())} ${pad(today.getHours())}:${pad(today.getMinutes())}:${pad(today.getSeconds())}`;

        return {
            annonce_id: Number(raw.annonce_id),
            date_reservation: dateNow,
            nb_places_reservees: Number(raw.nb_places),
            statut: 'en_attente'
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
