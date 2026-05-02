import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { BreadcrumbService } from '../../../breadcrumb.service';
import { EntityDataFacadeService } from '../entity-data-facade.service';

@Component({
    selector: 'app-entity-list-page',
    templateUrl: './entity-list-page.component.html',
    styleUrls: ['./entity-list-page.component.scss']
})
export class EntityListPageComponent implements OnInit {

    title = '';
    entity = '';
    loading = true;
    rows: any[] = [];
    columns: string[] = [];
    error: string | null = null;

    constructor(
        private route: ActivatedRoute,
        private breadcrumbService: BreadcrumbService,
        private entityDataFacadeService: EntityDataFacadeService
    ) {
    }

    ngOnInit(): void {
        this.entity = this.route.snapshot.data['entity'] || 'annonces';
        this.title = this.route.snapshot.data['title'] || 'Donnees';
        this.breadcrumbService.setItems([
            { label: 'Dashboard', routerLink: ['/dashboard'] },
            { label: this.title, routerLink: ['/entities', this.entity] }
        ]);

        this.entityDataFacadeService.list(this.entity).subscribe({
            next: (rows) => {
                this.rows = rows || [];
                this.columns = this.resolveColumns(this.rows);
                this.loading = false;
            },
            error: () => {
                this.error = 'Impossible de charger les donnees.';
                this.loading = false;
            }
        });
    }

    private resolveColumns(rows: any[]): string[] {
        if (!rows.length) {
            return [];
        }

        return Object.keys(rows[0]).slice(0, 7);
    }
}
