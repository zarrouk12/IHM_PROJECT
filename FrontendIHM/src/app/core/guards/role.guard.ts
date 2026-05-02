import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { UserRole } from '../models/auth.model';

@Injectable({
    providedIn: 'root'
})
export class RoleGuard implements CanActivate {

    constructor(private authService: AuthService, private router: Router) {
    }

    canActivate(route: ActivatedRouteSnapshot): boolean | UrlTree {
        const expectedRoles = (route.data['roles'] || []) as UserRole[];

        if (!expectedRoles.length || this.authService.hasRole(expectedRoles)) {
            return true;
        }

        return this.router.createUrlTree(['/accessdenied']);
    }
}
