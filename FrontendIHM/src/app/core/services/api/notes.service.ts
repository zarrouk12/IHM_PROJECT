import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BaseApiService } from './base-api.service';
import { Note } from '../../models/note.model';

@Injectable({ providedIn: 'root' })
export class NotesService extends BaseApiService<Note> {
    protected endpoint = 'notes';

    constructor(http: HttpClient) {
        super(http);
    }
}
