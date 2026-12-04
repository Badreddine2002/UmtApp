<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Newsletter subscriber (form in the public footer).
 */
class Subscriber extends Model
{
    use HasFactory;

    protected $casts = ['confirmed_at' => 'datetime'];

    /**
     * @var list<string>
     */
    protected $fillable = [
        'email',
        'locale',
        'ip_address',
    ];
}
