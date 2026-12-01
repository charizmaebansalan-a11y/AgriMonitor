<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\TaskAssignment;

class ProductionTask extends Model
{
    protected $fillable = [
        'crop_id',
        'crop_cycle_id',
        'title',
        'description',
        'task_type',
        'priority',
        'status',
        'due_date',
        'created_by',
    ];

    public function crop()
    {
        return $this->belongsTo(Crop::class);
    }

    public function assignments()
    {
        return $this->hasMany(TaskAssignment::class, 'production_task_id');
    }
}