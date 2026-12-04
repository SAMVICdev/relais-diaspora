<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\PaymentEventType;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PaymentTransaction extends Model
{
    use HasUuids;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'escrow_payment_id',
        'idempotency_key',
        'event_type',
        'amount_xof',
        'provider_ref',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'event_type' => PaymentEventType::class,
            'amount_xof' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<EscrowPayment, $this>
     */
    public function escrowPayment(): BelongsTo
    {
        return $this->belongsTo(EscrowPayment::class);
    }
}
