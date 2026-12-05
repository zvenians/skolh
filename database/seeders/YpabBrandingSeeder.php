<?php

namespace Database\Seeders;

use App\Models\SiteSetting;
use App\Services\SiteConfigService;
use App\Services\ThemeRegistryService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Cache;

class YpabBrandingSeeder extends Seeder
{
    public function run(): void
    {
        $config = app(SiteConfigService::class);
        $settings = [
            'active_theme' => 'ypab',
            'site_identity' => json_encode($config->getIdentity(), JSON_THROW_ON_ERROR),
            'welcome_hero' => json_encode($config->getHeroContent(), JSON_THROW_ON_ERROR),
            'welcome_about' => json_encode($config->getAboutContent(), JSON_THROW_ON_ERROR),
            'welcome_cta' => json_encode($config->getCtaContent(), JSON_THROW_ON_ERROR),
        ];

        foreach ($settings as $key => $value) {
            SiteSetting::firstOrCreate(['key' => $key], ['value' => $value]);
            Cache::forget("site_setting:{$key}");
        }

        $config->clearCache();
        app(ThemeRegistryService::class)->clearCache();
    }
}
