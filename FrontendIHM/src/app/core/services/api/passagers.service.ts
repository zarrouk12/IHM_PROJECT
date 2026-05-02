import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BaseApiService } from './base-api.service';

@Injectable({ providedIn: 'root' })
export class PassagersService extends BaseApiService<any> {
    protected endpoint = 'passagers';

    constructor(http: HttpClient) {
        super(http);
    }
}
