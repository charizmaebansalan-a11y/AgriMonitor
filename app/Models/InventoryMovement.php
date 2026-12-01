<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class InventoryMovement extends Model
{
    protected $fillable = [
        'crop_id',
        'movement_type',
        'quantity',
        'unit',
        'production_entry_id',
        'recorded_by',
        'movement_date',
        'remarks',
    ];

    public function crop()
    {
        return $this->belongsTo(Crop::class);
    }

    public function productionEntry()
    {
        return $this->belongsTo(ProductionEntry::class);
    }

    public function recorder()
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }
}