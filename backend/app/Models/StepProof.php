<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StepProof extends Model
{
    use HasUuids;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'step_id',
        'uploaded_by',
        'file_path',
        'mime_type',
    ];

    /**
     * @return BelongsTo<MissionStep, $this>
     */
    public function step(): BelongsTo
    {
        return $this->belongsTo(MissionStep::class, 'step_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}
