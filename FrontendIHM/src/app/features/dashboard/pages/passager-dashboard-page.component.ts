import { Component, OnDestroy, OnInit, Renderer2 } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { BreadcrumbService } from '../../../breadcrumb.service';
import { AuthService } from '../../../core/services/auth.service';
import { ReservationsService } from '../../../core/services/api/reservations.service';
import { Reservation } from '../../../core/models/reservation.model';

@Component({
    selector: 'app-passager-dashboard-page',
    templateUrl: './passager-dashboard-page.component.html',
    styleUrls: ['./passager-dashboard-page.component.scss']
})
export class PassagerDashboardPageComponent implements OnInit, OnDestroy {

    loading = true;
    welcomeName = 'Passager';
    fullName = 'Passager';
    initials = 'P';
    year = new Date().getFullYear();
    userMenuOpen = false;
    reservations: Reservation[] = [];
    actionLoadingId: number | null = null;
    apiError: string | null = null;

    get reservationsEnAttente(): number {
        return this.reservations.filter(r => r.statut === 'en_attente').length;
    }
    get reservationsAcceptees(): number {
        return this.reservations.filter(r => r.statut === 'acceptee').length;
    }
    get reservationsRefusees(): number {
        return this.reservations.filter(r => r.statut === 'refusee').length;
    }
    get reservationsAnnulees(): number {
        return this.reservations.filter(r => r.statut === 'annulee').length;
    }

    constructor(
        private breadcrumbService: BreadcrumbService,
        private authService: AuthService,
        private reservationsService: ReservationsService,
        private messageService: MessageService,
        private confirmationService: ConfirmationService,
        private router: Router,
        private renderer: Renderer2
    ) {
        this.breadcrumbService.setItems([
            { label: 'Espace passager' },
            { label: 'Tableau de bord', routerLink: ['/dashboard/passager'] }
        ]);
    }

    ngOnInit(): void {
        this.renderer.addClass(document.body, 'passager-fullpage');
        const session = this.authService.getSession();
        if (session?.user) {
            const prenom = session.user.prenom || '';
            const nom = session.user.nom || '';
            this.welcomeName = prenom || nom || this.welcomeName;
            this.fullName = (prenom + ' ' + nom).trim() || this.welcomeName;
            this.initials = ((prenom.charAt(0) || '') + (nom.charAt(0) || '')).toUpperCase() || 'P';
        }
        this.refresh();
    }

    ngOnDestroy(): void {
        this.renderer.removeClass(document.body, 'passager-fullpage');
    }

    onPageClick(_event: MouseEvent): void {
        if (this.userMenuOpen) {
            this.userMenuOpen = false;
        }
    }

    toggleUserMenu(event: MouseEvent): void {
        event.stopPropagation();
        this.userMenuOpen = !this.userMenuOpen;
    }

    goToProfile(): void {
        this.userMenuOpen = false;
        this.router.navigate(['/dashboard/profil']);
    }

    logout(): void {
        this.userMenuOpen = false;
        this.authService.logout().subscribe({
            next: () => this.router.navigate(['/']),
            error: () => {
                this.authService.clearSession();
                this.router.navigate(['/']);
            }
        });
    }

    refresh(): void {
        this.loading = true;
        this.apiError = null;
        this.reservationsService.mesReservationsPassager().subscribe({
            next: (response) => {
                this.reservations = (response.data as any) || [];
                this.loading = false;
            },
            error: (err) => {
                this.apiError = err?.error?.message || 'Impossible de charger vos reservations.';
                this.loading = false;
                this.messageService.add({ severity: 'error', summary: 'Erreur', detail: this.apiError as string, life: 5000 });
            }
        });
    }

    annuler(reservation: Reservation): void {
        this.confirmationService.confirm({
            message: 'Confirmer l annulation de cette reservation ?',
            header: 'Annulation',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Oui, annuler',
            rejectLabel: 'Non',
            accept: () => {
                this.actionLoadingId = reservation.id;
                this.reservationsService.annulerReservation(reservation.id).subscribe({
                    next: () => {
                        this.actionLoadingId = null;
                        this.messageService.add({ severity: 'success', summary: 'Reservation annulee', detail: 'Votre reservation a ete annulee.', life: 4000 });
                        this.refresh();
                    },
                    error: (err) => {
                        this.actionLoadingId = null;
                        const msg = err?.error?.message || 'Echec de l annulation.';
                        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: msg, life: 5000 });
                    }
                });
            }
        });
    }
}
