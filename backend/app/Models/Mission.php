<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\MissionStatus;
use App\Enums\MissionType;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Mission extends Model
{
    use HasUuids;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'client_id',
        'accepted_offer_id',
        'mission_type',
        'title',
        'description',
        'type_payload',
        'status',
        'amount_xof',
        'handover_code_hash',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'mission_type' => MissionType::class,
            'type_payload' => 'array',
            'status' => MissionStatus::class,
            'amount_xof' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function client(): BelongsTo
    {
        return $this->belongsTo(User::class, 'client_id');
    }

    /**
     * @return HasMany<Offer, $this>
     */
    public function offers(): HasMany
    {
        return $this->hasMany(Offer::class);
    }

    /**
     * @return HasMany<MissionStep, $this>
     */
    public function steps(): HasMany
    {
        return $this->hasMany(MissionStep::class)->orderBy('step_order');
    }

    /**
     * @return HasMany<Message, $this>
     */
    public function messages(): HasMany
    {
        return $this->hasMany(Message::class);
    }

    /**
     * @return HasOne<EscrowPayment, $this>
     */
    public function escrowPayment(): HasOne
    {
        return $this->hasOne(EscrowPayment::class);
    }

    /**
     * @return BelongsTo<Offer, $this>
     */
    public function acceptedOffer(): BelongsTo
    {
        return $this->belongsTo(Offer::class, 'accepted_offer_id');
    }

    /**
     * @return HasMany<Dispute, $this>
     */
    public function disputes(): HasMany
    {
        return $this->hasMany(Dispute::class);
    }
}
