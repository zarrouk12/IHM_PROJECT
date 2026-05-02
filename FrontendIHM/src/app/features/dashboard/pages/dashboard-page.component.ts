import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
    selector: 'app-dashboard-page',
    template: '<div class="dashboard-loading"><p-progressSpinner strokeWidth="4" ariaLabel="Redirection"></p-progressSpinner></div>'
})
export class DashboardPageComponent implements OnInit {

    constructor(private router: Router, private authService: AuthService) {}

    ngOnInit(): void {
        const role = this.authService.getSession()?.role;
        switch (role) {
            case 'admin':
                this.router.navigate(['/dashboard/admin']);
                break;
            case 'conducteur':
                this.router.navigate(['/dashboard/conducteur']);
                break;
            case 'passager':
                this.router.navigate(['/dashboard/passager']);
                break;
            default:
                this.router.navigate(['/auth/login']);
        }
    }
}
