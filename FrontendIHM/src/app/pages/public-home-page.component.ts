import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { Annonce } from '../core/models/annonce.model';
import { AuthSession } from '../core/models/auth.model';
import { AnnoncesService } from '../core/services/api/annonces.service';
import { ReservationsService } from '../core/services/api/reservations.service';
import { AuthService } from '../core/services/auth.service';
import { TUNISIA_REGION_OPTIONS } from '../shared/constants/tunisia-regions';

@Component({
    selector: 'app-public-home-page',
    templateUrl: './public-home-page.component.html',
    styleUrls: ['./public-home-page.component.scss']
})
export class PublicHomePageComponent implements OnInit {

    readonly regionOptions = TUNISIA_REGION_OPTIONS;

    annonces: Annonce[] = [];
    loading = true;
    reserving = false;
    selectedAnnonce: Annonce | null = null;
    session: AuthSession | null = null;
    apiError: string | null = null;
    apiMessage: string | null = null;
    reservationError: string | null = null;
    reservationDialogVisible = false;
    detailsDialogVisible = false;
    detailsAnnonce: Annonce | null = null;
    private pendingReservationId: number | null = null;

    readonly filtersForm = this.formBuilder.group({
        ville_depart: [''],
        ville_destination: [''],
        date: ['']
    });

    readonly reservationForm = this.formBuilder.group({
        nb_places: [1, [Validators.required, Validators.min(1)]]
    });

    get insideShell(): boolean {
        const url = this.router.url.split('?')[0].split('#')[0];
        return url !== '/' && url !== '';
    }

    constructor(
        private formBuilder: FormBuilder,
        private annoncesService: AnnoncesService,
        private reservationsService: ReservationsService,
        private authService: AuthService,
        private router: Router,
        private route: ActivatedRoute
    ) {
    }

    ngOnInit(): void {
        this.session = this.authService.getSession();

        this.authService.session$.subscribe((session) => {
            this.session = session;
            this.tryOpenPendingReservation();
        });

        this.route.queryParamMap.subscribe((params) => {
            const reserve = Number(params.get('reserve') || 0);
            this.pendingReservationId = reserve > 0 ? reserve : null;
            this.tryOpenPendingReservation();
        });

        this.search();
    }

    search(): void {
        this.loading = true;
        this.apiError = null;

        this.annoncesService
            .list(this.buildFilters())
            .pipe(finalize(() => this.loading = false))
            .subscribe({
                next: (annonces) => {
                    this.annonces = annonces || [];
                    this.tryOpenPendingReservation();
                },
                error: (error) => {
                    this.apiError = error?.error?.message || 'Impossible de charger les annonces disponibles.';
                }
            });
    }

    resetFilters(): void {
        this.filtersForm.reset({
            ville_depart: '',
            ville_destination: '',
            date: ''
        });
        this.search();
    }

    scrollTo(event: Event, id: string): void {
        event.preventDefault();
        const el = document.getElementById(id);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    reserve(annonce: Annonce): void {
        this.apiMessage = null;
        this.reservationError = null;

        if (!this.session) {
            this.redirectToRegister(annonce.id);
            return;
        }

        if (this.session.role !== 'passager') {
            this.reservationError = 'La reservation depuis la page publique est reservee aux comptes passager.';
            return;
        }

        this.openReservationDialog(annonce);
    }

    goToRegister(): void {
        this.router.navigate(['/auth/register']);
    }

    goToLogin(): void {
        this.router.navigate(['/auth/login']);
    }

    logout(): void {
        this.authService.logout().subscribe({
            next: () => {
                this.session = null;
                this.router.navigate(['/']);
            },
            error: () => {
                this.session = null;
                this.router.navigate(['/']);
            }
        });
    }

    confirmReservation(): void {
        if (!this.selectedAnnonce) {
            return;
        }

        if (this.reservationForm.invalid) {
            this.reservationForm.markAllAsTouched();
            return;
        }

        this.reserving = true;
        this.reservationError = null;

        this.reservationsService
            .reserveAnnonce(this.selectedAnnonce.id, {
                nb_places_reservees: Number(this.reservationForm.getRawValue().nb_places || 0)
            })
            .pipe(finalize(() => this.reserving = false))
            .subscribe({
                next: () => {
                    this.apiMessage = 'Reservation confirmee avec succes.';
                    this.reservationDialogVisible = false;
                    this.selectedAnnonce = null;
                },
                error: (error) => {
                    this.reservationError = error?.error?.message || 'Impossible de confirmer la reservation.';
                }
            });
    }

    fieldError(name: string): string | null {
        const field = this.reservationForm.get(name);
        if (!field || !field.touched) {
            return null;
        }

        if (field.hasError('required')) {
            return 'Ce champ est obligatoire.';
        }

        if (field.hasError('min')) {
            return 'La valeur saisie est trop faible.';
        }

        return null;
    }

    closeReservationDialog(): void {
        this.reservationDialogVisible = false;
        this.selectedAnnonce = null;
    }

    openDetails(annonce: Annonce): void {
        this.detailsAnnonce = annonce;
        this.detailsDialogVisible = true;
    }

    closeDetailsDialog(): void {
        this.detailsDialogVisible = false;
        this.detailsAnnonce = null;
    }

    reserveFromDetails(): void {
        if (!this.detailsAnnonce) {
            return;
        }
        const annonce = this.detailsAnnonce;
        this.closeDetailsDialog();
        this.reserve(annonce);
    }

    trackByAnnonceId(_: number, annonce: Annonce): number {
        return annonce.id;
    }

    private buildFilters(): Record<string, string> {
        const raw = this.filtersForm.getRawValue();

        return {
            ville_depart: (raw.ville_depart || '').trim(),
            ville_destination: (raw.ville_destination || '').trim(),
            date: raw.date || '',
            statut: 'ouverte'
        };
    }

    private openReservationDialog(annonce: Annonce): void {
        this.selectedAnnonce = annonce;
        this.reservationForm.reset({ nb_places: 1 });
        this.reservationDialogVisible = true;
        this.consumePendingReservation();
    }

    private tryOpenPendingReservation(): void {
        if (!this.pendingReservationId || !this.session || this.session.role !== 'passager' || !this.annonces.length) {
            return;
        }

        const annonce = this.annonces.find((item) => item.id === this.pendingReservationId);
        if (!annonce) {
            return;
        }

        this.openReservationDialog(annonce);
    }

    private consumePendingReservation(): void {
        if (!this.pendingReservationId) {
            return;
        }

        this.pendingReservationId = null;
        this.router.navigate([], {
            relativeTo: this.route,
            queryParams: { reserve: null },
            queryParamsHandling: 'merge',
            replaceUrl: true
        });
    }

    private redirectToRegister(annonceId: number): void {
        this.router.navigate(['/auth/register'], {
            queryParams: {
                redirect: `/?reserve=${annonceId}`
            }
        });
    }
}