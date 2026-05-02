import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { EntityListPageComponent } from './pages/entity-list-page.component';
import { RoleGuard } from '../../core/guards/role.guard';
import { AnnonceManagementPageComponent } from './pages/annonce-management-page.component';
import { ReservationManagementPageComponent } from './pages/reservation-management-page.component';
import { CommentaireManagementPageComponent } from './pages/commentaire-management-page.component';
import { NoteManagementPageComponent } from './pages/note-management-page.component';

@NgModule({
    imports: [
        RouterModule.forChild([
            { path: '', redirectTo: 'annonces', pathMatch: 'full' },
            {
                path: 'annonces',
                component: AnnonceManagementPageComponent,
                canActivate: [RoleGuard],
                data: { entity: 'annonces', title: 'Annonces', roles: ['admin', 'conducteur'] }
            },
            {
                path: 'reservations',
                component: ReservationManagementPageComponent,
                canActivate: [RoleGuard],
                data: { entity: 'reservations', title: 'Reservations', roles: ['admin', 'conducteur', 'passager'] }
            },
            {
                path: 'commentaires',
                component: CommentaireManagementPageComponent,
                canActivate: [RoleGuard],
                data: { entity: 'commentaires', title: 'Commentaires', roles: ['admin', 'passager'] }
            },
            {
                path: 'notes',
                component: NoteManagementPageComponent,
                canActivate: [RoleGuard],
                data: { entity: 'notes', title: 'Notes', roles: ['admin', 'conducteur', 'passager'] }
            },
            {
                path: 'admins',
                component: EntityListPageComponent,
                canActivate: [RoleGuard],
                data: { entity: 'admins', title: 'Admins', roles: ['admin'] }
            },
            {
                path: 'conducteurs',
                component: EntityListPageComponent,
                canActivate: [RoleGuard],
                data: { entity: 'conducteurs', title: 'Conducteurs', roles: ['admin'] }
            },
            {
                path: 'passagers',
                component: EntityListPageComponent,
                canActivate: [RoleGuard],
                data: { entity: 'passagers', title: 'Passagers', roles: ['admin'] }
            }
        ])
    ],
    exports: [RouterModule]
})
export class EntitiesRoutingModule {
}
