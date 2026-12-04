<?php

declare(strict_types=1);

namespace App\Enums;

enum PaymentEventType: string
{
    case HOLD = 'HOLD';
    case CONFIRM_CLIENT = 'CONFIRM_CLIENT';
    case CONFIRM_PROVIDER = 'CONFIRM_PROVIDER';
    case RELEASE = 'RELEASE';
    case REFUND = 'REFUND';
    case DISPUTE_DECISION = 'DISPUTE_DECISION';
}
