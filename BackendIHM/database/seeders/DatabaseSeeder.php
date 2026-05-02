<?php

namespace Database\Seeders;

use App\Models\Annonce;
use App\Models\Commentaire;
use App\Models\Note;
use App\Models\Reservation;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        // ----------------------------------------------------------------
        //  ADMINISTRATEURS
        // ----------------------------------------------------------------
        $admin = User::query()->updateOrCreate(
            ['email' => 'admin@trajecto.tn'],
            [
                'nom' => 'Zarrouk',
                'prenom' => 'Amine',
                'telephone' => '71100200',
                'statut' => 'actif',
                'role' => 'admin',
                'mot_de_passe' => 'password123',
            ]
        );

        User::query()->updateOrCreate(
            ['email' => 'superviseur@trajecto.tn'],
            [
                'nom' => 'Belhaj',
                'prenom' => 'Nadia',
                'telephone' => '71100201',
                'statut' => 'actif',
                'role' => 'admin',
                'mot_de_passe' => 'password123',
            ]
        );

        // ----------------------------------------------------------------
        //  CONDUCTEURS
        // ----------------------------------------------------------------
        $conducteurs = [];

        $conducteurs['yassine'] = User::query()->updateOrCreate(
            ['email' => 'yassine.trabelsi@trajecto.tn'],
            [
                'nom' => 'Trabelsi',
                'prenom' => 'Yassine',
                'telephone' => '22345678',
                'statut' => 'actif',
                'role' => 'conducteur',
                'mot_de_passe' => 'password123',
                'permis_conduire' => 'PC-TN-2018-00112',
            ]
        );

        $conducteurs['sonia'] = User::query()->updateOrCreate(
            ['email' => 'sonia.ben_ali@trajecto.tn'],
            [
                'nom' => 'Ben Ali',
                'prenom' => 'Sonia',
                'telephone' => '23456789',
                'statut' => 'actif',
                'role' => 'conducteur',
                'mot_de_passe' => 'password123',
                'permis_conduire' => 'PC-TN-2019-00345',
            ]
        );

        $conducteurs['mehdi'] = User::query()->updateOrCreate(
            ['email' => 'mehdi.chaabane@trajecto.tn'],
            [
                'nom' => 'Chaabane',
                'prenom' => 'Mehdi',
                'telephone' => '24567890',
                'statut' => 'actif',
                'role' => 'conducteur',
                'mot_de_passe' => 'password123',
                'permis_conduire' => 'PC-TN-2020-00678',
            ]
        );

        $conducteurs['ines'] = User::query()->updateOrCreate(
            ['email' => 'ines.mzoughi@trajecto.tn'],
            [
                'nom' => 'Mzoughi',
                'prenom' => 'Inès',
                'telephone' => '25678901',
                'statut' => 'en_attente_validation',
                'role' => 'conducteur',
                'mot_de_passe' => 'password123',
                'permis_conduire' => 'PC-TN-2021-00901',
            ]
        );

        // ----------------------------------------------------------------
        //  PASSAGERS
        // ----------------------------------------------------------------
        $passagers = [];

        $passagers['rania'] = User::query()->updateOrCreate(
            ['email' => 'rania.jebali@trajecto.tn'],
            [
                'nom' => 'Jebali',
                'prenom' => 'Rania',
                'telephone' => '26789012',
                'statut' => 'actif',
                'role' => 'passager',
                'mot_de_passe' => 'password123',
            ]
        );

        $passagers['omar'] = User::query()->updateOrCreate(
            ['email' => 'omar.mansour@trajecto.tn'],
            [
                'nom' => 'Mansour',
                'prenom' => 'Omar',
                'telephone' => '27890123',
                'statut' => 'actif',
                'role' => 'passager',
                'mot_de_passe' => 'password123',
            ]
        );

        $passagers['amira'] = User::query()->updateOrCreate(
            ['email' => 'amira.khelifi@trajecto.tn'],
            [
                'nom' => 'Khelifi',
                'prenom' => 'Amira',
                'telephone' => '28901234',
                'statut' => 'actif',
                'role' => 'passager',
                'mot_de_passe' => 'password123',
            ]
        );

        $passagers['karim'] = User::query()->updateOrCreate(
            ['email' => 'karim.bouazizi@trajecto.tn'],
            [
                'nom' => 'Bouazizi',
                'prenom' => 'Karim',
                'telephone' => '29012345',
                'statut' => 'actif',
                'role' => 'passager',
                'mot_de_passe' => 'password123',
            ]
        );

        $passagers['sarah'] = User::query()->updateOrCreate(
            ['email' => 'sarah.hammami@trajecto.tn'],
            [
                'nom' => 'Hammami',
                'prenom' => 'Sarah',
                'telephone' => '20123456',
                'statut' => 'actif',
                'role' => 'passager',
                'mot_de_passe' => 'password123',
            ]
        );

        // ----------------------------------------------------------------
        //  ANNONCES
        //  Logique : trajets passés (fermee) -> support pour notes/commentaires
        //  retours d'expérience. Trajets futurs (ouverte) -> réservations en
        //  attente / confirmées et commentaires d'anticipation.
        // ----------------------------------------------------------------
        $annonces = [
            // ===== Trajets PASSÉS (fermés) =====
            [
                'key' => 'bizerte_tunis',
                'conducteur' => $conducteurs['mehdi'],
                'data' => [
                    'ville_depart' => 'Bizerte',
                    'ville_destination' => 'Tunis',
                    'date_heure' => Carbon::now()->subDays(10)->setTime(17, 0),
                    'prix_par_place' => 12.00,
                    'nb_places' => 4,
                    'conditions' => 'Trajet effectué sans encombre.',
                    'statut' => 'fermee',
                ],
            ],
            [
                'key' => 'nabeul_tunis',
                'conducteur' => $conducteurs['yassine'],
                'data' => [
                    'ville_depart' => 'Nabeul',
                    'ville_destination' => 'Tunis',
                    'date_heure' => Carbon::now()->subDays(15)->setTime(6, 30),
                    'prix_par_place' => 14.00,
                    'nb_places' => 3,
                    'conditions' => 'Trajet matinal, café offert.',
                    'statut' => 'fermee',
                ],
            ],
            [
                'key' => 'sousse_tunis_passe',
                'conducteur' => $conducteurs['sonia'],
                'data' => [
                    'ville_depart' => 'Sousse',
                    'ville_destination' => 'Tunis',
                    'date_heure' => Carbon::now()->subDays(8)->setTime(19, 0),
                    'prix_par_place' => 15.00,
                    'nb_places' => 4,
                    'conditions' => 'Voiture confortable, climatisation.',
                    'statut' => 'fermee',
                ],
            ],
            [
                'key' => 'sfax_tunis_passe',
                'conducteur' => $conducteurs['yassine'],
                'data' => [
                    'ville_depart' => 'Sfax',
                    'ville_destination' => 'Tunis',
                    'date_heure' => Carbon::now()->subDays(20)->setTime(8, 0),
                    'prix_par_place' => 25.00,
                    'nb_places' => 3,
                    'conditions' => 'Trajet long, deux pauses prévues.',
                    'statut' => 'fermee',
                ],
            ],

            // ===== Trajets FUTURS (ouverts) =====
            [
                'key' => 'tunis_sousse',
                'conducteur' => $conducteurs['sonia'],
                'data' => [
                    'ville_depart' => 'Tunis',
                    'ville_destination' => 'Sousse',
                    'date_heure' => Carbon::now()->addDays(1)->setTime(7, 0),
                    'prix_par_place' => 15.00,
                    'nb_places' => 4,
                    'conditions' => 'Voiture climatisée, deux pauses prévues.',
                    'statut' => 'ouverte',
                ],
            ],
            [
                'key' => 'tunis_sfax',
                'conducteur' => $conducteurs['yassine'],
                'data' => [
                    'ville_depart' => 'Tunis',
                    'ville_destination' => 'Sfax',
                    'date_heure' => Carbon::now()->addDays(2)->setTime(8, 30),
                    'prix_par_place' => 25.00,
                    'nb_places' => 3,
                    'conditions' => 'Non-fumeur, bagages cabine uniquement, départ ponctuel.',
                    'statut' => 'ouverte',
                ],
            ],
            [
                'key' => 'monastir_mahdia',
                'conducteur' => $conducteurs['sonia'],
                'data' => [
                    'ville_depart' => 'Monastir',
                    'ville_destination' => 'Mahdia',
                    'date_heure' => Carbon::now()->addDays(3)->setTime(18, 30),
                    'prix_par_place' => 10.00,
                    'nb_places' => 3,
                    'conditions' => 'Trajet rapide, peu de bagages.',
                    'statut' => 'ouverte',
                ],
            ],
            [
                'key' => 'sfax_gabes',
                'conducteur' => $conducteurs['yassine'],
                'data' => [
                    'ville_depart' => 'Sfax',
                    'ville_destination' => 'Gabès',
                    'date_heure' => Carbon::now()->addDays(4)->setTime(14, 0),
                    'prix_par_place' => 18.00,
                    'nb_places' => 2,
                    'conditions' => 'Pause autorisée à Mahres, animaux acceptés en cage.',
                    'statut' => 'ouverte',
                ],
            ],
            [
                'key' => 'kairouan_gafsa',
                'conducteur' => $conducteurs['mehdi'],
                'data' => [
                    'ville_depart' => 'Kairouan',
                    'ville_destination' => 'Gafsa',
                    'date_heure' => Carbon::now()->addDays(5)->setTime(9, 15),
                    'prix_par_place' => 20.00,
                    'nb_places' => 3,
                    'conditions' => 'Musique au choix des passagers.',
                    'statut' => 'ouverte',
                ],
            ],
            [
                'key' => 'tunis_bizerte',
                'conducteur' => $conducteurs['mehdi'],
                'data' => [
                    'ville_depart' => 'Tunis',
                    'ville_destination' => 'Bizerte',
                    'date_heure' => Carbon::now()->addDays(6)->setTime(16, 30),
                    'prix_par_place' => 12.00,
                    'nb_places' => 4,
                    'conditions' => 'Retour en fin de journée, parking facile.',
                    'statut' => 'ouverte',
                ],
            ],
        ];

        $createdAnnonces = [];
        foreach ($annonces as $entry) {
            $createdAnnonces[$entry['key']] = Annonce::query()->updateOrCreate(
                [
                    'conducteur_id' => $entry['conducteur']->id,
                    'ville_depart' => $entry['data']['ville_depart'],
                    'ville_destination' => $entry['data']['ville_destination'],
                    'date_heure' => $entry['data']['date_heure'],
                ],
                array_merge($entry['data'], [
                    'admin_id' => $admin->id,
                    'validated_by' => $admin->id,
                ])
            );
        }

        // ----------------------------------------------------------------
        //  RESERVATIONS
        //  - Trajets passés : statut "confirmee" (réalisés) ou "annulee".
        //  - Trajets futurs : "confirmee" / "en_attente" / "annulee".
        //  - Total des places réservées <= nb_places de l'annonce.
        // ----------------------------------------------------------------
        $reservations = [
            // ----- Bizerte -> Tunis (passé, mehdi, 4 places) -----
            ['bizerte_tunis', 'amira', 1, 'confirmee', -12],
            ['bizerte_tunis', 'karim', 1, 'confirmee', -12],
            ['bizerte_tunis', 'sarah', 2, 'confirmee', -12],

            // ----- Nabeul -> Tunis (passé, yassine, 3 places) -----
            ['nabeul_tunis', 'sarah', 1, 'confirmee', -17],
            ['nabeul_tunis', 'omar',  2, 'confirmee', -17],

            // ----- Sousse -> Tunis (passé, sonia, 4 places) -----
            ['sousse_tunis_passe', 'rania', 2, 'confirmee', -10],
            ['sousse_tunis_passe', 'karim', 1, 'confirmee', -10],

            // ----- Sfax -> Tunis (passé, yassine, 3 places) -----
            ['sfax_tunis_passe', 'amira', 1, 'confirmee', -22],
            ['sfax_tunis_passe', 'omar',  1, 'confirmee', -22],
            ['sfax_tunis_passe', 'rania', 1, 'annulee',   -22],

            // ----- Tunis -> Sousse (futur, sonia, 4 places) -----
            ['tunis_sousse', 'karim', 2, 'confirmee', -2],
            ['tunis_sousse', 'sarah', 1, 'confirmee', -2],
            ['tunis_sousse', 'rania', 1, 'en_attente', 0],

            // ----- Tunis -> Sfax (futur, yassine, 3 places) -----
            ['tunis_sfax', 'rania', 1, 'confirmee', -1],
            ['tunis_sfax', 'omar',  2, 'confirmee', -1],

            // ----- Monastir -> Mahdia (futur, sonia, 3 places) -----
            ['monastir_mahdia', 'amira', 1, 'en_attente', 0],

            // ----- Sfax -> Gabès (futur, yassine, 2 places) -----
            ['sfax_gabes', 'amira', 1, 'en_attente', 0],
            ['sfax_gabes', 'sarah', 1, 'en_attente', -1],

            // ----- Kairouan -> Gafsa (futur, mehdi, 3 places) -----
            ['kairouan_gafsa', 'omar',  1, 'confirmee', -1],
            ['kairouan_gafsa', 'karim', 1, 'en_attente', 0],

            // ----- Tunis -> Bizerte (futur, mehdi, 4 places) -----
            ['tunis_bizerte', 'rania', 1, 'en_attente', 0],
        ];

        foreach ($reservations as [$annonceKey, $passagerKey, $places, $statut, $daysOffset]) {
            Reservation::query()->updateOrCreate(
                [
                    'annonce_id' => $createdAnnonces[$annonceKey]->id,
                    'passager_id' => $passagers[$passagerKey]->id,
                ],
                [
                    'date_reservation' => Carbon::now()->addDays($daysOffset),
                    'nb_places_reservees' => $places,
                    'statut' => $statut,
                ]
            );
        }

        // ----------------------------------------------------------------
        //  COMMENTAIRES
        //  - Trajets passés : retour d'expérience post-voyage.
        //  - Trajets futurs : anticipation / question avant départ.
        //  - Toujours posté par un participant (passager confirmé ou conducteur).
        // ----------------------------------------------------------------
        $commentaires = [
            // === Post-trajet (passés) ===
            ['bizerte_tunis',     'amira', 'Trajet très agréable, Mehdi est ponctuel et courtois.', -11],
            ['bizerte_tunis',     'karim', 'Voiture confortable et propre, je recommande.',          -11],
            ['bizerte_tunis',     'sarah', 'Parfait, on est arrivés à l\'heure prévue.',             -11],
            ['nabeul_tunis',      'sarah', 'Super départ matinal, café offert apprécié !',           -14],
            ['nabeul_tunis',      'omar',  'Conducteur sympa, trajet sans souci.',                   -14],
            ['sousse_tunis_passe','rania', 'Voyage agréable, climatisation au top.',                  -7],
            ['sousse_tunis_passe','karim', 'Sonia conduit prudemment, je recommande.',               -7],
            ['sfax_tunis_passe',  'amira', 'Long trajet mais très bien organisé, deux pauses.',     -19],
            ['sfax_tunis_passe',  'omar',  'Yassine est un conducteur de confiance.',               -19],

            // === Pré-trajet (futurs, anticipation) ===
            ['tunis_sousse',      'karim', 'Hâte de prendre la route avec Sonia demain !',            -1],
            ['tunis_sfax',        'rania', 'Possible de récupérer un colis en chemin ?',              0],
            ['kairouan_gafsa',    'omar',  'À quelle heure exactement le rendez-vous ?',              0],
        ];

        foreach ($commentaires as [$annonceKey, $passagerKey, $contenu, $daysOffset]) {
            Commentaire::query()->updateOrCreate(
                [
                    'annonce_id' => $createdAnnonces[$annonceKey]->id,
                    'utilisateur_id' => $passagers[$passagerKey]->id,
                    'contenu' => $contenu,
                ],
                [
                    'date' => Carbon::now()->addDays($daysOffset),
                ]
            );
        }

        // ----------------------------------------------------------------
        //  NOTES
        //  Logique : seules les paires ayant réellement voyagé ensemble
        //  sur un trajet PASSÉ peuvent se noter (passager <-> conducteur).
        //
        //  Trajets passés et participants :
        //  - bizerte_tunis      : mehdi   <-> amira, karim, sarah
        //  - nabeul_tunis       : yassine <-> sarah, omar
        //  - sousse_tunis_passe : sonia   <-> rania, karim
        //  - sfax_tunis_passe   : yassine <-> amira, omar
        // ----------------------------------------------------------------
        $notes = [
            // Passagers -> Conducteurs (note de la prestation)
            ['amira', 'mehdi',   5, 'Conducteur exceptionnel, à recommander.'],
            ['karim', 'mehdi',   4, 'Très bon trajet, conduite souple.'],
            ['sarah', 'mehdi',   5, 'Mehdi est très professionnel, voiture impeccable.'],
            ['sarah', 'yassine', 5, 'Parfait, ponctuel et sympathique.'],
            ['omar',  'yassine', 4, 'Bonne expérience globale, à refaire.'],
            ['rania', 'sonia',   5, 'Sonia est rassurante au volant, merci !'],
            ['karim', 'sonia',   4, 'Trajet propre et sans accroc.'],
            ['amira', 'yassine', 5, 'Excellent conducteur sur un long trajet.'],
            ['omar',  'yassine', 5, 'Toujours aussi ponctuel, je recommande.'],

            // Conducteurs -> Passagers (note du comportement)
            ['mehdi',   'amira', 5, 'Passagère ponctuelle et agréable.'],
            ['mehdi',   'karim', 5, 'Très courtois, échange sympathique.'],
            ['mehdi',   'sarah', 4, 'Bonne communication avant le départ.'],
            ['yassine', 'sarah', 5, 'Très bonne communication avant le trajet.'],
            ['yassine', 'omar',  4, 'Passager fiable, présent à l\'heure.'],
            ['sonia',   'rania', 5, 'Passagère adorable, trajet agréable.'],
            ['sonia',   'karim', 4, 'Toujours à l\'heure, merci.'],
            ['yassine', 'amira', 5, 'Passagère respectueuse et discrète.'],
        ];

        $allUsers = array_merge($conducteurs, $passagers);
        foreach ($notes as [$evaluateurKey, $evalueKey, $valeur, $commentaire]) {
            Note::query()->updateOrCreate(
                [
                    'evaluateur_id' => $allUsers[$evaluateurKey]->id,
                    'evalue_id' => $allUsers[$evalueKey]->id,
                ],
                [
                    'valeur' => $valeur,
                    'commentaire' => $commentaire,
                ]
            );
        }
    }
}