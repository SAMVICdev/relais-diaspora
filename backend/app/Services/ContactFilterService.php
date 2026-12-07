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

        // 4. Numéro de téléphone; ignore values explicitly labelled as prices or references.
        //    Les letrums courants (o, l, i, s) sont normalisés uniquement à
        //    l'intérieur des suites contenant déjà un chiffre, pour attraper les
        //    numéros déguisés comme « 9O.l2.34.56 » sans casser les mots.
        $withoutLabeledNumbers = preg_replace(
            '/\b(?:prix|budget|commande|reference|référence|ref|montant|xof|fcfa|quantit[ée]|nombre|date|rendez[- ]?vous|rdv)\b[^0-9]{0,20}\d+(?:[.,]\d+)?/u',
            ' ',
            $normalized,
        ) ?? $normalized;
        $leetMap = ['o' => '0', 'O' => '0', 'l' => '1', 'L' => '1', 'i' => '1', 'I' => '1', 's' => '5', 'S' => '5'];
        $isPhone = preg_match('/(?<!\d)\d(?:[\s().-]*\d){6,12}(?!\d)/u', $withoutLabeledNumbers) === 1;
        if (! $isPhone && preg_match_all(
            '/(?<![\p{L}\p{N}])(?:[\dOolIS](?:[\s().,+\-]*[\dOolIS])+)(?![\p{L}\p{N}])/u',
            $withoutLabeledNumbers,
            $candidates,
        ) > 0) {
            foreach ($candidates[0] as $candidate) {
                if (strtr($candidate, $leetMap) !== $candidate
                    && preg_match('/(?<!\d)\d(?:[\s().-]*\d){6,12}(?!\d)/u', strtr($candidate, $leetMap)) === 1) {
                    $isPhone = true;
                    break;
                }
            }
        }
        if ($isPhone) {
            return ContactBlockReason::PHONE;
        }

        // 5. Contournement explicite : contourner la plateforme ou viser le responsable.
        $contactWords = 'num[ée]ros?|contacts?\w*|whatsapp|appels?\w*|t[ée]l[ée]phones?|e-?mails?|mail';
        $authorityWords = 'responsable|manager|admin|support|mod[ée]rateurs?';
        if (
            preg_match('/\b(?:hors\s+de\s+l[\'’]?appli|hors\s+appli|continue[rz]?\s+dehors|en\s+dehors\s+de\s+l[\'’]?appli)\b/u', $normalized) === 1
            || preg_match('/\b(?:'.$authorityWords.')\b[^.!?\n]{0,60}\b(?:'.$contactWords.')\b/iu', $normalized) === 1
            || preg_match('/\b(?:'.$contactWords.')\b[^.!?\n]{0,60}\b(?:'.$authorityWords.')\b/iu', $normalized) === 1
        ) {
            return ContactBlockReason::EVASION;
        }

        // 6. Pseudo de réseau social (« @pseudo ») sans nom de réseau explicite.
        if (preg_match('/(?:^|\s)@[a-z0-9_.]{3,30}\b/u', $normalized) === 1) {
            return ContactBlockReason::SOCIAL;
        }

        // 7. Number sequences written out or common contact obfuscations.
        if (
            preg_match('/\b(?:z[eé]ro|un|deux|trois|quatre|cinq|six|sept|huit|neuf)(?:[\s,.-]+\b(?:z[eé]ro|un|deux|trois|quatre|cinq|six|sept|huit|neuf)\b){5,}/u', $normalized) === 1
            || preg_match('/\b(?:plus\s+deux\s+cent\s+vingt\s+huit|arobase|point\s+com)\b/u', $normalized) === 1
        ) {
            return ContactBlockReason::EVASION;
        }

        return null;
    }
}
