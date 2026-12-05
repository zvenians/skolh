<?php

use App\Models\SiteSetting;
use App\Models\User;
use App\Services\SiteConfigService;
use Database\Seeders\YpabBrandingSeeder;
use Inertia\Testing\AssertableInertia as Assert;

it('publishes the foundation homepage with its registered school units', function () {
    $this->withoutVite();
    User::factory()->create();

    $this->get('/')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('welcome', false)
        ->where('activeTheme', 'ypab')
        ->where('siteConfig.identity.name', 'Yayasan Pendidikan Advent Balikpapan')
        ->has('siteConfig.units', 3)
        ->where('siteConfig.units.0.npsn', '30402838')
        ->has('articles', 0)
        ->has('announcements', 0));
});

it('keeps edited identity and theme when branding is seeded again', function () {
    $this->seed(YpabBrandingSeeder::class);
    SiteSetting::set('site_identity', json_encode(['name' => 'Identitas dari CMS']));
    SiteSetting::set('active_theme', 'modern-blue');

    $this->seed(YpabBrandingSeeder::class);

    expect(app(SiteConfigService::class)->getIdentity()['name'])->toBe('Identitas dari CMS')
        ->and(SiteSetting::get('active_theme'))->toBe('modern-blue')
        ->and(SiteSetting::query()->where('key', 'site_identity')->count())->toBe(1);
});
