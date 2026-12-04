<?php

declare(strict_types=1);

namespace App\Enums;

enum UserRole: string
{
    case CLIENT = 'CLIENT';
    case PROVIDER = 'PROVIDER';
    case ADMIN = 'ADMIN';
}
