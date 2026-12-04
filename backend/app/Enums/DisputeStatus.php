<?php

declare(strict_types=1);

namespace App\Enums;

enum DisputeStatus: string
{
    case OPEN = 'OPEN';
    case RESOLVED_RELEASE = 'RESOLVED_RELEASE';
    case RESOLVED_REFUND = 'RESOLVED_REFUND';
}
