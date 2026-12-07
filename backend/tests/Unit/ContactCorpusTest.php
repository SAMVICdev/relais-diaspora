<?php

declare(strict_types=1);

use App\Services\ContactFilterService;

it('atteint les cibles de rappel et de precision sur le corpus', function (): void {
    $corpus = json_decode(
        (string) file_get_contents(__DIR__.'/../fixtures/contact-corpus.json'),
        true,
        flags: JSON_THROW_ON_ERROR,
    );

    $service = new ContactFilterService;
    $truePositives = 0;
    $falsePositives = 0;
    $trueNegatives = 0;
    $falseNegatives = [];
    $wrongBlocks = [];

    foreach ($corpus['cases'] as $case) {
        $blocked = $service->detectBlockReason($case['text']) !== null;

        if ($case['expect_blocked'] && $blocked) {
            $truePositives++;
        } elseif ($case['expect_blocked'] && ! $blocked) {
            $falseNegatives[] = $case['text'];
        } elseif (! $case['expect_blocked'] && $blocked) {
            $falsePositives++;
            $wrongBlocks[] = $case['text'];
        } else {
            $trueNegatives++;
        }
    }

    $recall = $truePositives / max(1, $truePositives + count($falseNegatives));
    $precision = $truePositives / max(1, $truePositives + $falsePositives);

    expect($recall)->toBeGreaterThanOrEqual(0.90)
        ->and($precision)->toBeGreaterThanOrEqual(0.85);

    if ($falseNegatives !== [] || $wrongBlocks !== []) {
        dump([
            'false_negatives' => $falseNegatives,
            'false_positives' => $wrongBlocks,
            'recall' => $recall,
            'precision' => $precision,
        ]);
    }
});
