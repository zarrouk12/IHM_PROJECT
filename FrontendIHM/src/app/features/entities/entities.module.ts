import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { CardModule } from 'primeng/card';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { MessageModule } from 'primeng/message';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { InputNumberModule } from 'primeng/inputnumber';
import { RatingModule } from 'primeng/rating';
import { TooltipModule } from 'primeng/tooltip';
import { EntitiesRoutingModule } from './entities-routing.module';
import { EntityListPageComponent } from './pages/entity-list-page.component';
import { EntityDataFacadeService } from './entity-data-facade.service';
import { AnnonceManagementPageComponent } from './pages/annonce-management-page.component';
import { ReservationManagementPageComponent } from './pages/reservation-management-page.component';
import { CommentaireManagementPageComponent } from './pages/commentaire-management-page.component';
import { NoteManagementPageComponent } from './pages/note-management-page.component';
import { SharedPipesModule } from '../../shared/pipes/shared-pipes.module';

@NgModule({
    declarations: [
        EntityListPageComponent,
        AnnonceManagementPageComponent,
        ReservationManagementPageComponent,
        CommentaireManagementPageComponent,
        NoteManagementPageComponent
    ],
    imports: [
        CommonModule,
        ReactiveFormsModule,
        FormsModule,
        EntitiesRoutingModule,
        TableModule,
        CardModule,
        ProgressSpinnerModule,
        MessageModule,
        ButtonModule,
        DialogModule,
        DropdownModule,
        InputTextModule,
        InputTextareaModule,
        InputNumberModule,
        RatingModule,
        TooltipModule,
        SharedPipesModule
    ],
    providers: [EntityDataFacadeService]
})
export class EntitiesModule {
}
