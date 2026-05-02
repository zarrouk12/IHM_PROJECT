import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { BreadcrumbService } from '../../../breadcrumb.service';
import { CommentairesService } from '../../../core/services/api/commentaires.service';
import { PassagersService } from '../../../core/services/api/passagers.service';
import { AnnoncesService } from '../../../core/services/api/annonces.service';
import { Commentaire, CommentairePayload } from '../../../core/models/commentaire.model';
import { AuthService } from '../../../core/services/auth.service';

interface Laravel422Payload {
    errors?: { [key: string]: string[] };
    data?: {
        errors?: { [key: string]: string[] };
    };
    message?: string;
}

@Component({
    selector: 'app-commentaire-management-page',
    templateUrl: './commentaire-management-page.component.html',
    styleUrls: ['./commentaire-management-page.component.scss']
})
export class CommentaireManagementPageComponent implements OnInit {

    commentaires: Commentaire[] = [];
    passagers: any[] = [];
    annonces: any[] = [];
    loading = true;
    dialogVisible = false;
    saving = false;
    deleting = false;
    apiMessage: string | null = null;
    apiError: string | null = null;
    editingCommentaireId: number | null = null;
    serverValidationErrors: { [key: string]: string[] } = {};

    readonly form = this.formBuilder.group({
        annonce_id: [null as number | null, [Validators.required, Validators.min(1)]],
        contenu: ['', [Validators.required]]
    });

    constructor(
        private formBuilder: FormBuilder,
        private breadcrumbService: BreadcrumbService,
        private commentairesService: CommentairesService,
        private passagersService: PassagersService,
        private annoncesService: AnnoncesService,
        private authService: AuthService
    ) {
        this.breadcrumbService.setItems([
            { label: 'Dashboard', routerLink: ['/dashboard'] },
            { label: 'Commentaires', routerLink: ['/entities/commentaires'] }
        ]);
    }

    ngOnInit(): void {
        this.loadAll();
    }

    openCreateDialog(): void {
        this.apiError = null;
        this.apiMessage = null;
        this.serverValidationErrors = {};
        this.editingCommentaireId = null;
        this.form.reset({
            annonce_id: null,
            contenu: ''
        });
        this.dialogVisible = true;
    }

    openEditDialog(commentaire: Commentaire): void {
        this.apiError = null;
        this.apiMessage = null;
        this.serverValidationErrors = {};
        this.editingCommentaireId = commentaire.id;
        this.form.reset({
            annonce_id: commentaire.annonce_id,
            contenu: commentaire.contenu
        });
        this.dialogVisible = true;
    }

    closeDialog(): void {
        this.dialogVisible = false;
    }

    saveCommentaire(): void {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        this.saving = true;
        this.apiError = null;
        this.apiMessage = null;
        this.serverValidationErrors = {};

        const payload = this.buildPayload();
        const request$ = this.editingCommentaireId
            ? this.commentairesService.update(this.editingCommentaireId, payload)
            : this.commentairesService.create(payload);

        request$
            .pipe(finalize(() => this.saving = false))
            .subscribe({
                next: () => {
                    this.apiMessage = this.editingCommentaireId
                        ? 'Commentaire mis a jour avec succes.'
                        : 'Commentaire cree avec succes.';
                    this.dialogVisible = false;
                    this.loadCommentaires();
                },
                error: (error) => {
                    if (error.status === 422) {
                        const validationPayload = error.error as Laravel422Payload;
                        this.serverValidationErrors = this.readServerErrors(validationPayload);
                        this.apiError = validationPayload.message || 'Veuillez verifier les champs du formulaire.';
                        return;
                    }

                    this.apiError = error?.error?.message || 'Erreur lors de la sauvegarde du commentaire.';
                }
            });
    }

    deleteCommentaire(commentaire: Commentaire): void {
        const confirmed = window.confirm(`Supprimer le commentaire #${commentaire.id} ?`);
        if (!confirmed) {
            return;
        }

        this.deleting = true;
        this.apiError = null;
        this.apiMessage = null;

        this.commentairesService
            .delete(commentaire.id)
            .pipe(finalize(() => this.deleting = false))
            .subscribe({
                next: () => {
                    this.apiMessage = 'Commentaire supprime avec succes.';
                    this.loadCommentaires();
                },
                error: (error) => {
                    this.apiError = error?.error?.message || 'Erreur lors de la suppression du commentaire.';
                }
            });
    }

    fieldError(name: string): string | null {
        if (this.serverValidationErrors[name]?.length) {
            return this.serverValidationErrors[name][0];
        }

        const field = this.form.get(name);
        if (!field || !field.touched) {
            return null;
        }

        if (field.hasError('required')) {
            return 'Ce champ est obligatoire.';
        }

        if (field.hasError('min')) {
            return 'La valeur saisie est trop faible.';
        }

        return null;
    }

    annonceLabel(annonce: any): string {
        const depart = annonce?.ville_depart || 'N/A';
        const destination = annonce?.ville_destination || 'N/A';
        const date = annonce?.date_heure ? new Date(annonce.date_heure).toLocaleString('fr-FR') : '';
        return `${depart} → ${destination}${date ? ' | ' + date : ''}`;
    }

    passagerLabel(passager: any): string {
        const nom = passager?.nom || passager?.name || 'Passager';
        const prenom = passager?.prenom || '';
        return `${nom} ${prenom}`.trim();
    }

    conducteurLabel(conducteur: any): string {
        if (!conducteur) {
            return '—';
        }
        const nom = conducteur?.nom || conducteur?.name || 'Conducteur';
        const prenom = conducteur?.prenom || '';
        return `${nom} ${prenom}`.trim();
    }

    selectedAnnonceConducteur(): any {
        const id = this.form.get('annonce_id')?.value;
        if (!id) {
            return null;
        }
        const annonce = this.annonces.find(a => Number(a?.id) === Number(id));
        return annonce?.conducteur || null;
    }

    get filteredAnnonces(): any[] {
        const session = this.authService.getSession();
        if (!session) {
            return [];
        }
        if (session.role === 'admin') {
            return this.annonces;
        }
        const userId = Number(session.user?.id);
        return this.annonces.filter(a => {
            if (Number(a?.conducteur_id) === userId) {
                return true;
            }
            return Array.isArray(a?.reservations) &&
                a.reservations.some((r: any) => Number(r?.passager_id) === userId);
        });
    }

    canManage(commentaire: Commentaire | any): boolean {
        const session = this.authService.getSession();
        if (!session) {
            return false;
        }
        if (session.role === 'admin') {
            return true;
        }
        const userId = session.user?.id;
        return !!userId && Number(commentaire?.utilisateur_id) === Number(userId);
    }

    private loadAll(): void {
        this.loading = true;
        this.apiError = null;

        this.passagersService.list().subscribe({
            next: (passagers) => {
                this.passagers = passagers || [];
            },
            error: () => {
                this.apiError = 'Impossible de charger la liste des passagers.';
            }
        });

        this.annoncesService.list().subscribe({
            next: (annonces) => {
                this.annonces = annonces || [];
            },
            error: () => {
                this.apiError = 'Impossible de charger la liste des annonces.';
            }
        });

        this.loadCommentaires();
    }

    private loadCommentaires(): void {
        this.loading = true;
        this.commentairesService
            .list()
            .pipe(finalize(() => this.loading = false))
            .subscribe({
                next: (commentaires) => {
                    this.commentaires = commentaires || [];
                },
                error: (error) => {
                    this.apiError = error?.error?.message || 'Impossible de charger les commentaires.';
                }
            });
    }

    private buildPayload(): CommentairePayload {
        const raw = this.form.getRawValue();
        return {
            annonce_id: Number(raw.annonce_id),
            contenu: (raw.contenu || '').trim()
        };
    }

    private toDatetimeLocalValue(value: string): string {
        if (!value) {
            return '';
        }

        const date = new Date(value);
        if (Number.isNaN(date.getTime())) {
            return '';
        }

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');

        return `${year}-${month}-${day}T${hours}:${minutes}`;
    }

    private readServerErrors(payload: Laravel422Payload): { [key: string]: string[] } {
        if (payload?.errors) {
            return payload.errors;
        }

        if (payload?.data?.errors) {
            return payload.data.errors;
        }

        return {};
    }
}
