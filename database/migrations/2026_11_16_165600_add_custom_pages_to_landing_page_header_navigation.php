<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (!Schema::hasTable('landing_page_settings') || !Schema::hasTable('landing_page_custom_pages')) {
            return;
        }

        $settings = DB::table('landing_page_settings')->get();
        if ($settings->isEmpty()) {
            return;
        }

        $customPages = DB::table('landing_page_custom_pages')
            ->orderBy('sort_order', 'asc')
            ->orderBy('id', 'asc')
            ->get();

        if ($customPages->isEmpty()) {
            return;
        }

        $navigations = [];
        foreach ($customPages as $page) {
            $navigations[] = [
                'text' => $page->title,
                'type' => 'page',
                'url' => $page->slug,
                'open_in_new_tab' => false,
                'page_id' => $page->slug,
            ];
        }

        foreach ($settings as $setting) {
            $rawConfig = $setting->config_sections;
            if (is_string($rawConfig)) {
                $configSections = json_decode($rawConfig, true);
            } elseif (is_object($rawConfig)) {
                $configSections = json_decode(json_encode($rawConfig), true);
            } elseif (is_array($rawConfig)) {
                $configSections = $rawConfig;
            } else {
                $configSections = null;
            }

            $needsUpdate = false;

            if (!is_array($configSections)) {
                $configSections = [
                    'sections' => [
                        [
                            'key' => 'header',
                            'navigation' => $navigations,
                        ]
                    ]
                ];
                $needsUpdate = true;
            } else {
                if (!isset($configSections['sections']) || !is_array($configSections['sections'])) {
                    $configSections['sections'] = [];
                }

                $headerFound = false;

                foreach ($configSections['sections'] as $index => $section) {
                    if (isset($section['key']) && $section['key'] === 'header') {
                        $headerFound = true;
                        $existingNav = $section['navigation'] ?? null;

                        if (!is_array($existingNav) || empty($existingNav)) {
                            $configSections['sections'][$index]['navigation'] = $navigations;
                            $needsUpdate = true;
                        }
                        break;
                    }
                }

                if (!$headerFound) {
                    $configSections['sections'][] = [
                        'key' => 'header',
                        'navigation' => $navigations,
                    ];
                    $needsUpdate = true;
                }
            }

            if ($needsUpdate) {
                DB::table('landing_page_settings')
                    ->where('id', $setting->id)
                    ->update([
                        'config_sections' => json_encode($configSections),
                        'updated_at' => now(),
                    ]);
            }
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // No reverse operation needed for navigation backfill
    }
};
