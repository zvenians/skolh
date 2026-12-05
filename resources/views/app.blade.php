<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" @class(['dark' => ($appearance ?? 'system') == 'dark'])>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        @php
            $identity = data_get($page, 'props.siteConfig.identity', []);
            $siteName = $identity['name'] ?? config('ypab.name');
        @endphp
        <meta name="robots" content="index, follow">

        {{-- Open Graph defaults --}}
        <meta property="og:site_name" content="{{ $siteName }}">
        <meta property="og:locale" content="id_ID">

        {{-- Twitter Card defaults --}}
        <meta name="twitter:card" content="summary">

        {{-- Inline script to detect system dark mode preference and apply it immediately --}}
        <script>
            (function() {
                const appearance = '{{ $appearance ?? "light" }}';

                if (appearance === 'system') {
                    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

                    if (prefersDark) {
                        document.documentElement.classList.add('dark');
                    }
                }
            })();
        </script>

        {{-- Inline style to set the HTML background color based on our theme in app.css --}}
        <style>
            html {
                background-color: oklch(1 0 0);
            }

            html.dark {
                background-color: oklch(0.145 0 0);
            }
        </style>

        @if (!empty($identity['favicon_url']))
            <link rel="icon" href="{{ $identity['favicon_url'] }}">
        @endif

        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600" rel="stylesheet" />

        @viteReactRefresh
        @php
            $component = $page['component'];
            $isThemePage = !str_starts_with($component, 'auth/')
                && !str_starts_with($component, 'settings/')
                && $component !== 'dashboard'
                && $component !== 'install'
                && !str_starts_with($component, 'admin/');
            $activeTheme = $page['props']['activeTheme'] ?? config('themes.default', 'clean-emerald');
            $componentPath = $isThemePage
                ? "resources/js/themes/{$activeTheme}/pages/{$component}.tsx"
                : "resources/js/pages/{$component}.tsx";
            if ($isThemePage && !file_exists(base_path($componentPath))) {
                $fallback = config('themes.fallback');
                $componentPath = "resources/js/themes/{$fallback}/pages/{$component}.tsx";
            }
        @endphp
        @vite(['resources/css/app.css', 'resources/js/app.tsx', $componentPath])
        <x-inertia::head>
            <title>{{ config('app.name', 'Laravel') }}</title>
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased">
        <x-inertia::app />
    </body>
</html>
