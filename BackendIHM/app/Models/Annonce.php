<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Annonce extends Model
{
    use HasFactory;

    protected $fillable = [
        'conducteur_id',
        'admin_id',
        'validated_by',
        'ville_depart',
        'ville_destination',
        'date_heure',
        'prix_par_place',
        'nb_places',
        'conditions',
        'statut',
    ];

    protected function casts(): array
    {
        return [
            'date_heure' => 'datetime',
            'prix_par_place' => 'decimal:2',
            'nb_places' => 'integer',
        ];
    }

    public function conducteur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'conducteur_id');
    }

    public function admin(): BelongsTo
    {
        return $this->belongsTo(User::class, 'admin_id');
    }

    public function validateur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'validated_by');
    }

    public function reservations(): HasMany
    {
        return $this->hasMany(Reservation::class);
    }

    public function commentaires(): HasMany
    {
        return $this->hasMany(Commentaire::class);
    }

    /**
     * Motif de refus d'une reservation, ou null si elle est possible.
     * Les reservations annulees ou refusees ne bloquent aucune place.
     */
    public function motifRefusReservation(int $places, int $passagerId, ?int $ignorerId = null): ?string
    {
        $actives = $this->reservations()
            ->whereNotIn('statut', ['annulee', 'refusee'])
            ->when($ignorerId, fn ($query) => $query->whereKeyNot($ignorerId))
            ->get();

        if ($actives->contains('passager_id', $passagerId)) {
            return 'Vous avez deja une reservation pour cette annonce.';
        }

        if ($places > $this->nb_places - $actives->sum('nb_places_reservees')) {
            return 'Le nombre de places demande depasse les places disponibles.';
        }

        return null;
    }
}
