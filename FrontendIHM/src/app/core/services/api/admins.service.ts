import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BaseApiService } from './base-api.service';

@Injectable({ providedIn: 'root' })
export class AdminsService extends BaseApiService<any> {
    protected endpoint = 'admins';

    constructor(http: HttpClient) {
        super(http);
    }
}
