import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppMainComponent } from './app.main.component';
import { AuthService } from './core/services/auth.service';
import { AuthSession } from './core/models/auth.model';

@Component({
    selector: 'app-topbar',
    template: `
        <div class="layout-topbar trajecto-topbar">
            <div class="layout-topbar-wrapper">
                <div class="layout-topbar-left">
                    <div class="layout-topbar-logo-wrapper">
                        <a routerLink="/" class="layout-topbar-logo trajecto-logo">
                            <span class="trajecto-logo-icon" aria-hidden="true">
                                <i class="pi pi-send"></i>
                            </span>
                            <span class="app-name">Trajecto</span>
                        </a>
                    </div>

                    <a href="#" class="sidebar-menu-button" (click)="appMain.onMenuButtonClick($event)" aria-label="Ouvrir le menu">
                        <i class="pi pi-bars"></i>
                    </a>

                    <a href="#" class="topbar-menu-mobile-button" (click)="appMain.onTopbarMobileMenuButtonClick($event)" aria-label="Ouvrir le profil">
                        <i class="pi pi-ellipsis-v"></i>
                    </a>
                </div>

                <div class="layout-topbar-right fadeInDown">
                    <ul class="layout-topbar-actions">
                        <li #profile class="topbar-item profile-item trajecto-profile"
                            [ngClass]="{'active-topmenuitem': appMain.activeTopbarItem === profile}">
                            <a href="#" (click)="appMain.onTopbarItemClick($event, profile)">
                                <span class="profile-image-wrapper trajecto-avatar">
                                    {{ initials }}
                                </span>
                                <span class="profile-info-wrapper trajecto-profile-info">
                                    <h3>{{ fullName }}</h3>
                                    <span>{{ roleLabel }}</span>
                                </span>
                                <i class="pi pi-angle-down trajecto-chevron"></i>
                            </a>
                            <ul class="profile-item-submenu fadeInDown trajecto-profile-menu">
                                <li class="trajecto-menu-item" (click)="goToProfile($event)">
                                    <i class="pi pi-user"></i>
                                    <span>Mon profil</span>
                                </li>
                                <li class="trajecto-menu-item" (click)="goToSettings($event)">
                                    <i class="pi pi-cog"></i>
                                    <span>Paramètres</span>
                                </li>
                                <li class="trajecto-menu-divider"></li>
                                <li class="trajecto-menu-item trajecto-menu-logout" (click)="logout($event)">
                                    <i class="pi pi-sign-out"></i>
                                    <span>Se déconnecter</span>
                                </li>
                            </ul>
                        </li>
                    </ul>

                    <ul class="profile-mobile-wrapper">
                        <li #mobileProfile class="topbar-item profile-item trajecto-profile"
                            [ngClass]="{'active-topmenuitem': appMain.activeTopbarItem === mobileProfile}">
                            <a href="#" (click)="appMain.onTopbarItemClick($event, mobileProfile)">
                                <span class="profile-image-wrapper trajecto-avatar">{{ initials }}</span>
                                <span class="profile-info-wrapper trajecto-profile-info">
                                    <h3>{{ fullName }}</h3>
                                    <span>{{ roleLabel }}</span>
                                </span>
                            </a>
                            <ul class="fadeInDown trajecto-profile-menu">
                                <li class="trajecto-menu-item" (click)="goToProfile($event)">
                                    <i class="pi pi-user"></i><span>Mon profil</span>
                                </li>
                                <li class="trajecto-menu-item" (click)="goToSettings($event)">
                                    <i class="pi pi-cog"></i><span>Paramètres</span>
                                </li>
                                <li class="trajecto-menu-divider"></li>
                                <li class="trajecto-menu-item trajecto-menu-logout" (click)="logout($event)">
                                    <i class="pi pi-sign-out"></i><span>Se déconnecter</span>
                                </li>
                            </ul>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    `,
    styles: [`
        :host ::ng-deep .trajecto-topbar {
            background: #FFFFFF;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
        }
        :host ::ng-deep .trajecto-logo {
            display: flex;
            align-items: center;
            gap: 0.6rem;
            text-decoration: none;
        }
        :host ::ng-deep .trajecto-logo .app-name {
            color: #2C3E8C;
            font-weight: 700;
            font-size: 1.25rem;
            letter-spacing: 0.01em;
        }
        :host ::ng-deep .trajecto-logo-icon {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 36px;
            height: 36px;
            border-radius: 10px;
            background: linear-gradient(135deg, #2C3E8C, #1a2a6c);
            color: #FFFFFF;
        }
        :host ::ng-deep .trajecto-logo-icon i { font-size: 1.05rem; }
        :host ::ng-deep .trajecto-avatar {
            width: 38px;
            height: 38px;
            border-radius: 50%;
            background: linear-gradient(135deg, #2C3E8C, #27AE60);
            color: #FFFFFF;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            font-weight: 600;
            font-size: 0.9rem;
            letter-spacing: 0.02em;
        }
        :host ::ng-deep .trajecto-profile-info h3 {
            font-size: 0.92rem;
            font-weight: 600;
            color: #1A1A2E;
            margin: 0;
        }
        :host ::ng-deep .trajecto-profile-info span {
            font-size: 0.78rem;
            color: #6C757D;
        }
        :host ::ng-deep .trajecto-chevron {
            margin-left: 0.5rem;
            color: #6C757D;
            font-size: 0.8rem;
        }
        :host ::ng-deep .trajecto-profile-menu {
            min-width: 230px;
            padding: 0.5rem 0;
            border-radius: 10px;
            box-shadow: 0 12px 32px rgba(18, 32, 70, 0.18);
            background: #FFFFFF;
        }
        :host ::ng-deep .trajecto-menu-item {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            padding: 0.7rem 1rem;
            cursor: pointer;
            color: #1A1A2E;
            font-size: 0.9rem;
            transition: background 0.2s ease, color 0.2s ease;
        }
        :host ::ng-deep .trajecto-menu-item i { font-size: 1rem; color: #6C757D; }
        :host ::ng-deep .trajecto-menu-item:hover {
            background: #EEF0FB;
            color: #2C3E8C;
        }
        :host ::ng-deep .trajecto-menu-item:hover i { color: #2C3E8C; }
        :host ::ng-deep .trajecto-menu-divider {
            height: 1px;
            background: #DDE2E8;
            margin: 0.35rem 0.75rem;
        }
        :host ::ng-deep .trajecto-menu-logout,
        :host ::ng-deep .trajecto-menu-logout i { color: #E74C3C; }
        :host ::ng-deep .trajecto-menu-logout:hover {
            background: rgba(231, 76, 60, 0.08);
            color: #E74C3C;
        }
        :host ::ng-deep .trajecto-menu-logout:hover i { color: #E74C3C; }
    `]
})
export class AppTopBarComponent implements OnInit {

    fullName = 'Utilisateur Trajecto';
    initials = 'UT';
    roleLabel = '';

    constructor(
        public appMain: AppMainComponent,
        private authService: AuthService,
        private router: Router
    ) {}

    ngOnInit(): void {
        this.refreshFromSession(this.authService.getSession());
        this.authService.session$.subscribe((session) => this.refreshFromSession(session));
    }

    private refreshFromSession(session: AuthSession | null): void {
        if (!session?.user) {
            this.fullName = 'Utilisateur Trajecto';
            this.initials = 'UT';
            this.roleLabel = '';
            return;
        }

        const user: any = session.user;
        const prenom = (user.prenom || '').trim();
        const nom = (user.nom || '').trim();
        const display = `${prenom} ${nom}`.trim();
        this.fullName = display || user.email || 'Utilisateur Trajecto';
        this.initials = ((prenom.charAt(0) || '') + (nom.charAt(0) || '')).toUpperCase()
            || (user.email ? user.email.charAt(0).toUpperCase() : 'U');
        this.roleLabel = this.formatRole(session.role);
    }

    private formatRole(role: string | null | undefined): string {
        switch (role) {
            case 'admin': return 'Administrateur';
            case 'conducteur': return 'Conducteur';
            case 'passager': return 'Passager';
            default: return '';
        }
    }

    goToProfile(event: Event): void {
        event.preventDefault();
        this.router.navigate(['/dashboard']);
    }

    goToSettings(event: Event): void {
        event.preventDefault();
        this.router.navigate(['/dashboard']);
    }

    logout(event: Event): void {
        event.preventDefault();
        this.authService.logout().subscribe(() => {
            this.router.navigate(['/auth/login']);
        });
    }
}
