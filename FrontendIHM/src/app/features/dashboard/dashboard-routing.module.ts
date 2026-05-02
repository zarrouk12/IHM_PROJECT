import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { DashboardPageComponent } from './pages/dashboard-page.component';
import { PassagerDashboardPageComponent } from './pages/passager-dashboard-page.component';
import { ConducteurDashboardPageComponent } from './pages/conducteur-dashboard-page.component';
import { AdminDashboardPageComponent } from './pages/admin-dashboard-page.component';
import { ProfilPageComponent } from './pages/profil-page.component';
import { RoleGuard } from '../../core/guards/role.guard';

@NgModule({
    imports: [
        RouterModule.forChild([
            { path: '', component: DashboardPageComponent, pathMatch: 'full' },
            { path: 'passager', component: PassagerDashboardPageComponent, canActivate: [RoleGuard], data: { roles: ['passager'] } },
            { path: 'conducteur', component: ConducteurDashboardPageComponent, canActivate: [RoleGuard], data: { roles: ['conducteur'] } },
            { path: 'admin', component: AdminDashboardPageComponent, canActivate: [RoleGuard], data: { roles: ['admin'] } },
            { path: 'profil', component: ProfilPageComponent }
        ])
    ],
    exports: [RouterModule]
})
export class DashboardRoutingModule {
}
