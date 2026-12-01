<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ForecastResult extends Model
{
    protected $fillable = [
        'crop_id',
        'forecast_type',
        'month',
        'year',
        'forecast_value',
        'actual_value',
        'error_margin',
        'model',
        'generated_by',
    ];

    public function crop()
    {
        return $this->belongsTo(Crop::class);
    }

    public function generator()
    {
        return $this->belongsTo(User::class, 'generated_by');
    }
}