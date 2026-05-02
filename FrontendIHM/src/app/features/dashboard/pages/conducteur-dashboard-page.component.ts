import { Component, OnDestroy, OnInit, Renderer2 } from '@angular/core';
import { forkJoin } from 'rxjs';
import { ConfirmationService, MessageService } from 'primeng/api';
import { BreadcrumbService } from '../../../breadcrumb.service';
import { AuthService } from '../../../core/services/auth.service';
import { AnnoncesService } from '../../../core/services/api/annonces.service';
import { ReservationsService } from '../../../core/services/api/reservations.service';
import { Annonce } from '../../../core/models/annonce.model';
import { Reservation } from '../../../core/models/reservation.model';

@Component({
    selector: 'app-conducteur-dashboard-page',
    templateUrl: './conducteur-dashboard-page.component.html',
    styleUrls: ['./trajecto-dashboard.shared.scss']
})
export class ConducteurDashboardPageComponent implements OnInit, OnDestroy {

    loading = true;
    welcomeName = 'Conducteur';
    annonces: Annonce[] = [];
    reservations: Reservation[] = [];
    actionLoadingId: number | null = null;
    apiError: string | null = null;

    get reservationsEnAttente(): Reservation[] {
        return this.reservations.filter(r => r.statut === 'en_attente');
    }
    get totalAnnonces(): number { return this.annonces.length; }
    get totalReservations(): number { return this.reservations.length; }
    get totalAcceptees(): number { return this.reservations.filter(r => r.statut === 'acceptee').length; }

    constructor(
        private breadcrumbService: BreadcrumbService,
        private authService: AuthService,
        private annoncesService: AnnoncesService,
        private reservationsService: ReservationsService,
        private messageService: MessageService,
        private confirmationService: ConfirmationService,
        private renderer: Renderer2
    ) {
        this.breadcrumbService.setItems([
            { label: 'Espace conducteur' },
            { label: 'Tableau de bord', routerLink: ['/dashboard/conducteur'] }
        ]);
    }

    ngOnInit(): void {
        this.renderer.addClass(document.body, 'trajecto-fullpage');
        const session = this.authService.getSession();
        if (session?.user) {
            this.welcomeName = session.user.prenom || session.user.nom || this.welcomeName;
        }
        this.refresh();
    }

    ngOnDestroy(): void {
        this.renderer.removeClass(document.body, 'trajecto-fullpage');
    }

    refresh(): void {
        this.loading = true;
        this.apiError = null;
        const userId = this.authService.getSession()?.user?.id;

        forkJoin({
            annonces: this.annoncesService.list(),
            reservations: this.reservationsService.mesReservationsConducteur()
        }).subscribe({
            next: ({ annonces, reservations }) => {
                this.annonces = (annonces || []).filter((a: any) => !userId || a.conducteur_id === userId);
                this.reservations = (reservations.data as any) || [];
                this.loading = false;
            },
            error: (err) => {
                this.apiError = err?.error?.message || 'Impossible de charger votre tableau de bord.';
                this.loading = false;
                this.messageService.add({ severity: 'error', summary: 'Erreur', detail: this.apiError as string, life: 5000 });
            }
        });
    }

    accepter(r: Reservation): void {
        this.confirmationService.confirm({
            message: 'Confirmer l acceptation de cette reservation ?',
            header: 'Acceptation',
            icon: 'pi pi-check-circle',
            acceptLabel: 'Accepter',
            rejectLabel: 'Annuler',
            acceptButtonStyleClass: 'p-button-success',
            accept: () => {
                this.actionLoadingId = r.id;
                this.reservationsService.accepterReservation(r.id).subscribe({
                    next: () => {
                        this.actionLoadingId = null;
                        this.messageService.add({ severity: 'success', summary: 'Reservation acceptee', detail: 'Le passager a ete notifie.', life: 4000 });
                        this.refresh();
                    },
                    error: (err) => {
                        this.actionLoadingId = null;
                        const msg = err?.error?.message || 'Echec de l acceptation.';
                        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: msg, life: 5000 });
                    }
                });
            }
        });
    }

    refuser(r: Reservation): void {
        this.confirmationService.confirm({
            message: 'Confirmer le refus de cette reservation ?',
            header: 'Refus',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Refuser',
            rejectLabel: 'Annuler',
            accept: () => {
                this.actionLoadingId = r.id;
                this.reservationsService.refuserReservation(r.id).subscribe({
                    next: () => {
                        this.actionLoadingId = null;
                        this.messageService.add({ severity: 'info', summary: 'Reservation refusee', detail: 'La reservation a ete refusee.', life: 4000 });
                        this.refresh();
                    },
                    error: (err) => {
                        this.actionLoadingId = null;
                        const msg = err?.error?.message || 'Echec du refus.';
                        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: msg, life: 5000 });
                    }
                });
            }
        });
    }
}
