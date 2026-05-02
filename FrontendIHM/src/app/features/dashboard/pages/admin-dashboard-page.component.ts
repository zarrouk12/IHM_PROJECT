import { Component, OnDestroy, OnInit, Renderer2 } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ConfirmationService, MessageService } from 'primeng/api';
import { BreadcrumbService } from '../../../breadcrumb.service';
import { AuthService } from '../../../core/services/auth.service';
import { environment } from '../../../../environments/environment';
import { ApiResponse } from '../../../core/models/api-response.model';

interface UserRow {
    id: number;
    nom?: string;
    prenom?: string;
    email: string;
    role: 'admin' | 'passager' | 'conducteur';
    statut: string;
}

interface Statistiques {
    utilisateurs: { total: number; actifs: number; en_attente: number; bannis: number; admins: number; conducteurs: number; passagers: number };
    annonces: { total: number; par_statut: Record<string, number> };
    reservations: { total: number; par_statut: Record<string, number> };
    commentaires: number;
    notes: number;
}

@Component({
    selector: 'app-admin-dashboard-page',
    templateUrl: './admin-dashboard-page.component.html',
    styleUrls: ['./trajecto-dashboard.shared.scss']
})
export class AdminDashboardPageComponent implements OnInit, OnDestroy {

    loading = true;
    apiError: string | null = null;
    welcomeName = 'Administrateur';
    stats: Statistiques | null = null;
    users: UserRow[] = [];
    actionLoadingId: number | null = null;

    constructor(
        private breadcrumbService: BreadcrumbService,
        private authService: AuthService,
        private http: HttpClient,
        private messageService: MessageService,
        private confirmationService: ConfirmationService,
        private renderer: Renderer2
    ) {
        this.breadcrumbService.setItems([
            { label: 'Espace admin' },
            { label: 'Tableau de bord', routerLink: ['/dashboard/admin'] }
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

        this.http.get<ApiResponse<Statistiques>>(`${environment.apiUrl}/admin/statistiques`).subscribe({
            next: (response) => { this.stats = response.data as any; this.checkLoaded(); },
            error: (err) => {
                const msg = err?.error?.message || 'Erreur lors du chargement des statistiques.';
                this.apiError = msg;
                this.messageService.add({ severity: 'error', summary: 'Erreur', detail: msg, life: 5000 });
                this.checkLoaded();
            }
        });

        this.http.get<ApiResponse<UserRow[]>>(`${environment.apiUrl}/admin/utilisateurs`).subscribe({
            next: (response) => { this.users = (response.data as any) || []; this.checkLoaded(); },
            error: (err) => {
                const msg = err?.error?.message || 'Erreur lors du chargement des utilisateurs.';
                this.apiError = msg;
                this.messageService.add({ severity: 'error', summary: 'Erreur', detail: msg, life: 5000 });
                this.checkLoaded();
            }
        });
    }

    private checkLoaded(): void {
        if (this.stats !== null && this.users) {
            this.loading = false;
        }
    }

    activer(u: UserRow): void {
        this.confirmationService.confirm({
            message: 'Activer le compte de ' + u.email + ' ?',
            header: 'Activation',
            icon: 'pi pi-check-circle',
            acceptLabel: 'Activer',
            rejectLabel: 'Annuler',
            acceptButtonStyleClass: 'p-button-success',
            accept: () => {
                this.actionLoadingId = u.id;
                this.http.patch<ApiResponse<UserRow>>(`${environment.apiUrl}/admin/utilisateurs/${u.id}/activer`, {})
                    .subscribe({
                        next: () => {
                            this.actionLoadingId = null;
                            this.messageService.add({ severity: 'success', summary: 'Compte active', detail: u.email + ' peut maintenant se connecter.', life: 4000 });
                            this.refresh();
                        },
                        error: (err) => {
                            this.actionLoadingId = null;
                            const msg = err?.error?.message || 'Echec de l activation.';
                            this.messageService.add({ severity: 'error', summary: 'Erreur', detail: msg, life: 5000 });
                        }
                    });
            }
        });
    }

    bannir(u: UserRow): void {
        this.confirmationService.confirm({
            message: 'Bannir definitivement ' + u.email + ' ? Ses sessions seront fermees.',
            header: 'Bannissement',
            icon: 'pi pi-ban',
            acceptLabel: 'Bannir',
            rejectLabel: 'Annuler',
            acceptButtonStyleClass: 'p-button-danger',
            accept: () => {
                this.actionLoadingId = u.id;
                this.http.patch<ApiResponse<UserRow>>(`${environment.apiUrl}/admin/utilisateurs/${u.id}/bannir`, {})
                    .subscribe({
                        next: () => {
                            this.actionLoadingId = null;
                            this.messageService.add({ severity: 'warn', summary: 'Compte banni', detail: u.email + ' a ete suspendu.', life: 4000 });
                            this.refresh();
                        },
                        error: (err) => {
                            this.actionLoadingId = null;
                            const msg = err?.error?.message || 'Echec du bannissement.';
                            this.messageService.add({ severity: 'error', summary: 'Erreur', detail: msg, life: 5000 });
                        }
                    });
            }
        });
    }
}
