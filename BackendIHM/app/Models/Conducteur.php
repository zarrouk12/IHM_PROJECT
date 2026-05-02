<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class Conducteur extends Authenticatable
{
    use HasApiTokens, HasFactory;

    protected $fillable = [
        'admin_id',
        'nom',
        'email',
        'mot_de_passe',
        'permis_conduire',
        'nb_reclamations',
    ];

    protected $hidden = [
        'mot_de_passe',
    ];

    protected function casts(): array
    {
        return [
            'nb_reclamations' => 'integer',
            'mot_de_passe' => 'hashed',
        ];
    }

    public function admin(): BelongsTo
    {
        return $this->belongsTo(Admin::class);
    }

    public function annonces(): HasMany
    {
        return $this->hasMany(Annonce::class);
    }

    public function notesRecues(): HasMany
    {
        return $this->hasMany(Note::class);
    }

    public function getAuthPassword(): string
    {
        return $this->mot_de_passe;
    }
}
