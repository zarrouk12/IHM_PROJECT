/**
 * Liste des 24 gouvernorats de Tunisie utilisee comme source pour les
 * listes deroulantes de villes (depart / destination) dans l'application.
 */
export const TUNISIA_REGIONS: string[] = [
    'Ariana',
    'Beja',
    'Ben Arous',
    'Bizerte',
    'Gabes',
    'Gafsa',
    'Jendouba',
    'Kairouan',
    'Kasserine',
    'Kebili',
    'Kef',
    'Mahdia',
    'Manouba',
    'Medenine',
    'Monastir',
    'Nabeul',
    'Sfax',
    'Sidi Bouzid',
    'Siliana',
    'Sousse',
    'Tataouine',
    'Tozeur',
    'Tunis',
    'Zaghouan'
];

export interface RegionOption {
    label: string;
    value: string;
}

export const TUNISIA_REGION_OPTIONS: RegionOption[] = TUNISIA_REGIONS.map((region) => ({
    label: region,
    value: region
}));
