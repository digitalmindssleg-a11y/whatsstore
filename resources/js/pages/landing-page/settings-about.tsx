import React from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Layout, Type, Image, Users, BarChart3, Trash2, Plus } from 'lucide-react';
import MediaPicker from '@/components/MediaPicker';
import { useBrand } from '@/contexts/BrandContext';
import { THEME_COLORS } from '@/hooks/use-appearance';
import { getImagePath } from '@/utils/helpers';

export default function AboutSection({ data, setData, errors, handleInputChange, getSectionData, updateSectionData, updateSectionVisibility, t = (key) => key }) {
  const { themeColor, customColor } = useBrand();
  const brandColor = themeColor === 'custom' ? customColor : THEME_COLORS[themeColor as keyof typeof THEME_COLORS];

  // Helper function to convert full URL to relative path for database storage
  const convertToRelativePath = (url: string): string => {
    if (!url) return url;
    if (!url.startsWith('http')) return url;
    const storageIndex = url.indexOf('/storage/');
    return storageIndex !== -1 ? url.substring(storageIndex) : url;
  };

  // Helper function to convert relative path to full URL for display
  const getDisplayUrl = (path: string): string => {
    if (!path) return path;
    return getImagePath(path);
  };
  return (
    <div className="space-y-6">
      {/* About Layout Subsection */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-100 dark:border-gray-700/50 sm:border-0 sm:pb-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg shrink-0">
              <Layout className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t("About Layout")}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">{t("Configure about section layout and positioning")}</p>
            </div>
          </div>
          <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 dark:border-gray-700/50">
            <Label htmlFor="about_section_toggle" className="text-sm cursor-pointer">{t("Enable Section")}</Label>
            <Switch
              id="about_section_toggle"
              checked={data.config_sections?.section_visibility?.about !== false}
              onCheckedChange={(checked) => updateSectionVisibility('about', checked)}
            />
          </div>
        </div>

        <div className={`grid grid-cols-1 ${getSectionData('about').layout === 'centered' ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-4`}>
          <div className="space-y-3">
            <Label htmlFor="about_layout">{t("Layout Style")}</Label>
            <Select
              value={getSectionData('about').layout || 'image-right'}
              onValueChange={(val) => updateSectionData('about', { layout: val })}
            >
              <SelectTrigger id="about_layout" className="w-full">
                <SelectValue placeholder={t("Select layout")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="bento">{t("Modern Bento Grid")}</SelectItem>
                <SelectItem value="image-right">{t("Content Left, Image Right")}</SelectItem>
                <SelectItem value="image-left">{t("Image Left, Content Right")}</SelectItem>
                <SelectItem value="centered">{t("Centered Content")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {getSectionData('about').layout === 'centered' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="about_is_background" className="cursor-pointer font-medium">{t("Is Background")}</Label>
                <Switch
                  id="about_is_background"
                  name="about_is_background"
                  checked={Boolean(
                    getSectionData('about').is_background === true ||
                    getSectionData('about').image_position === 'background'
                  )}
                  onCheckedChange={(checked) =>
                    updateSectionData('about', {
                      is_background: checked,
                      image_position: checked ? 'background' : 'default',
                    })
                  }
                />
              </div>
              <p className="text-xs text-muted-foreground">
                {t("Display image as full background cover for centered content")}
              </p>
            </div>
          )}

          <div className="space-y-3">
            <Label htmlFor="about_badge_text">{t("Badge / Pill Text")}</Label>
            <Input
              id="about_badge_text"
              name="about_badge_text"
              value={getSectionData('about').badge_text || ''}
              onChange={(e) => updateSectionData('about', { badge_text: e.target.value })}
              placeholder={t("e.g. About Our Platform")}
              className="dark:bg-gray-900 dark:border-gray-700"
            />
          </div>
        </div>
      </div>

      {/* About Content Subsection */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg shrink-0">
            <Type className="h-5 w-5 text-green-600 dark:text-green-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t("About Content")}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">{t("About section title, description and story")}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div className="space-y-3">
            <Label htmlFor="about_title">{t("About Title")}</Label>
            <Input
              id="about_title"
              name="about_title"
              value={getSectionData('about').title || ''}
              onChange={(e) => updateSectionData('about', { title: e.target.value })}
              placeholder={t("e.g. Built to Empower Modern Merchants Everywhere")}
              className="dark:bg-gray-900 dark:border-gray-700"
            />
            {errors.about_title && (
              <p className="text-red-600 text-sm">{errors.about_title}</p>
            )}
          </div>

          <div className="space-y-3">
            <Label htmlFor="about_description">{t("About Description")}</Label>
            <Textarea
              id="about_description"
              name="about_description"
              value={getSectionData('about').description || ''}
              onChange={(e) => updateSectionData('about', { description: e.target.value })}
              placeholder={t("We believe selling online should be instant, flexible, and accessible without expensive setups.")}
              rows={4}
              className="dark:bg-gray-900 dark:border-gray-700 resize-none"
            />
            {errors.about_description && (
              <p className="text-red-600 text-sm">{errors.about_description}</p>
            )}
          </div>

          <div className="space-y-3">
            <Label htmlFor="about_story_title">{t("Story Title")}</Label>
            <Input
              id="about_story_title"
              name="about_story_title"
              value={getSectionData('about').story_title || ''}
              onChange={(e) => updateSectionData('about', { story_title: e.target.value })}
              placeholder={t("Revolutionizing Multi-Store E-commerce & WhatsApp Selling")}
              className="dark:bg-gray-900 dark:border-gray-700"
            />
          </div>

          <div className="space-y-3">
            <Label htmlFor="about_story_highlight">{t("Story Highlight / Tagline")}</Label>
            <Input
              id="about_story_highlight"
              name="about_story_highlight"
              value={getSectionData('about').story_highlight || ''}
              onChange={(e) => updateSectionData('about', { story_highlight: e.target.value })}
              placeholder={t("Over 15,000 stores launched across 50+ countries.")}
              className="dark:bg-gray-900 dark:border-gray-700"
            />
          </div>

          <div className="space-y-3">
            <Label htmlFor="about_story_content">{t("Story Content")}</Label>
            <Textarea
              id="about_story_content"
              name="about_story_content"
              value={getSectionData('about').story_content || ''}
              onChange={(e) => updateSectionData('about', { story_content: e.target.value })}
              placeholder={t("Founded by e-commerce pioneers and tech innovators, WhatsStore was created to eliminate the complexities of running multiple online shops. Today, thousands of merchants across 50+ countries trust WhatsStore to manage catalogs, accept global payments, and sell effortlessly on WhatsApp.")}
              rows={4}
              className="dark:bg-gray-900 dark:border-gray-700 resize-none"
            />
          </div>
        </div>
      </div>

      {/* About Image & Style Subsection */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg shrink-0">
            <Image className="h-5 w-5 text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t("About Image & Style")}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">{t("Images, colors and visual effects")}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <MediaPicker
              label={t("About Image")}
              value={getDisplayUrl(getSectionData('about').image || '')}
              onChange={(value) => {
                updateSectionData('about', { image: convertToRelativePath(value) });
              }}
              placeholder={t("Select about section image...")}
            />
          </div>

          <div className="space-y-3">
            <Label htmlFor="about_background_color">{t("Background Color")}</Label>
            <div className="flex gap-2">
              <Input
                id="about_background_color"
                name="about_background_color"
                type="color"
                value={getSectionData('about').background_color || '#f9fafb'}
                onChange={(e) => updateSectionData('about', { background_color: e.target.value })}
                className="w-16 h-10 p-1 cursor-pointer shrink-0"
              />
              <Input
                value={getSectionData('about').background_color || '#f9fafb'}
                onChange={(e) => updateSectionData('about', { background_color: e.target.value })}
                placeholder="#f9fafb"
                className="dark:bg-gray-900 dark:border-gray-700 flex-1 min-w-0"
              />
            </div>
          </div>

          <div className="space-y-3 sm:col-span-2 md:col-span-1">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="about_parallax" className="cursor-pointer">{t("Parallax Effect")}</Label>
              <Switch
                id="about_parallax"
                name="about_parallax"
                checked={getSectionData('about').parallax || false}
                onCheckedChange={(checked) => updateSectionData('about', { parallax: checked })}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              {t("Enable parallax scrolling effect")}
            </p>
          </div>
        </div>
      </div>

      {/* Image Section Subsection */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-pink-100 dark:bg-pink-900/30 rounded-lg shrink-0">
            <Image className="h-5 w-5 text-pink-600 dark:text-pink-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t("Image Section")}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">{t("Image overlay content and icons")}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <div className="space-y-3">
            <Label htmlFor="about_image_title">{t("Image Title")}</Label>
            <Input
              id="about_image_title"
              name="about_image_title"
              value={getSectionData('about').image_title || ''}
              onChange={(e) => updateSectionData('about', { image_title: e.target.value })}
              placeholder="Innovation Driven"
              className="dark:bg-gray-900 dark:border-gray-700"
            />
          </div>

          <div className="space-y-3">
            <Label htmlFor="about_image_subtitle">{t("Image Subtitle")}</Label>
            <Input
              id="about_image_subtitle"
              name="about_image_subtitle"
              value={getSectionData('about').image_subtitle || ''}
              onChange={(e) => updateSectionData('about', { image_subtitle: e.target.value })}
              placeholder="Building the future of social commerce"
              className="dark:bg-gray-900 dark:border-gray-700"
            />
          </div>

          <div className="space-y-3 sm:col-span-2 md:col-span-1">
            <Label htmlFor="about_image_icon">{t("Image Icon")}</Label>
            <Input
              id="about_image_icon"
              name="about_image_icon"
              value={getSectionData('about').image_icon || ''}
              onChange={(e) => updateSectionData('about', { image_icon: e.target.value })}
              placeholder="🛍️"
              maxLength={5}
              className="dark:bg-gray-900 dark:border-gray-700"
            />
          </div>
        </div>
      </div>

      {/* About Statistics Subsection */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg shrink-0">
            <BarChart3 className="h-5 w-5 text-orange-600 dark:text-orange-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t("About Statistics")}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">{t("Key metrics and achievements")}</p>
          </div>
        </div>

        <div className="space-y-4">
          {(() => {
            const normalizeStatColor = (val?: string): string => {
              if (!val) return brandColor || '#3b82f6';
              const colorMap: Record<string, string> = {
                blue: '#3b82f6',
                green: '#10b981',
                purple: '#8b5cf6',
                orange: '#f59e0b',
                red: '#ef4444',
                yellow: '#eab308',
                cyan: '#06b6d4',
                indigo: '#6366f1',
                pink: '#ec4899',
                emerald: '#10b77f',
              };
              const key = val.trim().toLowerCase();
              return colorMap[key] || val;
            };

            return (getSectionData('about').stats || []).map((stat, index) => {
              const activeStatColor = normalizeStatColor(stat.color);
              return (
                <div key={index} className="bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-xl p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                      <span
                        className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 shadow-xs"
                        style={{ backgroundColor: activeStatColor }}
                      >
                        {index + 1}
                      </span>
                      {t("Statistic")} {index + 1}
                    </h4>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="text-gray-500 shrink-0"
                      onClick={() => {
                        const newStats = (getSectionData('about').stats || []).filter((_, i) => i !== index);
                        updateSectionData('about', { stats: newStats });
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-3">
                      <Label htmlFor={`about_stat_${index}_value`}>{t("Value")}</Label>
                      <Input
                        id={`about_stat_${index}_value`}
                        value={stat.value || ''}
                        onChange={(e) => {
                          const newStats = [...(getSectionData('about').stats || [])];
                          newStats[index] = { ...newStats[index], value: e.target.value };
                          updateSectionData('about', { stats: newStats });
                        }}
                        placeholder={t("15K+")}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>
                    <div className="space-y-3">
                      <Label htmlFor={`about_stat_${index}_label`}>{t("Label")}</Label>
                      <Input
                        id={`about_stat_${index}_label`}
                        value={stat.label || ''}
                        onChange={(e) => {
                          const newStats = [...(getSectionData('about').stats || [])];
                          newStats[index] = { ...newStats[index], label: e.target.value };
                          updateSectionData('about', { stats: newStats });
                        }}
                        placeholder={t("Active Stores")}
                        className="dark:bg-gray-900 dark:border-gray-700"
                      />
                    </div>
                    <div className="space-y-3">
                      <Label htmlFor={`about_stat_${index}_color`}>{t("Color")}</Label>
                      <div className="flex gap-2">
                        <Input
                          id={`about_stat_${index}_color`}
                          type="color"
                          value={activeStatColor.startsWith('#') && activeStatColor.length === 7 ? activeStatColor : '#3b82f6'}
                          onChange={(e) => {
                            const newStats = [...(getSectionData('about').stats || [])];
                            newStats[index] = { ...newStats[index], color: e.target.value };
                            updateSectionData('about', { stats: newStats });
                          }}
                          className="w-16 h-10 p-1 cursor-pointer shrink-0"
                        />
                        <Input
                          value={stat.color || activeStatColor}
                          onChange={(e) => {
                            const newStats = [...(getSectionData('about').stats || [])];
                            newStats[index] = { ...newStats[index], color: e.target.value };
                            updateSectionData('about', { stats: newStats });
                          }}
                          placeholder="#3b82f6"
                          className="dark:bg-gray-900 dark:border-gray-700 flex-1 min-w-0"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            });
          })()}

          <Button
            type="button"
            variant="outline"
            className="w-full border-2"
            style={{ color: brandColor, borderColor: brandColor }}
            onClick={() => {
              const newStats = [...(getSectionData('about').stats || []), { value: '', label: '', color: 'blue' }];
              updateSectionData('about', { stats: newStats });
            }}
          >
            <Plus className="h-4 w-4 mr-2" />
            {t('Add Statistic')}
          </Button>
        </div>
      </div>

      {/* About Values Subsection */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-teal-100 dark:bg-teal-900/30 rounded-lg shrink-0">
            <Users className="h-5 w-5 text-teal-600 dark:text-teal-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t("About Values")}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">{t("Company values and mission statements")}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 pb-6 border-b border-gray-100 dark:border-gray-700/50">
          <div className="space-y-3">
            <Label htmlFor="about_values_title">{t("Values Header Title")}</Label>
            <Input
              id="about_values_title"
              name="about_values_title"
              value={getSectionData('about').values_title || ''}
              onChange={(e) => updateSectionData('about', { values_title: e.target.value })}
              placeholder={t("Our Core Principles")}
              className="dark:bg-gray-900 dark:border-gray-700"
            />
          </div>

          <div className="space-y-3">
            <Label htmlFor="about_values_subtitle">{t("Values Header Subtitle")}</Label>
            <Input
              id="about_values_subtitle"
              name="about_values_subtitle"
              value={getSectionData('about').values_subtitle || ''}
              onChange={(e) => updateSectionData('about', { values_subtitle: e.target.value })}
              placeholder={t("The guiding foundations shaping everything we deliver.")}
              className="dark:bg-gray-900 dark:border-gray-700"
            />
          </div>
        </div>

        <div className="space-y-4">
          {(getSectionData('about').values || []).map((value, index) => {
            const activeValueColor = value.color || brandColor || '#10b77f';

            return (
              <div key={index} className="bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                    <span
                      className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 shadow-xs"
                      style={{ backgroundColor: activeValueColor.startsWith('#') ? activeValueColor : brandColor }}
                    >
                      {index + 1}
                    </span>
                    {t("Value")} {index + 1}
                  </h4>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="text-gray-500 shrink-0 h-8 px-2.5"
                    onClick={() => {
                      const newValues = (getSectionData('about').values || []).filter((_, i) => i !== index);
                      updateSectionData('about', { values: newValues });
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="space-y-3">
                    <Label htmlFor={`about_value_${index}_title`}>{t("Title")}</Label>
                    <Input
                      id={`about_value_${index}_title`}
                      value={value.title || ''}
                      onChange={(e) => {
                        const newValues = [...(getSectionData('about').values || [])];
                        newValues[index] = { ...newValues[index], title: e.target.value };
                        updateSectionData('about', { values: newValues });
                      }}
                      placeholder="Our Mission"
                      className="dark:bg-gray-900 dark:border-gray-700"
                    />
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor={`about_value_${index}_icon`}>{t("Icon")}</Label>
                    <Select
                      value={value.icon || 'target'}
                      onValueChange={(val) => {
                        const newValues = [...(getSectionData('about').values || [])];
                        newValues[index] = { ...newValues[index], icon: val };
                        updateSectionData('about', { values: newValues });
                      }}
                    >
                      <SelectTrigger id={`about_value_${index}_icon`} className="w-full">
                        <SelectValue placeholder={t("Select icon")} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="target">{t("Target")}</SelectItem>
                        <SelectItem value="heart">{t("Heart")}</SelectItem>
                        <SelectItem value="award">{t("Award")}</SelectItem>
                        <SelectItem value="lightbulb">{t("Lightbulb")}</SelectItem>
                        <SelectItem value="star">{t("Star")}</SelectItem>
                        <SelectItem value="shield">{t("Shield")}</SelectItem>
                        <SelectItem value="users">{t("Users")}</SelectItem>
                        <SelectItem value="zap">{t("Zap")}</SelectItem>
                        <SelectItem value="sparkles">{t("Sparkles")}</SelectItem>
                        <SelectItem value="trending-up">{t("Trending Up")}</SelectItem>
                        <SelectItem value="globe">{t("Globe")}</SelectItem>
                        <SelectItem value="briefcase">{t("Briefcase")}</SelectItem>
                        <SelectItem value="shopping-bag">{t("Shopping Bag")}</SelectItem>
                        <SelectItem value="store">{t("Store")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor={`about_value_${index}_color`}>{t("Color")}</Label>
                    <div className="flex gap-2">
                      <Input
                        id={`about_value_${index}_color`}
                        type="color"
                        value={activeValueColor.startsWith('#') && activeValueColor.length === 7 ? activeValueColor : '#10b77f'}
                        onChange={(e) => {
                          const newValues = [...(getSectionData('about').values || [])];
                          newValues[index] = { ...newValues[index], color: e.target.value };
                          updateSectionData('about', { values: newValues });
                        }}
                        className="w-16 h-10 p-1 cursor-pointer shrink-0"
                      />
                      <Input
                        value={value.color || activeValueColor}
                        onChange={(e) => {
                          const newValues = [...(getSectionData('about').values || [])];
                          newValues[index] = { ...newValues[index], color: e.target.value };
                          updateSectionData('about', { values: newValues });
                        }}
                        placeholder="#10b77f"
                        className="dark:bg-gray-900 dark:border-gray-700 flex-1 min-w-0"
                      />
                    </div>
                  </div>

                  <div className="space-y-3 sm:col-span-2 lg:col-span-1">
                    <Label htmlFor={`about_value_${index}_description`}>{t("Description")}</Label>
                    <Textarea
                      id={`about_value_${index}_description`}
                      value={value.description || ''}
                      onChange={(e) => {
                        const newValues = [...(getSectionData('about').values || [])];
                        newValues[index] = { ...newValues[index], description: e.target.value };
                        updateSectionData('about', { values: newValues });
                      }}
                      placeholder="To empower entrepreneurs with smart, scalable multi-store solutions..."
                      rows={2}
                      className="dark:bg-gray-900 dark:border-gray-700 resize-none"
                    />
                  </div>
                </div>
              </div>
            );
          })}

          <Button
            type="button"
            variant="outline"
            className="w-full border-2"
            style={{ color: brandColor, borderColor: brandColor }}
            onClick={() => {
              const newValues = [...(getSectionData('about').values || []), { title: '', description: '', icon: 'target' }];
              updateSectionData('about', { values: newValues });
            }}
          >
            <Plus className="h-4 w-4 mr-2" />
            {t('Add Value')}
          </Button>
        </div>
      </div>
    </div>
  );
}