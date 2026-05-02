import { Component, OnDestroy, OnInit, Renderer2 } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

interface SideLink {
    label: string;
    icon: string;
    route: string;
}

@Component({
    selector: 'app-trajecto-shell',
    templateUrl: './trajecto-shell.component.html',
    styleUrls: ['./trajecto-shell.component.scss']
})
export class TrajectoShellComponent implements OnInit, OnDestroy {

    sidebarOpen = true;
    role: string = 'passager';
    links: SideLink[] = [];

    constructor(
        private renderer: Renderer2,
        private authService: AuthService,
        private router: Router
    ) {
    }

    ngOnInit(): void {
        this.renderer.addClass(document.body, 'trajecto-fullpage');
        const session = this.authService.getSession();
        this.role = session?.role || 'passager';
        this.links = this.buildLinks(this.role);
    }

    ngOnDestroy(): void {
        this.renderer.removeClass(document.body, 'trajecto-fullpage');
    }

    toggleSidebar(): void {
        this.sidebarOpen = !this.sidebarOpen;
    }

    private buildLinks(role: string): SideLink[] {
        const common: SideLink[] = [
            { label: 'Mon profil', icon: 'pi pi-user', route: '/dashboard/profil' }
        ];

        if (role === 'admin') {
            return [
                { label: 'Tableau de bord', icon: 'pi pi-th-large', route: '/dashboard/admin' },
                { label: 'Annonces', icon: 'pi pi-megaphone', route: '/entities/annonces' },
                { label: 'Réservations', icon: 'pi pi-ticket', route: '/entities/reservations' },
                { label: 'Commentaires', icon: 'pi pi-comments', route: '/entities/commentaires' },
                { label: 'Notes', icon: 'pi pi-star', route: '/entities/notes' },
                { label: 'Passagers', icon: 'pi pi-users', route: '/entities/passagers' },
                ...common
            ];
        }

        if (role === 'conducteur') {
            return [
                { label: 'Tableau de bord', icon: 'pi pi-th-large', route: '/dashboard/conducteur' },
                { label: 'Mes annonces', icon: 'pi pi-megaphone', route: '/entities/annonces' },
                { label: 'Réservations reçues', icon: 'pi pi-ticket', route: '/entities/reservations' },
                { label: 'Notes reçues', icon: 'pi pi-star', route: '/entities/notes' },
                ...common
            ];
        }

        // passager
        return [
            { label: 'Tableau de bord', icon: 'pi pi-th-large', route: '/dashboard/passager' },
            { label: 'Trouver un trajet', icon: 'pi pi-search', route: '/' },
            { label: 'Mes réservations', icon: 'pi pi-ticket', route: '/entities/reservations' },
            { label: 'Mes commentaires', icon: 'pi pi-comments', route: '/entities/commentaires' },
            { label: 'Mes notes', icon: 'pi pi-star', route: '/entities/notes' },
            ...common
        ];
    }
}
