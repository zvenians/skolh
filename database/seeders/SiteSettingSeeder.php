<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class SiteSettingSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(YpabBrandingSeeder::class);
    }
}
