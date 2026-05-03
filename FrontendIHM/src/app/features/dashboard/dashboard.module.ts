import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TooltipModule } from 'primeng/tooltip';
import { TrajectoNavbarModule } from '../../shared/components/trajecto-navbar/trajecto-navbar.module';
import { SharedPipesModule } from '../../shared/pipes/shared-pipes.module';
import { DashboardRoutingModule } from './dashboard-routing.module';
import { DashboardPageComponent } from './pages/dashboard-page.component';
import { PassagerDashboardPageComponent } from './pages/passager-dashboard-page.component';
import { ConducteurDashboardPageComponent } from './pages/conducteur-dashboard-page.component';
import { AdminDashboardPageComponent } from './pages/admin-dashboard-page.component';
import { ProfilPageComponent } from './pages/profil-page.component';

@NgModule({
    declarations: [
        DashboardPageComponent,
        PassagerDashboardPageComponent,
        ConducteurDashboardPageComponent,
        AdminDashboardPageComponent,
        ProfilPageComponent
    ],
    imports: [
        CommonModule,
        RouterModule,
        ReactiveFormsModule,
        DashboardRoutingModule,
        CardModule,
        ProgressSpinnerModule,
        ButtonModule,
        ToastModule,
        ConfirmDialogModule,
        TooltipModule,
        TrajectoNavbarModule,
        SharedPipesModule
    ]
})
export class DashboardModule {
}
