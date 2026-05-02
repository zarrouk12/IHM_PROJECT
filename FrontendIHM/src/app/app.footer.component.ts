import { Component } from '@angular/core';

@Component({
    selector: 'app-footer',
    template: `
        <footer id="aide" class="layout-footer trajecto-footer">
            <span class="trajecto-footer-text">© {{ year }} Trajecto — Tous droits réservés</span>
        </footer>
    `,
    styles: [`
        :host { display: block; margin-top: auto; }
        .trajecto-footer {
            width: 100%;
            min-height: 60px;
            background: #1a2a5e;
            color: #FFFFFF;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 0 1.5rem;
            font-size: 0.85rem;
            letter-spacing: 0.01em;
        }
        .trajecto-footer-text { color: #FFFFFF; }
    `]
})
export class AppFooterComponent {
    year = new Date().getFullYear();
}
