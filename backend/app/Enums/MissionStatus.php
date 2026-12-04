<?php

declare(strict_types=1);

namespace App\Enums;

enum MissionStatus: string
{
    case DRAFT = 'DRAFT';
    case PUBLISHED = 'PUBLISHED';
    case IN_PROGRESS = 'IN_PROGRESS';
    case PROOF_SUBMITTED = 'PROOF_SUBMITTED';
    case DISPUTED = 'DISPUTED';
    case VALIDATED = 'VALIDATED';
    case CLOSED = 'CLOSED';
}
