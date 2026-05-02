<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement('ALTER TABLE annonces DROP FOREIGN KEY annonces_conducteur_id_foreign');
        DB::statement('ALTER TABLE annonces DROP FOREIGN KEY annonces_admin_id_foreign');
        DB::statement('ALTER TABLE reservations DROP FOREIGN KEY reservations_passager_id_foreign');
        DB::statement('ALTER TABLE commentaires DROP FOREIGN KEY commentaires_passager_id_foreign');
        DB::statement('ALTER TABLE notes DROP FOREIGN KEY notes_passager_id_foreign');
        DB::statement('ALTER TABLE notes DROP FOREIGN KEY notes_conducteur_id_foreign');

        Schema::table('users', function (Blueprint $table) {
            $table->string('nom')->nullable()->after('id');
            $table->string('prenom')->nullable()->after('nom');
            $table->string('telephone')->nullable()->after('email');
            $table->string('statut')->default('actif')->after('telephone');
            $table->string('role')->default('passager')->after('statut');
            $table->string('permis_conduire')->nullable()->after('role');
            $table->renameColumn('password', 'mot_de_passe');
            $table->dropColumn('name');
        });

        Schema::table('annonces', function (Blueprint $table) {
            $table->foreignId('validated_by')->nullable()->after('conducteur_id')->constrained('users')->nullOnDelete();
        });

        Schema::table('reservations', function (Blueprint $table) {
            $table->renameColumn('nb_places', 'nb_places_reservees');
        });

        Schema::table('commentaires', function (Blueprint $table) {
            $table->renameColumn('passager_id', 'utilisateur_id');
            $table->renameColumn('date_commentaire', 'date');
        });

        Schema::table('notes', function (Blueprint $table) {
            $table->renameColumn('passager_id', 'evaluateur_id');
            $table->renameColumn('conducteur_id', 'evalue_id');
            $table->string('commentaire')->nullable()->after('valeur');
            $table->dropColumn('date_note');
        });

        Schema::table('annonces', function (Blueprint $table) {
            $table->foreign('conducteur_id')->references('id')->on('users')->cascadeOnDelete();
            $table->foreign('admin_id')->references('id')->on('users')->cascadeOnDelete();
        });

        Schema::table('reservations', function (Blueprint $table) {
            $table->foreign('passager_id')->references('id')->on('users')->cascadeOnDelete();
        });

        Schema::table('commentaires', function (Blueprint $table) {
            $table->foreign('utilisateur_id')->references('id')->on('users')->cascadeOnDelete();
        });

        Schema::table('notes', function (Blueprint $table) {
            $table->foreign('evaluateur_id')->references('id')->on('users')->cascadeOnDelete();
            $table->foreign('evalue_id')->references('id')->on('users')->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('notes', function (Blueprint $table) {
            $table->dropForeign(['evaluateur_id']);
            $table->dropForeign(['evalue_id']);
            $table->dateTime('date_note')->nullable();
            $table->dropColumn('commentaire');
            $table->renameColumn('evaluateur_id', 'passager_id');
            $table->renameColumn('evalue_id', 'conducteur_id');
        });

        Schema::table('commentaires', function (Blueprint $table) {
            $table->dropForeign(['utilisateur_id']);
            $table->renameColumn('utilisateur_id', 'passager_id');
            $table->renameColumn('date', 'date_commentaire');
        });

        Schema::table('reservations', function (Blueprint $table) {
            $table->dropForeign(['passager_id']);
            $table->renameColumn('nb_places_reservees', 'nb_places');
        });

        Schema::table('annonces', function (Blueprint $table) {
            $table->dropForeign(['conducteur_id']);
            $table->dropForeign(['admin_id']);
            $table->dropConstrainedForeignId('validated_by');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->string('name')->nullable();
            $table->renameColumn('mot_de_passe', 'password');
            $table->dropColumn(['nom', 'prenom', 'telephone', 'statut', 'role', 'permis_conduire']);
        });
    }
};