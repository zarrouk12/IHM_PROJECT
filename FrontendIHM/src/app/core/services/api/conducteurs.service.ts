import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BaseApiService } from './base-api.service';

@Injectable({ providedIn: 'root' })
export class ConducteursService extends BaseApiService<any> {
    protected endpoint = 'conducteurs';

    constructor(http: HttpClient) {
        super(http);
    }
}
