import { Component } from '@angular/core';
import { I18nService } from '../../../core/services/i18n.service';

@Component({
    selector: 'app-trajecto-footer',
    template: `
        <footer class="trajecto-footer-bar">
            <div class="footer-content">
                <div class="footer-brand">
                    <span class="footer-logo">Trajecto</span>
                    <p class="footer-tagline">{{ i18n.t('footer.tagline') }}</p>
                </div>
                <div class="footer-columns">
                    <div class="footer-col">
                        <h4>{{ i18n.t('footer.nav') }}</h4>
                        <ul>
                            <li>{{ i18n.t('nav.trips') }}</li>
                            <li>{{ i18n.t('nav.how') }}</li>
                            <li>{{ i18n.t('nav.help') }}</li>
                        </ul>
                    </div>
                    <div class="footer-col">
                        <h4>{{ i18n.t('footer.contact') }}</h4>
                        <ul>
                            <li>contact&#64;trajecto.tn</li>
                            <li>+216 71 100 200</li>
                            <li>Tunis, Tunisie</li>
                        </ul>
                    </div>
                </div>
            </div>
            <div class="footer-bottom">&copy; {{ year }} Trajecto &mdash; {{ i18n.t('footer.rights') }}</div>
        </footer>
    `,
    styles: [`
        .trajecto-footer-bar {
            background: #1a2a5e;
            color: #ffffff;
            padding: 2.5rem 2rem 1.25rem;
            font-size: 0.9rem;
            min-height: 220px;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            gap: 1.75rem;
        }
        .footer-content {
            display: flex;
            flex-wrap: wrap;
            gap: 2rem;
            justify-content: space-between;
            max-width: 1200px;
            margin: 0 auto;
            width: 100%;
        }
        .footer-brand {
            flex: 1 1 240px;
        }
        .footer-logo {
            font-size: 1.5rem;
            font-weight: 700;
            color: #1faa66;
        }
        .footer-tagline {
            margin-top: 0.5rem;
            color: #c8d0e6;
            line-height: 1.5;
        }
        .footer-columns {
            display: flex;
            gap: 3rem;
            flex-wrap: wrap;
        }
        .footer-col h4 {
            margin: 0 0 0.75rem;
            font-size: 1rem;
            color: #ffffff;
        }
        .footer-col ul {
            list-style: none;
            padding: 0;
            margin: 0;
        }
        .footer-col li {
            margin-bottom: 0.4rem;
            color: #c8d0e6;
        }
        .footer-bottom {
            text-align: center;
            border-top: 1px solid rgba(255, 255, 255, 0.12);
            padding-top: 1rem;
            font-size: 0.8rem;
            color: #a4afcb;
        }
    `]
})
export class TrajectoFooterComponent {
    year = new Date().getFullYear();
    constructor(public i18n: I18nService) {}
}
