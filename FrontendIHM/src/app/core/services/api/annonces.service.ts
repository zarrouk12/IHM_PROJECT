import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BaseApiService } from './base-api.service';
import { Annonce } from '../../models/annonce.model';

@Injectable({ providedIn: 'root' })
export class AnnoncesService extends BaseApiService<Annonce> {
    protected endpoint = 'annonces';

    constructor(http: HttpClient) {
        super(http);
    }
}
