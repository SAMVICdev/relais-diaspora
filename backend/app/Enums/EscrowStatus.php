<?php

declare(strict_types=1);

namespace App\Enums;

enum EscrowStatus: string
{
    case PENDING_HOLD = 'PENDING_HOLD';
    case HELD = 'HELD';
    case RELEASE_PENDING = 'RELEASE_PENDING';
    case RELEASED = 'RELEASED';
    case REFUNDED = 'REFUNDED';
    case CLOSED = 'CLOSED';
}
