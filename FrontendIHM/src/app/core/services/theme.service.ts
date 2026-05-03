import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type AppTheme = 'light' | 'dark';

const STORAGE_KEY = 'trajecto.theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {

    private readonly theme$ = new BehaviorSubject<AppTheme>(this.readInitialTheme());

    readonly current$ = this.theme$.asObservable();

    constructor() {
        this.applyTheme(this.theme$.value);
    }

    get current(): AppTheme {
        return this.theme$.value;
    }

    toggle(): void {
        this.setTheme(this.current === 'dark' ? 'light' : 'dark');
    }

    setTheme(theme: AppTheme): void {
        this.theme$.next(theme);
        this.applyTheme(theme);
        try { localStorage.setItem(STORAGE_KEY, theme); } catch { /* ignore */ }
    }

    private applyTheme(theme: AppTheme): void {
        const root = document.documentElement;
        const body = document.body;
        root.setAttribute('data-theme', theme);
        if (theme === 'dark') {
            body.classList.add('dark-mode');
        } else {
            body.classList.remove('dark-mode');
        }
    }

    private readInitialTheme(): AppTheme {
        try {
            const stored = localStorage.getItem(STORAGE_KEY) as AppTheme | null;
            if (stored === 'dark' || stored === 'light') {
                return stored;
            }
        } catch { /* ignore */ }
        if (typeof window !== 'undefined' && window.matchMedia
            && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return 'dark';
        }
        return 'light';
    }
}
