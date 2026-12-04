<?php

declare(strict_types=1);

use App\Enums\ContactBlockReason;
use App\Services\ContactFilterService;

it('autorise un message normal sur une mission', function (): void {
    $service = new ContactFilterService;

    expect($service->detectBlockReason('Bonjour, je suis arrivé au marché pour récupérer les articles.'))
        ->toBeNull();
});

it('bloque un numero de telephone', function (): void {
    $service = new ContactFilterService;

    expect($service->detectBlockReason('Appelle-moi au +228 90 12 34 56'))
        ->toBe(ContactBlockReason::PHONE);
});

it('bloque une adresse email et un lien', function (): void {
    $service = new ContactFilterService;

    expect($service->detectBlockReason('Ecris-moi sur test@exemple.com'))
        ->toBe(ContactBlockReason::EMAIL)
        ->and($service->detectBlockReason('Regarde ici https://exemple.com'))
        ->toBe(ContactBlockReason::LINK);
});

it('bloque les reseaux sociaux et tentatives d evasion', function (): void {
    $service = new ContactFilterService;

    expect($service->detectBlockReason('On continue sur WhatsApp'))
        ->toBe(ContactBlockReason::SOCIAL)
        ->and($service->detectBlockReason('Mon numero est neuf zero un deux trois quatre cinq six'))
        ->toBe(ContactBlockReason::EVASION);
});
