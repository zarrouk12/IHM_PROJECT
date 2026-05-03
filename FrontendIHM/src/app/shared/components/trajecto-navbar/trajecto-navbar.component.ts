import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { AuthService } from '../../../core/services/auth.service';
import { AuthSession } from '../../../core/models/auth.model';
import { ThemeService, AppTheme } from '../../../core/services/theme.service';
import { I18nService, AppLang } from '../../../core/services/i18n.service';

@Component({
    selector: 'app-trajecto-navbar',
    templateUrl: './trajecto-navbar.component.html',
    styleUrls: ['./trajecto-navbar.component.scss']
})
export class TrajectoNavbarComponent implements OnInit, OnDestroy {

    session: AuthSession | null = null;
    fullName = 'Utilisateur';
    initials = 'U';
    role: string | null = null;
    userMenuOpen = false;
    isHome = false;

    theme: AppTheme = 'light';
    lang: AppLang = 'fr';
    langMenuOpen = false;
    readonly languages;

    private sub?: Subscription;
    private routerSub?: Subscription;
    private themeSub?: Subscription;
    private langSub?: Subscription;

    constructor(
        private authService: AuthService,
        private router: Router,
        private themeService: ThemeService,
        private i18nService: I18nService
    ) {
        this.languages = this.i18nService.available;
    }

    ngOnInit(): void {
        this.sub = this.authService.session$.subscribe((session) => this.applySession(session));
        this.updateIsHome(this.router.url);
        this.routerSub = this.router.events
            .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
            .subscribe((e) => this.updateIsHome(e.urlAfterRedirects || e.url));
        this.themeSub = this.themeService.current$.subscribe((t) => this.theme = t);
        this.langSub = this.i18nService.current$.subscribe((l) => this.lang = l);
    }

    ngOnDestroy(): void {
        this.sub?.unsubscribe();
        this.routerSub?.unsubscribe();
        this.themeSub?.unsubscribe();
        this.langSub?.unsubscribe();
    }

    private updateIsHome(url: string): void {
        const path = (url || '/').split('?')[0].split('#')[0];
        this.isHome = path === '/' || path === '';
    }

    private applySession(session: AuthSession | null): void {
        this.session = session;
        if (session?.user) {
            const prenom = session.user.prenom || '';
            const nom = session.user.nom || '';
            this.fullName = (prenom + ' ' + nom).trim() || session.user.email || 'Utilisateur';
            this.initials = ((prenom.charAt(0) || '') + (nom.charAt(0) || '')).toUpperCase()
                || (session.user.email?.charAt(0)?.toUpperCase() ?? 'U');
            this.role = session.user.role || session.role || null;
        } else {
            this.fullName = 'Utilisateur';
            this.initials = 'U';
            this.role = null;
        }
    }

    @HostListener('document:click')
    onDocumentClick(): void {
        if (this.userMenuOpen) { this.userMenuOpen = false; }
        if (this.langMenuOpen) { this.langMenuOpen = false; }
    }

    toggleUserMenu(event: MouseEvent): void {
        event.stopPropagation();
        this.userMenuOpen = !this.userMenuOpen;
        this.langMenuOpen = false;
    }

    toggleLangMenu(event: MouseEvent): void {
        event.stopPropagation();
        this.langMenuOpen = !this.langMenuOpen;
        this.userMenuOpen = false;
    }

    selectLang(event: MouseEvent, code: AppLang): void {
        event.stopPropagation();
        this.i18nService.setLang(code);
        this.langMenuOpen = false;
    }

    toggleTheme(event: MouseEvent): void {
        event.stopPropagation();
        this.themeService.toggle();
    }

    goToProfile(): void {
        this.userMenuOpen = false;
        this.router.navigate(['/dashboard/profil']);
    }

    goToDashboard(): void {
        this.userMenuOpen = false;
        this.router.navigate(['/dashboard']);
    }

    closeUserMenu(): void {
        this.userMenuOpen = false;
    }

    goToLogin(): void {
        this.router.navigate(['/login']);
    }

    goToRegister(): void {
        this.router.navigate(['/register']);
    }

    scrollTo(event: Event, id: string): void {
        event.preventDefault();
        const doScroll = () => {
            const el = document.getElementById(id);
            if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        };
        const path = (this.router.url || '/').split('?')[0].split('#')[0];
        if (path === '/' || path === '') {
            doScroll();
        } else {
            this.router.navigate(['/']).then(() => {
                setTimeout(doScroll, 80);
            });
        }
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
}
