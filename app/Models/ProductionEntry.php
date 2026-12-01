<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\TaskAssignment;

class ProductionEntry extends Model
{
    protected $fillable = [
        'crop_id',
        'task_assignment_id',
        'entry_type',
        'quantity',
        'unit',
        'cause',
        'encoded_by',
        'approved_by',
        'reviewed_at',
        'status',
        'entry_date',
        'remarks',
        'rejection_reason',
        'corrects_entry_id',
    ];

    public function crop()
    {
        return $this->belongsTo(Crop::class);
    }

    public function encoder()
    {
        return $this->belongsTo(User::class, 'encoded_by');
    }

    public function approver()
    {
        return $this->belongsTo(User::class, 'approved_by');
    }
    public function correctedFrom()
{
    return $this->belongsTo(ProductionEntry::class, 'corrects_entry_id');
}
public function taskAssignment()
{
    return $this->belongsTo(TaskAssignment::class, 'task_assignment_id');
}

}