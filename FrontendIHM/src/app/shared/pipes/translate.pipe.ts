import { ChangeDetectorRef, OnDestroy, Pipe, PipeTransform } from '@angular/core';
import { Subscription } from 'rxjs';
import { I18nService } from '../../core/services/i18n.service';

@Pipe({ name: 'tr', pure: false })
export class TranslatePipe implements PipeTransform, OnDestroy {

    private sub?: Subscription;
    private lastKey = '';
    private lastValue = '';

    constructor(private i18n: I18nService, private cdr: ChangeDetectorRef) {
        this.sub = this.i18n.current$.subscribe(() => {
            // Force re-evaluation by clearing cached key
            this.lastKey = '';
            this.cdr.markForCheck();
        });
    }

    transform(key: string): string {
        if (!key) { return ''; }
        if (key === this.lastKey) {
            return this.lastValue;
        }
        this.lastKey = key;
        this.lastValue = this.i18n.t(key);
        return this.lastValue;
    }

    ngOnDestroy(): void {
        this.sub?.unsubscribe();
    }
}
