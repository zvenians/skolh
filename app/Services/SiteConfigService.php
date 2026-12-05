<?php

namespace App\Services;

use App\Models\SiteSetting;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;

class SiteConfigService
{
    private const CACHE_KEY = 'site_config_resolved';

    /**
     * Default site identity values matching current hardcoded content.
     *
     * @var array<string, string|null>
     */
    private const DEFAULT_IDENTITY = [
        'name' => 'Yayasan Pendidikan Advent Balikpapan',
        'tagline' => null,
        'phone' => null,
        'email' => null,
        'address' => null,
        'hours' => null,
        'map_url' => null,
    ];

    /**
     * Default social media links.
     *
     * @var array<string, string|null>
     */
    private const DEFAULT_SOCIAL = [
        'facebook' => null,
        'youtube' => null,
        'instagram' => null,
        'whatsapp' => null,
    ];

    /**
     * Default hero content matching current hardcoded values.
     *
     * @var array<string, mixed>
     */
    private const DEFAULT_HERO = [
        'subtitle' => null,
        'title' => 'Bertumbuh dalam iman dan ilmu.',
        'title_accent' => null,
        'description' => 'Kenali satuan pendidikan SD, SMP, dan SMA Advent di Balikpapan.',
        'badge_text' => null,
        'bg_image_url' => null,
        'side_image_url' => null,
        'cta_buttons' => [
            ['label' => 'Jelajahi satuan pendidikan', 'href' => '#program', 'variant' => 'primary'],
        ],
        'stats' => [],
    ];

    /**
     * Default CTA banner content.
     *
     * @var array<string, string|null>
     */
    private const DEFAULT_CTA = [
        'image_url' => null,
        'title' => 'Penerimaan murid baru',
        'subtitle' => 'Lihat informasi periode dan proses penerimaan murid baru.',
        'button_label' => 'Informasi penerimaan',
        'button_href' => '/admission',
    ];

    /**
     * Default about content matching current hardcoded values.
     *
     * @var array<string, mixed>
     */
    private const DEFAULT_ABOUT = [
        'heading' => 'Tiga jenjang, satu yayasan.',
        'content' => '<p>Yayasan Pendidikan Advent Balikpapan menaungi SD Advent Balikpapan Tengah, SMP Advent Balikpapan, dan SMAS Advent di Gunung Sari Ilir.</p>',
        'feature_cards' => [],
    ];

    /**
     * Default header navigation matching current hardcoded nav links.
     *
     * @var array<int, array<string, mixed>>
     */
    private const DEFAULT_NAV_HEADER = [
        ['id' => 'beranda', 'label' => 'Beranda', 'href' => '/', 'type' => 'route', 'route_name' => 'home', 'visible' => true, 'order' => 1],
        ['id' => 'tentang', 'label' => 'Tentang', 'href' => '#tentang', 'type' => 'anchor', 'visible' => true, 'order' => 2],
        ['id' => 'program', 'label' => 'Satuan pendidikan', 'href' => '#program', 'type' => 'anchor', 'visible' => true, 'order' => 3],
        ['id' => 'berita', 'label' => 'Berita', 'href' => '/articles', 'type' => 'route', 'route_name' => 'articles.index', 'visible' => true, 'order' => 5],
        ['id' => 'kontak', 'label' => 'Kontak', 'href' => '/contact', 'type' => 'route', 'route_name' => 'contact.index', 'visible' => true, 'order' => 8],
    ];

    /**
     * Default footer navigation groups matching current hardcoded footer links.
     *
     * @var array<int, array<string, mixed>>
     */
    private const DEFAULT_NAV_FOOTER = [
        [
            'title' => 'Jelajahi situs',
            'links' => [
                ['label' => 'Tentang Kami', 'href' => '#tentang', 'type' => 'anchor'],
                ['label' => 'Berita', 'href' => '/articles', 'type' => 'route'],
                ['label' => 'Pengumuman', 'href' => '/announcements', 'type' => 'route'],
            ],
        ],
    ];

    /**
     * Default section preferences - all enabled with sensible limits.
     *
     * @var array<string, array<string, mixed>>
     */
    private const DEFAULT_SECTIONS = [
        'hero' => ['enabled' => true],
        'about' => ['enabled' => true],
        'agenda' => [
            'enabled' => true,
            'limit' => 6,
            'heading' => 'Agenda Kegiatan',
            'description' => 'Jadwal kegiatan dan acara penting sekolah yang akan datang.',
        ],
        'facilities' => [
            'enabled' => true,
            'limit' => 8,
            'heading' => 'Lingkungan Belajar yang Nyaman',
            'description' => 'Fasilitas lengkap dan modern untuk mendukung proses belajar mengajar yang optimal.',
        ],
        'curricula' => [
            'enabled' => true,
            'heading' => 'Kurikulum yang Komprehensif',
            'description' => 'Program pendidikan yang dirancang untuk mengembangkan potensi siswa secara menyeluruh.',
        ],
        'articles' => [
            'enabled' => true,
            'limit' => 5,
            'heading' => 'Berita Terbaru',
            'description' => 'Ikuti perkembangan terkini tentang kegiatan dan prestasi sekolah.',
        ],
        'testimonials' => [
            'enabled' => true,
            'limit' => 6,
            'heading' => 'Apa Kata Wali Murid',
            'description' => 'Kepercayaan orang tua adalah amanah terbesar kami.',
        ],
        'alumni' => [
            'enabled' => true,
            'heading' => 'Jejak Prestasi Alumni Kami',
            'description' => 'Lulusan sekolah telah menapaki berbagai bidang dan melanjutkan ke sekolah-sekolah terbaik.',
        ],
        'contact' => [
            'enabled' => true,
            'heading' => 'Hubungi Kami',
            'description' => 'Silakan hubungi kami untuk informasi lebih lanjut tentang pendaftaran dan program sekolah.',
        ],
    ];

    /**
     * Default page meta entries per page key.
     *
     * @var array<string, array<string, string|null>>
     */
    private const DEFAULT_PAGE_META = [
        'welcome' => ['title' => '{site_name}', 'description' => 'Informasi yayasan dan satuan pendidikan SD, SMP, dan SMA Advent di Balikpapan.'],
        'articles/index' => ['title' => 'Berita - {site_name}', 'description' => null],
        'announcements/index' => ['title' => 'Pengumuman - {site_name}', 'description' => null],
        'achievements/index' => ['title' => 'Prestasi - {site_name}', 'description' => null],
        'extracurriculars/index' => ['title' => 'Ekstrakurikuler - {site_name}', 'description' => null],
        'organization/index' => ['title' => 'Organisasi - {site_name}', 'description' => null],
        'gallery/index' => ['title' => 'Galeri - {site_name}', 'description' => null],
    ];

    /**
     * Resolve and return the full site config for the current request.
     * Uses a composite cache key to avoid N reads per request.
     *
     * @param  string  $pageKey  Inertia page name (e.g. 'welcome', 'articles/index')
     * @return array<string, mixed>
     */
    public function resolve(string $pageKey = 'welcome'): array
    {
        $base = Cache::rememberForever(self::CACHE_KEY, fn () => $this->buildBaseConfig());

        $pageMeta = $this->resolvePageMeta($pageKey, $base['identity']['name'], $base['identity']['tagline'] ?? null);

        return array_merge($base, ['pageMeta' => $pageMeta]);
    }

    /**
     * Build the base config (without pageMeta, which is per-request).
     *
     * @return array<string, mixed>
     */
    private function buildBaseConfig(): array
    {
        $identity = $this->getIdentity();
        $logoPath = SiteSetting::get('site_logo');
        $faviconPath = SiteSetting::get('site_favicon');

        return [
            'identity' => array_merge($identity, [
                'logo_url' => $logoPath ? Storage::disk('public')->url($logoPath) : null,
                'favicon_url' => $faviconPath ? Storage::disk('public')->url($faviconPath) : null,
            ]),
            'social' => $this->getSocial(),
            'navigation' => [
                'header' => $this->getNavHeader(),
                'footer' => $this->getNavFooter(),
            ],
            'sections' => $this->getSectionPreferences(),
            'hero' => $this->getHeroContent(),
            'about' => $this->getAboutContent(),
            'cta' => $this->getCtaContent(),
            'emeraldHeaderStyle' => $this->getEmeraldHeaderStyle(),
            'units' => config('ypab.units'),
            'foundation' => ['npyp' => config('ypab.npyp'), 'founded' => config('ypab.founded')],
        ];
    }

    /**
     * Get the active header style key for the clean-emerald theme.
     */
    public function getEmeraldHeaderStyle(): string
    {
        return SiteSetting::get('emerald_header_style', 'style-one') ?? 'style-one';
    }

    /**
     * Get site identity fields (without logo/favicon URLs).
     *
     * @return array<string, string|null>
     */
    public function getIdentity(): array
    {
        $raw = SiteSetting::get('site_identity');
        $data = $raw ? json_decode($raw, true) : [];

        return array_merge(
            self::DEFAULT_IDENTITY,
            array_intersect_key(config('ypab'), self::DEFAULT_IDENTITY),
            is_array($data) ? $data : [],
        );
    }

    /**
     * Get social media links.
     *
     * @return array<string, string|null>
     */
    public function getSocial(): array
    {
        $raw = SiteSetting::get('site_social');
        $data = $raw ? json_decode($raw, true) : [];

        return array_merge(self::DEFAULT_SOCIAL, is_array($data) ? $data : []);
    }

    /**
     * Get header navigation items, sorted by order.
     *
     * @return array<int, array<string, mixed>>
     */
    public function getNavHeader(): array
    {
        $raw = SiteSetting::get('navigation_header');
        $data = $raw ? json_decode($raw, true) : null;

        $items = is_array($data) ? $data : self::DEFAULT_NAV_HEADER;

        if (! is_array($data)) {
            foreach ($items as &$item) {
                if ($item['id'] === 'program') {
                    $item['children'] = array_map(fn (array $unit, int $index) => [
                        'id' => 'unit-'.$unit['npsn'],
                        'label' => $unit['name'],
                        'href' => $unit['url'],
                        'type' => 'external',
                        'visible' => true,
                        'order' => $index,
                    ], config('ypab.units'), array_keys(config('ypab.units')));
                    break;
                }
            }
            unset($item);
        }

        return $this->sortNavItemsRecursively($items);
    }

    /**
     * @param  array<int, array<string, mixed>>  $items
     * @return array<int, array<string, mixed>>
     */
    private function sortNavItemsRecursively(array $items): array
    {
        usort($items, fn ($a, $b) => ($a['order'] ?? 0) <=> ($b['order'] ?? 0));

        foreach ($items as &$item) {
            if (isset($item['children']) && is_array($item['children']) && $item['children'] !== []) {
                $item['children'] = $this->sortNavItemsRecursively($item['children']);
            }
        }

        return $items;
    }

    /**
     * Get footer navigation groups.
     *
     * @return array<int, array<string, mixed>>
     */
    public function getNavFooter(): array
    {
        $raw = SiteSetting::get('navigation_footer');
        $data = $raw ? json_decode($raw, true) : null;

        return is_array($data) ? $data : self::DEFAULT_NAV_FOOTER;
    }

    /**
     * Get section preferences with defaults merged in.
     *
     * @return array<string, array<string, mixed>>
     */
    public function getSectionPreferences(): array
    {
        $raw = SiteSetting::get('section_preferences');
        $data = $raw ? json_decode($raw, true) : [];

        if (! is_array($data)) {
            return self::DEFAULT_SECTIONS;
        }

        $merged = self::DEFAULT_SECTIONS;
        foreach ($data as $key => $value) {
            if (isset($merged[$key]) && is_array($value)) {
                $merged[$key] = array_merge($merged[$key], $value);
            }
        }

        return $merged;
    }

    /**
     * Get hero content with defaults.
     *
     * @return array<string, mixed>
     */
    public function getHeroContent(): array
    {
        $raw = SiteSetting::get('welcome_hero');
        $data = $raw ? json_decode($raw, true) : [];

        $hero = is_array($data) && ! empty($data)
            ? array_merge(self::DEFAULT_HERO, $data)
            : self::DEFAULT_HERO;

        $bgPath = SiteSetting::get('site_hero_bg_image');
        $sidePath = SiteSetting::get('site_hero_side_image');

        $hero['bg_image_url'] = $bgPath ? Storage::disk('public')->url($bgPath) : null;
        $hero['side_image_url'] = $sidePath ? Storage::disk('public')->url($sidePath) : null;

        return $hero;
    }

    /**
     * Get about content with defaults.
     *
     * @return array<string, mixed>
     */
    public function getAboutContent(): array
    {
        $raw = SiteSetting::get('welcome_about');
        $data = $raw ? json_decode($raw, true) : [];

        $about = is_array($data) && ! empty($data) ? array_merge(self::DEFAULT_ABOUT, $data) : self::DEFAULT_ABOUT;

        $mascotPath = SiteSetting::get('site_about_mascot_image');
        $about['mascot_image_url'] = $mascotPath ? Storage::disk('public')->url($mascotPath) : null;
        $about['plain_content'] = trim(html_entity_decode(strip_tags(
            str_replace('</p>', "</p>\n\n", $about['content'] ?? ''),
        ), ENT_QUOTES | ENT_HTML5, 'UTF-8'));

        return $about;
    }

    /**
     * Get CTA banner content with defaults.
     *
     * @return array<string, string|null>
     */
    public function getCtaContent(): array
    {
        $raw = SiteSetting::get('welcome_cta');
        $data = $raw ? json_decode($raw, true) : [];

        $cta = is_array($data) && ! empty($data)
            ? array_merge(self::DEFAULT_CTA, $data)
            : self::DEFAULT_CTA;

        $imagePath = SiteSetting::get('site_cta_image');
        $cta['image_url'] = $imagePath ? Storage::disk('public')->url($imagePath) : null;

        return $cta;
    }

    /**
     * Resolve page meta for a given page key, with placeholder replacement.
     *
     * @return array<string, string|null>
     */
    public function resolvePageMeta(string $pageKey, string $siteName, ?string $tagline): array
    {
        $raw = SiteSetting::get("page_meta:{$pageKey}");
        $data = $raw ? json_decode($raw, true) : null;

        $defaults = self::DEFAULT_PAGE_META[$pageKey] ?? ['title' => '{site_name}', 'description' => null];
        $meta = is_array($data) ? $data : $defaults;

        $replacements = ['{site_name}' => $siteName, '{tagline}' => $tagline ?? ''];

        return [
            'title' => str_replace(array_keys($replacements), array_values($replacements), $meta['title'] ?? '{site_name}'),
            'description' => isset($meta['description']) && $meta['description'] !== null
                ? str_replace(array_keys($replacements), array_values($replacements), $meta['description'])
                : null,
        ];
    }

    /**
     * Get all known page meta entries for the admin page meta editor.
     *
     * @return array<int, array<string, string|null>>
     */
    public function getAllPageMeta(): array
    {
        $pages = [
            ['key' => 'welcome', 'label' => 'Beranda'],
            ['key' => 'articles/index', 'label' => 'Berita'],
            ['key' => 'announcements/index', 'label' => 'Pengumuman'],
            ['key' => 'achievements/index', 'label' => 'Prestasi'],
            ['key' => 'extracurriculars/index', 'label' => 'Ekstrakurikuler'],
            ['key' => 'organization/index', 'label' => 'Organisasi'],
            ['key' => 'gallery/index', 'label' => 'Galeri'],
        ];

        return array_map(function (array $page) {
            $raw = SiteSetting::get("page_meta:{$page['key']}");
            $data = $raw ? json_decode($raw, true) : null;
            $defaults = self::DEFAULT_PAGE_META[$page['key']] ?? ['title' => '{site_name}', 'description' => null];
            $meta = is_array($data) ? $data : $defaults;

            return [
                'key' => $page['key'],
                'label' => $page['label'],
                'title' => $meta['title'] ?? $defaults['title'],
                'description' => $meta['description'] ?? $defaults['description'],
            ];
        }, $pages);
    }

    /**
     * Clear the composite config cache. Call after any setting group is saved.
     */
    public function clearCache(): void
    {
        Cache::forget(self::CACHE_KEY);
    }
}
