<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class Admin extends Authenticatable
{
    use HasApiTokens, HasFactory;

    protected $fillable = [
        'nom',
        'email',
        'mot_de_passe',
        'niveau',
    ];

    protected $hidden = [
        'mot_de_passe',
    ];

    protected function casts(): array
    {
        return [
            'niveau' => 'integer',
            'mot_de_passe' => 'hashed',
        ];
    }

    public function annonces(): HasMany
    {
        return $this->hasMany(Annonce::class);
    }

    public function conducteurs(): HasMany
    {
        return $this->hasMany(Conducteur::class);
    }

    public function passagers(): HasMany
    {
        return $this->hasMany(Passager::class);
    }

    public function getAuthPassword(): string
    {
        return $this->mot_de_passe;
    }
}
