<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Note extends Model
{
    use HasFactory;

    protected $fillable = [
        'evaluateur_id',
        'evalue_id',
        'valeur',
        'commentaire',
    ];

    protected function casts(): array
    {
        return [
            'valeur' => 'integer',
        ];
    }

    public function evaluateur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'evaluateur_id');
    }

    public function evalue(): BelongsTo
    {
        return $this->belongsTo(User::class, 'evalue_id');
    }
}
