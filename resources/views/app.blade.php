@php
    $locale = $page['props']['locale'] ?? app()->getLocale();
    $dir = $page['props']['dir'] ?? 'rtl';
@endphp
<!DOCTYPE html>
<html lang="{{ $locale }}" dir="{{ $dir }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="theme-color" content="#0F70B7">

        {{-- SSR head (title, meta) first; the fallback title is only used without SSR. --}}
        @inertiaHead
        @if (empty($__inertiaSsrResponse))
            <title inertia>{{ __('site.name') }}</title>
        @endif

        <link rel="icon" href="/favicon.ico" sizes="any">
        <link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">

        @viteReactRefresh
        @vite(['resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
    </head>
    <body class="font-sans antialiased">
        @inertia
    </body>
</html>
