import { Component, OnDestroy, OnInit, Renderer2 } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

interface SideLink {
    labelKey: string;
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
            { labelKey: 'side.profile', icon: 'pi pi-user', route: '/dashboard/profil' }
        ];

        if (role === 'admin') {
            return [
                { labelKey: 'side.dashboard', icon: 'pi pi-th-large', route: '/dashboard/admin' },
                { labelKey: 'side.annonces', icon: 'pi pi-megaphone', route: '/entities/annonces' },
                { labelKey: 'side.reservations', icon: 'pi pi-ticket', route: '/entities/reservations' },
                { labelKey: 'side.commentaires', icon: 'pi pi-comments', route: '/entities/commentaires' },
                { labelKey: 'side.notes', icon: 'pi pi-star', route: '/entities/notes' },
                { labelKey: 'side.passagers', icon: 'pi pi-users', route: '/entities/passagers' },
                ...common
            ];
        }

        if (role === 'conducteur') {
            return [
                { labelKey: 'side.dashboard', icon: 'pi pi-th-large', route: '/dashboard/conducteur' },
                { labelKey: 'side.annonces.mine', icon: 'pi pi-megaphone', route: '/entities/annonces' },
                { labelKey: 'side.reservations.received', icon: 'pi pi-ticket', route: '/entities/reservations' },
                { labelKey: 'side.notes.received', icon: 'pi pi-star', route: '/entities/notes' },
                ...common
            ];
        }

        // passager
        return [
            { labelKey: 'side.dashboard', icon: 'pi pi-th-large', route: '/dashboard/passager' },
            { labelKey: 'side.findTrip', icon: 'pi pi-search', route: '/' },
            { labelKey: 'side.reservations.mine', icon: 'pi pi-ticket', route: '/entities/reservations' },
            { labelKey: 'side.commentaires.mine', icon: 'pi pi-comments', route: '/entities/commentaires' },
            { labelKey: 'side.notes.mine', icon: 'pi pi-star', route: '/entities/notes' },
            ...common
        ];
    }
}
