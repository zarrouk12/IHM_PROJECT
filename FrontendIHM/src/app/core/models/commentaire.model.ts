export interface Commentaire {
    id: number;
    utilisateur_id: number;
    annonce_id: number;
    contenu: string;
    date: string;
    annonce?: any;
    utilisateur?: any;
}

export interface CommentairePayload {
    annonce_id: number;
    contenu: string;
    date?: string;
}
