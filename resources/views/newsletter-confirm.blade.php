<!doctype html>
<html lang="{{ app()->getLocale() }}" dir="{{ app()->getLocale() === 'ar' ? 'rtl' : 'ltr' }}">
<head>
    <meta charset="utf-8">
    <meta name="referrer" content="no-referrer">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ __('site.newsletter_confirm') }}</title>
</head>
<body>
    <main>
        <h1>{{ __('site.newsletter_confirm') }}</h1>
        <form method="post" action="{{ $action }}">
            @csrf
            <button type="submit">{{ __('site.newsletter_confirm') }}</button>
        </form>
    </main>
</body>
</html>
