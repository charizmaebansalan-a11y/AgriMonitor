<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Crop extends Model
{
    protected $fillable = [
        'name',
        'category',
        'unit',
        'is_active',
    ];

    public function productionTasks()
    {
        return $this->hasMany(ProductionTask::class);
    }
}