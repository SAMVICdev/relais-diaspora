<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\ContactBlockReason;
use App\Models\ContactAlert;
use App\Models\Message;
use App\Models\Mission;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class ContactModerationService
{
    public function __construct(private readonly ContactFilterService $filter) {}

    /**
     * Analyse un texte libre et, en cas de détection, journalise une alerte,
     * incrémente les strikes de l'auteur et le restreint si le seuil est atteint.
     */
    public function check(User $user, string $content, string $context, ?Mission $mission = null, ?string $excerpt = null): ?ContactBlockReason
    {
        $reason = $this->filter->detectBlockReason($content);
        if ($reason === null) {
            return null;
        }

        $this->recordViolation($user, $reason, $context, $mission, $excerpt ?? $content);

        return $reason;
    }

    /**
     * Detecte un contact dont les fragments sont repartis sur plusieurs messages
     * consecutifs du meme expediteur dans une mission.
     */
    public function checkSplit(User $user, Mission $mission, string $content): ?ContactBlockReason
    {
        $recentBodies = Message::query()
            ->where('mission_id', $mission->id)
            ->where('sender_id', $user->id)
            ->where('is_blocked', false)
            ->latest()
            ->limit(5)
            ->pluck('body')
            ->reverse()
            ->implode(' ');

        if ($recentBodies === '') {
            return null;
        }

        $reason = $this->filter->detectBlockReason($recentBodies.' '.$content);
        if ($reason === null) {
            return null;
        }

        $this->recordViolation($user, $reason, 'split_message', $mission, $content);

        return $reason;
    }

    private function recordViolation(User $user, ContactBlockReason $reason, string $context, ?Mission $mission, string $excerpt): void
    {
        DB::transaction(function () use ($user, $reason, $context, $mission, $excerpt): void {
            ContactAlert::query()->create([
                'user_id' => $user->id,
                'mission_id' => $mission?->id,
                'context' => $context,
                'reason' => $reason,
                'excerpt' => mb_substr($excerpt, 0, 200),
            ]);

            $user->increment('strike_count');

            $recentStrikes = ContactAlert::query()
                ->where('user_id', $user->id)
                ->where('created_at', '>=', now()->subDays((int) config('moderation.strikes_window_days', 7)))
                ->count();

            if ($recentStrikes >= (int) config('moderation.strikes_threshold', 3)) {
                $user->forceFill(['is_restricted' => true])->save();
            }
        });
    }
}
