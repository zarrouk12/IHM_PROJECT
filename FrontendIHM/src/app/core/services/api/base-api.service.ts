import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';

export abstract class BaseApiService<T> {

    protected abstract endpoint: string;

    constructor(protected http: HttpClient) {
    }

    list(params?: Record<string, string | number | boolean | null | undefined>): Observable<T[]> {
        return this.http
            .get<any>(this.url(), { params: this.cleanParams(params) as any })
            .pipe(map((response) => this.unwrap<T[]>(response)));
    }

    getById(id: number): Observable<T> {
        return this.http
            .get<any>(this.url(id))
            .pipe(map((response) => this.unwrap<T>(response)));
    }

    create(payload: Partial<T>): Observable<T> {
        return this.http
            .post<any>(this.url(), payload)
            .pipe(map((response) => this.unwrap<T>(response)));
    }

    update(id: number, payload: Partial<T>): Observable<T> {
        return this.http
            .put<any>(this.url(id), payload)
            .pipe(map((response) => this.unwrap<T>(response)));
    }

    delete(id: number): Observable<void> {
        return this.http
            .delete<any>(this.url(id))
            .pipe(map(() => void 0));
    }

    protected url(id?: number): string {
        return id ? `${environment.apiUrl}/${this.endpoint}/${id}` : `${environment.apiUrl}/${this.endpoint}`;
    }

    private cleanParams(params?: Record<string, string | number | boolean | null | undefined>): Record<string, string | number | boolean> {
        if (!params) {
            return {};
        }

        return Object.entries(params).reduce((accumulator, [key, value]) => {
            if (value !== null && value !== undefined && value !== '') {
                accumulator[key] = value;
            }

            return accumulator;
        }, {} as Record<string, string | number | boolean>);
    }

    // Laravel resources can nest payloads under repeated "data" properties.
    // Paginated responses are wrapped as { data: { items: [...], meta: {...} } }.
    protected unwrap<K>(response: any): K {
        let data = response;
        let depth = 0;

        while (data && typeof data === 'object' && data.data !== undefined && depth < 3) {
            data = data.data;
            depth += 1;
        }

        if (data && typeof data === 'object' && Array.isArray((data as any).items)) {
            data = (data as any).items;
        }

        return data as K;
    }
}
