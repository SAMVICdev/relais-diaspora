<?php

declare(strict_types=1);

namespace App\Enums;

enum ContactBlockReason: string
{
    case PHONE = 'PHONE';
    case EMAIL = 'EMAIL';
    case LINK = 'LINK';
    case SOCIAL = 'SOCIAL';
    case EVASION = 'EVASION';
}
