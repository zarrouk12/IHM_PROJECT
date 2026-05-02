import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { BreadcrumbService } from '../../../breadcrumb.service';
import { NotesService } from '../../../core/services/api/notes.service';
import { PassagersService } from '../../../core/services/api/passagers.service';
import { ConducteursService } from '../../../core/services/api/conducteurs.service';
import { AnnoncesService } from '../../../core/services/api/annonces.service';
import { Note, NotePayload } from '../../../core/models/note.model';
import { AuthService } from '../../../core/services/auth.service';

interface Laravel422Payload {
    errors?: { [key: string]: string[] };
    data?: {
        errors?: { [key: string]: string[] };
    };
    message?: string;
}

@Component({
    selector: 'app-note-management-page',
    templateUrl: './note-management-page.component.html',
    styleUrls: ['./note-management-page.component.scss']
})
export class NoteManagementPageComponent implements OnInit {

    notes: Note[] = [];
    passagers: any[] = [];
    conducteurs: any[] = [];
    annonces: any[] = [];
    loading = true;
    dialogVisible = false;
    saving = false;
    deleting = false;
    apiMessage: string | null = null;
    apiError: string | null = null;
    editingNoteId: number | null = null;
    serverValidationErrors: { [key: string]: string[] } = {};

    readonly form = this.formBuilder.group({
        annonce_id: [null as number | null, [Validators.required, Validators.min(1)]],
        evalue_id: [null as number | null, [Validators.required, Validators.min(1)]],
        valeur: [null as number | null, [Validators.required, Validators.min(1)]],
        commentaire: ['']
    });

    constructor(
        private formBuilder: FormBuilder,
        private breadcrumbService: BreadcrumbService,
        private notesService: NotesService,
        private passagersService: PassagersService,
        private conducteursService: ConducteursService,
        private annoncesService: AnnoncesService,
        private authService: AuthService
    ) {
        this.breadcrumbService.setItems([
            { label: 'Dashboard', routerLink: ['/dashboard'] },
            { label: 'Notes', routerLink: ['/entities/notes'] }
        ]);
    }

    ngOnInit(): void {
        this.loadAll();
    }

    openCreateDialog(): void {
        this.apiError = null;
        this.apiMessage = null;
        this.serverValidationErrors = {};
        this.editingNoteId = null;
        this.form.reset({
            annonce_id: null,
            evalue_id: null,
            valeur: null,
            commentaire: ''
        });
        // Pour un passager : evalue_id sera auto-rempli a la selection d'annonce.
        this.dialogVisible = true;
    }

    openEditDialog(note: Note): void {
        this.apiError = null;
        this.apiMessage = null;
        this.serverValidationErrors = {};
        this.editingNoteId = note.id;
        this.form.reset({
            annonce_id: null,
            evalue_id: note.evalue_id,
            valeur: note.valeur,
            commentaire: (note as any).commentaire || ''
        });
        this.dialogVisible = true;
    }

    closeDialog(): void {
        this.dialogVisible = false;
    }

    saveNote(): void {
        if (this.form.invalid) {
            this.form.markAllAsTouched();
            return;
        }

        this.saving = true;
        this.apiError = null;
        this.apiMessage = null;
        this.serverValidationErrors = {};

        const payload = this.buildPayload();
        const request$ = this.editingNoteId
            ? this.notesService.update(this.editingNoteId, payload)
            : this.notesService.create(payload);

        request$
            .pipe(finalize(() => this.saving = false))
            .subscribe({
                next: () => {
                    this.apiMessage = this.editingNoteId
                        ? 'Note mise a jour avec succes.'
                        : 'Note creee avec succes.';
                    this.dialogVisible = false;
                    this.loadNotes();
                },
                error: (error) => {
                    if (error.status === 422) {
                        const validationPayload = error.error as Laravel422Payload;
                        this.serverValidationErrors = this.readServerErrors(validationPayload);
                        this.apiError = validationPayload.message || 'Veuillez verifier les champs du formulaire.';
                        return;
                    }

                    this.apiError = error?.error?.message || 'Erreur lors de la sauvegarde de la note.';
                }
            });
    }

    deleteNote(note: Note): void {
        const confirmed = window.confirm(`Supprimer la note #${note.id} ?`);
        if (!confirmed) {
            return;
        }

        this.deleting = true;
        this.apiError = null;
        this.apiMessage = null;

        this.notesService
            .delete(note.id)
            .pipe(finalize(() => this.deleting = false))
            .subscribe({
                next: () => {
                    this.apiMessage = 'Note supprimee avec succes.';
                    this.loadNotes();
                },
                error: (error) => {
                    this.apiError = error?.error?.message || 'Erreur lors de la suppression de la note.';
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

    passagerLabel(passager: any): string {
        const nom = passager?.nom || passager?.name || 'Passager';
        const prenom = passager?.prenom || '';
        return `${nom} ${prenom}`.trim();
    }

    canManage(note: Note | any): boolean {
        const session = this.authService.getSession();
        if (!session) {
            return false;
        }
        if (session.role === 'admin') {
            return true;
        }
        const userId = session.user?.id;
        return !!userId && Number(note?.evaluateur_id) === Number(userId);
    }

    conducteurLabel(conducteur: any): string {
        if (!conducteur) {
            return '—';
        }
        const nom = conducteur?.nom || conducteur?.name || 'Conducteur';
        const prenom = conducteur?.prenom || '';
        return `${nom} ${prenom}`.trim();
    }

    get currentRole(): string | null {
        return this.authService.getSession()?.role || null;
    }

    get isPassagerRole(): boolean {
        return this.currentRole === 'passager';
    }

    get isConducteurRole(): boolean {
        return this.currentRole === 'conducteur';
    }

    get filteredAnnonces(): any[] {
        const session = this.authService.getSession();
        if (!session) {
            return [];
        }
        const userId = Number(session.user?.id);
        if (session.role === 'admin') {
            return this.annonces;
        }
        if (session.role === 'conducteur') {
            return this.annonces.filter(a => Number(a?.conducteur_id) === userId);
        }
        // passager : annonces sur lesquelles il a une reservation
        return this.annonces.filter(a =>
            Array.isArray(a?.reservations) &&
            a.reservations.some((r: any) => Number(r?.passager_id) === userId)
        );
    }

    selectedAnnonce(): any {
        const id = this.form.get('annonce_id')?.value;
        if (!id) {
            return null;
        }
        return this.annonces.find(a => Number(a?.id) === Number(id)) || null;
    }

    annoncePassagers(annonce: any): any[] {
        if (!annonce || !Array.isArray(annonce.reservations)) {
            return [];
        }
        return annonce.reservations
            .map((r: any) => r?.passager)
            .filter((p: any) => !!p && !!p.id);
    }

    onAnnonceChange(): void {
        const annonce = this.selectedAnnonce();
        if (!annonce) {
            this.form.patchValue({ evalue_id: null });
            return;
        }
        if (this.isPassagerRole) {
            // Passager note le conducteur de l'annonce
            const conducteurId = annonce?.conducteur_id || annonce?.conducteur?.id || null;
            this.form.patchValue({ evalue_id: conducteurId });
        } else {
            // Conducteur ou admin : choisir parmi les passagers de l'annonce
            this.form.patchValue({ evalue_id: null });
        }
    }

    annonceLabel(annonce: any): string {
        const depart = annonce?.ville_depart || 'N/A';
        const destination = annonce?.ville_destination || 'N/A';
        return `#${annonce?.id} - ${depart} -> ${destination}`;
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

        this.conducteursService.list().subscribe({
            next: (conducteurs) => {
                this.conducteurs = conducteurs || [];
            },
            error: () => {
                this.apiError = 'Impossible de charger la liste des conducteurs.';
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

        this.loadNotes();
    }

    private loadNotes(): void {
        this.loading = true;
        this.notesService
            .list()
            .pipe(finalize(() => this.loading = false))
            .subscribe({
                next: (notes) => {
                    const list = Array.isArray(notes) ? notes : ((notes as any)?.items || []);
                    const session = this.authService.getSession();
                    if (session?.role === 'conducteur' && session.user?.id) {
                        const myId = Number(session.user.id);
                        // Conducteur : ne voir que les notes qu'il a lui-même rédigées (qu'il peut modifier)
                        this.notes = list.filter((n: any) => Number(n?.evaluateur_id) === myId);
                    } else {
                        this.notes = list;
                    }
                },
                error: (error) => {
                    this.apiError = error?.error?.message || 'Impossible de charger les notes.';
                }
            });
    }

    private buildPayload(): NotePayload {
        const raw = this.form.getRawValue();
        return {
            evalue_id: Number(raw.evalue_id),
            valeur: Number(raw.valeur),
            commentaire: (raw.commentaire || '').toString()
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
