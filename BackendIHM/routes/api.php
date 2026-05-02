<?php

use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\AnnonceController;
use App\Http\Controllers\Api\Auth\AuthController;
use App\Http\Controllers\Api\CommentaireController;
use App\Http\Controllers\Api\ConducteurController;
use App\Http\Controllers\Api\NoteController;
use App\Http\Controllers\Api\PassagerController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\ReservationController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Routes publiques (visiteurs)
|--------------------------------------------------------------------------
*/

Route::prefix('auth')->group(function () {
    Route::post('login', [AuthController::class, 'login']);
    Route::post('register/passager', [AuthController::class, 'registerPassager']);
    Route::post('register/conducteur', [AuthController::class, 'registerConducteur']);
});

// Consultation publique des annonces (page d'accueil)
Route::get('annonces', [AnnonceController::class, 'index']);
Route::get('annonces/{annonce}', [AnnonceController::class, 'show']);

/*
|--------------------------------------------------------------------------
| Routes authentifiees (tous roles)
|--------------------------------------------------------------------------
*/

Route::middleware('auth:sanctum')->group(function () {
    Route::get('auth/me', [AuthController::class, 'me']);
    Route::post('auth/logout', [AuthController::class, 'logout']);

    // Annuaires en lecture seule (necessaires pour les ecrans Notes / Commentaires / Reservations)
    Route::get('admins', [AdminController::class, 'index']);
    Route::get('conducteurs', [ConducteurController::class, 'index']);
    Route::get('passagers', [PassagerController::class, 'index']);

    // Profil de l'utilisateur connecte
    Route::prefix('profil')->group(function () {
        Route::get('/', [ProfileController::class, 'show']);
        Route::put('/', [ProfileController::class, 'update']);
        Route::put('changer-mot-de-passe', [ProfileController::class, 'changerMotDePasse']);
        Route::delete('/', [ProfileController::class, 'destroy']);
    });
});

/*
|--------------------------------------------------------------------------
| Routes Passager (role passager actif)
|--------------------------------------------------------------------------
*/

Route::middleware(['auth:sanctum', 'role:passager'])->prefix('passager')->group(function () {
    Route::get('reservations', [ReservationController::class, 'reservationsPassager']);
    Route::post('annonces/{annonce}/reserver', [AnnonceController::class, 'reserve']);
    Route::patch('reservations/{reservation}/annuler', [ReservationController::class, 'annuler']);
});

/*
|--------------------------------------------------------------------------
| Routes Conducteur (role conducteur actif)
|--------------------------------------------------------------------------
*/

Route::middleware(['auth:sanctum', 'role:conducteur'])->prefix('conducteur')->group(function () {
    Route::get('reservations', [ReservationController::class, 'reservationsConducteur']);
    Route::patch('reservations/{reservation}/accepter', [ReservationController::class, 'accepter']);
    Route::patch('reservations/{reservation}/refuser', [ReservationController::class, 'refuser']);

    // Gestion des annonces du conducteur
    Route::post('annonces', [AnnonceController::class, 'store']);
    Route::put('annonces/{annonce}', [AnnonceController::class, 'update']);
    Route::patch('annonces/{annonce}', [AnnonceController::class, 'update']);
    Route::delete('annonces/{annonce}', [AnnonceController::class, 'destroy']);
});

/*
|--------------------------------------------------------------------------
| Routes Admin (role admin actif)
|--------------------------------------------------------------------------
*/

Route::middleware(['auth:sanctum', 'role:admin'])->prefix('admin')->group(function () {
    Route::get('utilisateurs', [AdminController::class, 'utilisateurs']);
    Route::patch('utilisateurs/{user}/activer', [AdminController::class, 'activer']);
    Route::patch('utilisateurs/{user}/bannir', [AdminController::class, 'bannir']);
    Route::get('statistiques', [AdminController::class, 'statistiques']);

    // Anciennes routes de gestion conservees pour les ecrans existants
    Route::apiResource('admins', AdminController::class);
    Route::apiResource('conducteurs', ConducteurController::class);
    Route::apiResource('passagers', PassagerController::class);
});

/*
|--------------------------------------------------------------------------
| Ressources partagees (auth requis, autorisation par controleur)
|--------------------------------------------------------------------------
*/

Route::middleware('auth:sanctum')->group(function () {
    Route::apiResource('reservations', ReservationController::class);
    Route::apiResource('commentaires', CommentaireController::class);
    Route::apiResource('notes', NoteController::class);
});
