<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CropPricing extends Model
{
    protected $table = 'crop_pricing';

    protected $fillable = [
        'crop_id',
        'month',
        'year',
        'price_per_unit',
        'unit',
        'remarks',
        'encoded_by',
    ];

    protected $casts = [
        'year' => 'integer',
        'price_per_unit' => 'decimal:2',
    ];

    public function crop()
    {
        return $this->belongsTo(Crop::class);
    }

    public function encoder()
    {
        return $this->belongsTo(
            User::class,
            'encoded_by'
        );
    }
}