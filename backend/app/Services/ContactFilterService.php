<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\ContactBlockReason;

class ContactFilterService
{
    /**
     * Analyse un message et retourne le motif de blocage s'il est interdit,
     * ou null si le message est autorisé.
     */
    public function detectBlockReason(string $content): ?ContactBlockReason
    {
        $normalized = mb_strtolower(trim($content));

        if ($normalized === '') {
            return null;
        }

        // 1. Adresse e-mail
        if (preg_match('/[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}/u', $normalized) === 1) {
            return ContactBlockReason::EMAIL;
        }

        // 2. Lien web (http, https, www.)
        if (preg_match('/(https?:\/\/|www\.)\S+/u', $normalized) === 1) {
            return ContactBlockReason::LINK;
        }

        // 3. Réseaux sociaux / messageries externes
        if (preg_match('/\b(whatsapp|watsapp|wa\.me|telegram|t\.me|instagram|insta|facebook|fb|tiktok|snapchat|viber|signal)\b/u', $normalized) === 1) {
            return ContactBlockReason::SOCIAL;
        }

        // 4. Numéro de téléphone (ex. +228 97 90 67 11, 00228..., séquences d'au moins 7 chiffres)
        $digitsOnly = preg_replace('/\D+/', '', $normalized) ?? '';
        if (strlen($digitsOnly) >= 7) {
            return ContactBlockReason::PHONE;
        }

        // 5. Tentatives d'évasion / contournement (chiffres écrits en lettres ou mots-clés suspects)
        if (preg_match('/\b(zero|un|deux|trois|quatre|cinq|six|sept|huit|neuf|plus\s+deux\s+cent\s+vingt\s+huit|arobase|point\s+com)\b/u', $normalized) === 1) {
            return ContactBlockReason::EVASION;
        }

        return null;
    }
}
