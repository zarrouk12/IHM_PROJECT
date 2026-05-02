import {RouterModule} from '@angular/router';
import {NgModule} from '@angular/core';

import {AppMainComponent} from './app.main.component';
import {AppNotfoundComponent} from './pages/app.notfound.component';
import {AppErrorComponent} from './pages/app.error.component';
import {AppAccessdeniedComponent} from './pages/app.accessdenied.component';
import {PublicHomePageComponent} from './pages/public-home-page.component';
import {AuthGuard} from './core/guards/auth.guard';
import {PublicHomeGuard} from './core/guards/public-home.guard';
import {TrajectoShellComponent} from './shared/components/trajecto-navbar/trajecto-shell.component';

@NgModule({
    imports: [
        RouterModule.forRoot([
            {path: 'auth', loadChildren: () => import('./features/auth/auth.module').then(m => m.AuthModule)},
            {path: '', component: PublicHomePageComponent, pathMatch: 'full', canActivate: [PublicHomeGuard]},
            {
                path: '',
                component: TrajectoShellComponent,
                canActivate: [AuthGuard],
                children: [
                    {path: '', pathMatch: 'full', redirectTo: 'dashboard'},
                    {path: 'home', component: PublicHomePageComponent},
                    {path: 'dashboard', loadChildren: () => import('./features/dashboard/dashboard.module').then(m => m.DashboardModule)},
                    {path: 'entities', loadChildren: () => import('./features/entities/entities.module').then(m => m.EntitiesModule)}
                ]
            },
            {
                path: 'legacy',
                component: AppMainComponent,
                canActivate: [AuthGuard],
                children: []
            },
            {path: 'error', component: AppErrorComponent},
            {path: 'accessdenied', component: AppAccessdeniedComponent},
            {path: 'notfound', component: AppNotfoundComponent},
            {path: 'login', redirectTo: 'auth/login', pathMatch: 'full'},
            {path: 'register', redirectTo: 'auth/register', pathMatch: 'full'},
            {path: '**', redirectTo: '/notfound'},
        ], {scrollPositionRestoration: 'enabled'})
    ],
    exports: [RouterModule]
})
export class AppRoutingModule {
}
