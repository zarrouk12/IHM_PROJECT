import { Component } from '@angular/core';
import { ApiErrorService } from '../../../core/services/api-error.service';

@Component({
    selector: 'app-global-api-error',
    templateUrl: './global-api-error.component.html',
    styleUrls: ['./global-api-error.component.scss']
})
export class GlobalApiErrorComponent {

    readonly error$ = this.apiErrorService.error$;

    constructor(private apiErrorService: ApiErrorService) {
    }

    dismiss(): void {
        this.apiErrorService.clear();
    }
}
