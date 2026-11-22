<?php

namespace App\Support;

/**
 * Accepts only YouTube and Vimeo links and turns them into embed URLs.
 */
final class VideoUrl
{
    private const YOUTUBE = '~^(?:https?://)?(?:www\.|m\.)?(?:youtube\.com/(?:watch\?(?:.*&)?v=|embed/|shorts/|live/)|youtu\.be/)([A-Za-z0-9_-]{11})~';

    private const VIMEO = '~^(?:https?://)?(?:www\.|player\.)?vimeo\.com/(?:video/)?(\d+)~';

    public static function isSupported(?string $url): bool
    {
        return self::embed($url) !== null;
    }

    public static function embed(?string $url): ?string
    {
        if (blank($url)) {
            return null;
        }

        if (preg_match(self::YOUTUBE, $url, $matches)) {
            return "https://www.youtube-nocookie.com/embed/{$matches[1]}";
        }

        if (preg_match(self::VIMEO, $url, $matches)) {
            return "https://player.vimeo.com/video/{$matches[1]}";
        }

        return null;
    }
}
