<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\EscrowStatus;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOneThrough;

class EscrowPayment extends Model
{
    use HasUuids;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'mission_id',
        'status',
        'amount_xof',
        'client_confirmed',
        'provider_confirmed',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'status' => EscrowStatus::class,
            'amount_xof' => 'integer',
            'client_confirmed' => 'boolean',
            'provider_confirmed' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<Mission, $this>
     */
    public function mission(): BelongsTo
    {
        return $this->belongsTo(Mission::class);
    }

    /**
     * @return HasOneThrough<User, Mission, $this>
     */
    public function client(): HasOneThrough
    {
        return $this->hasOneThrough(
            User::class,
            Mission::class,
            'id',
            'id',
            'mission_id',
            'client_id',
        );
    }

    /**
     * @return HasOneThrough<User, Offer, $this>
     */
    public function provider(): HasOneThrough
    {
        return $this->hasOneThrough(
            User::class,
            Offer::class,
            'mission_id',
            'id',
            'mission_id',
            'provider_id',
        )->whereRaw(
            'offers.id = (select accepted_offer_id from missions where missions.id = escrow_payments.mission_id)',
        );
    }

    /**
     * @return HasMany<PaymentTransaction, $this>
     */
    public function transactions(): HasMany
    {
        return $this->hasMany(PaymentTransaction::class);
    }
}
