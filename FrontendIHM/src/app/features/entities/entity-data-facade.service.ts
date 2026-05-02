import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AdminsService } from '../../core/services/api/admins.service';
import { ConducteursService } from '../../core/services/api/conducteurs.service';
import { PassagersService } from '../../core/services/api/passagers.service';
import { AnnoncesService } from '../../core/services/api/annonces.service';
import { ReservationsService } from '../../core/services/api/reservations.service';
import { CommentairesService } from '../../core/services/api/commentaires.service';
import { NotesService } from '../../core/services/api/notes.service';

@Injectable()
export class EntityDataFacadeService {

    constructor(
        private adminsService: AdminsService,
        private conducteursService: ConducteursService,
        private passagersService: PassagersService,
        private annoncesService: AnnoncesService,
        private reservationsService: ReservationsService,
        private commentairesService: CommentairesService,
        private notesService: NotesService
    ) {
    }

    list(entity: string): Observable<any[]> {
        const mapping: { [key: string]: Observable<any[]> } = {
            admins: this.adminsService.list(),
            conducteurs: this.conducteursService.list(),
            passagers: this.passagersService.list(),
            annonces: this.annoncesService.list(),
            reservations: this.reservationsService.list(),
            commentaires: this.commentairesService.list(),
            notes: this.notesService.list()
        };

        return mapping[entity] || this.annoncesService.list();
    }
}
