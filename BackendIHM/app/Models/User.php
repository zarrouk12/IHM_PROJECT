<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'nom',
        'prenom',
        'email',
        'telephone',
        'statut',
        'role',
        'permis_conduire',
        'mot_de_passe',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'mot_de_passe',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'mot_de_passe' => 'hashed',
        ];
    }

    public function annoncesPubliees(): HasMany
    {
        return $this->hasMany(Annonce::class, 'conducteur_id');
    }

    public function reservations(): HasMany
    {
        return $this->hasMany(Reservation::class, 'passager_id');
    }

    public function commentaires(): HasMany
    {
        return $this->hasMany(Commentaire::class, 'utilisateur_id');
    }

    public function notesDonnees(): HasMany
    {
        return $this->hasMany(Note::class, 'evaluateur_id');
    }

    public function notesRecues(): HasMany
    {
        return $this->hasMany(Note::class, 'evalue_id');
    }

    public function getAuthPassword(): string
    {
        return $this->mot_de_passe;
    }

    public function getFullNameAttribute(): string
    {
        return trim(implode(' ', array_filter([$this->nom, $this->prenom])));
    }

    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    public function isConducteur(): bool
    {
        return $this->role === 'conducteur';
    }

    public function isPassager(): bool
    {
        return $this->role === 'passager';
    }
}
