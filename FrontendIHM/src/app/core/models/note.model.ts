export interface Note {
    id: number;
    evaluateur_id: number;
    evalue_id: number;
    valeur: number;
    commentaire?: string;
    evaluateur?: any;
    evalue?: any;
}

export interface NotePayload {
    evalue_id: number;
    valeur: number;
    commentaire?: string;
}
