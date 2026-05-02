import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppMainComponent } from './app.main.component';
import { AuthService } from './core/services/auth.service';
import { UserRole } from './core/models/auth.model';

@Component({
    selector: 'app-menu',
    templateUrl: './app.menu.component.html'
})
export class AppMenuComponent implements OnInit {

    model: any[];
    currentRole: UserRole | null = null;

    constructor(
        public appMain: AppMainComponent,
        private authService: AuthService,
        private router: Router
    ) {}

    ngOnInit() {
        this.currentRole = this.authService.getSession()?.role || null;

        const exploitationItems = [
            this.menuItemIfRole(['admin', 'conducteur'], {label: 'Annonces', icon: 'pi pi-fw pi-car', routerLink: ['/entities/annonces']}),
            this.menuItemIfRole(['admin', 'conducteur', 'passager'], {label: 'Réservations', icon: 'pi pi-fw pi-ticket', routerLink: ['/entities/reservations']}),
            this.menuItemIfRole(['admin', 'passager'], {label: 'Commentaires', icon: 'pi pi-fw pi-comments', routerLink: ['/entities/commentaires']}),
            this.menuItemIfRole(['admin', 'conducteur', 'passager'], {label: 'Notes', icon: 'pi pi-fw pi-star', routerLink: ['/entities/notes']})
        ].filter((item) => !!item);

        const administrationItems = [
            this.menuItemIfRole(['admin'], {label: 'Administrateurs', icon: 'pi pi-fw pi-user-plus', routerLink: ['/entities/admins']}),
            this.menuItemIfRole(['admin'], {label: 'Conducteurs', icon: 'pi pi-fw pi-id-card', routerLink: ['/entities/conducteurs']}),
            this.menuItemIfRole(['admin'], {label: 'Passagers', icon: 'pi pi-fw pi-users', routerLink: ['/entities/passagers']})
        ].filter((item) => !!item);

        this.model = [
            {label: 'Accueil', icon: 'pi pi-fw pi-compass', routerLink: ['/home']},
            {label: 'Tableau de bord', icon: 'pi pi-fw pi-home', routerLink: ['/dashboard']},
            exploitationItems.length ? {
                label: 'Covoiturage', icon: 'pi pi-fw pi-briefcase', routerLink: ['/entities'], items: exploitationItems
            } : null,
            administrationItems.length ? {
                label: 'Administration', icon: 'pi pi-fw pi-shield', routerLink: ['/entities/admins'], items: administrationItems
            } : null
        ].filter((item) => !!item);
    }

    private menuItemIfRole(roles: UserRole[], item: any): any | null {
        if (!this.currentRole) {
            return null;
        }

        return roles.includes(this.currentRole) ? item : null;
    }

    logout() {
        this.authService.logout().subscribe(() => {
            this.router.navigate(['/auth/login']);
        });
    }

    onMenuClick() {
        this.appMain.menuClick = true;
    }
}
