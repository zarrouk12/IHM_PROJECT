<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Reservation extends Model
{
    use HasFactory;

    protected $fillable = [
        'annonce_id',
        'passager_id',
        'date_reservation',
        'nb_places_reservees',
        'statut',
    ];

    protected function casts(): array
    {
        return [
            'date_reservation' => 'datetime',
            'nb_places_reservees' => 'integer',
        ];
    }

    public function annonce(): BelongsTo
    {
        return $this->belongsTo(Annonce::class);
    }

    public function passager(): BelongsTo
    {
        return $this->belongsTo(User::class, 'passager_id');
    }
}
