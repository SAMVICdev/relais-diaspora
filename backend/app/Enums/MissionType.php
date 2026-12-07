<?php

declare(strict_types=1);

namespace App\Enums;

enum MissionType: string
{
    case ERRANDS = 'ERRANDS';
    case SERVICES = 'SERVICES';
    case VACANT_HOME = 'VACANT_HOME';
    case CONSTRUCTION = 'CONSTRUCTION';
}
