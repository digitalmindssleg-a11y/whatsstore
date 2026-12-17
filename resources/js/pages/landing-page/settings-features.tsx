import React from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Layout, Type, Palette, Image, Plus, Trash2, Star } from 'lucide-react';
import MediaPicker from '@/components/MediaPicker';
import { useBrand } from '@/contexts/BrandContext';
import { THEME_COLORS } from '@/hooks/use-appearance';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getImagePath } from '@/utils/helpers';

export default function FeaturesSection({ data, setData, errors, handleInputChange, getSectionData, updateSectionData, updateSectionVisibility, t = (key) => key }) {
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
    if (!path) return '';
    if (path.startsWith('http')) return path;
    if (path.startsWith('/screenshots/')) {
      const base = (typeof window !== 'undefined' && (window as any).appSettings?.imageUrl) ? (window as any).appSettings.imageUrl : '';
      return `${base}${path}`;
    }
    return getImagePath(path);
  };
  return (
    <div className="space-y-6">
      {/* Features Layout Subsection */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-100 dark:border-gray-700/50 sm:border-0 sm:pb-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg shrink-0">
              <Layout className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t("Features Layout")}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">{t("Configure features section layout and columns")}</p>
            </div>
          </div>
          <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 dark:border-gray-700/50">
            <Label htmlFor="features_section_toggle" className="text-sm cursor-pointer">{t("Enable Section")}</Label>
            <Switch
              id="features_section_toggle"
              checked={data.config_sections?.section_visibility?.features !== false}
              onCheckedChange={(checked) => updateSectionVisibility('features', checked)}
            />
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <Label htmlFor="features_layout">{t("Layout Style")}</Label>
            <Select
              value={getSectionData('features').layout || 'grid'}
              onValueChange={(val) => updateSectionData('features', { layout: val })}
            >
              <SelectTrigger id="features_layout" className="cursor-pointer">
                <SelectValue placeholder={t("Select layout")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ecosystem" className="cursor-pointer">{t("Ecosystem Hub")}</SelectItem>
                <SelectItem value="grid" className="cursor-pointer">{t("Grid")}</SelectItem>
                <SelectItem value="list" className="cursor-pointer">{t("List")}</SelectItem>
                <SelectItem value="cards" className="cursor-pointer">{t("Cards")}</SelectItem>
                <SelectItem value="alternating" className="cursor-pointer">{t("Alternating")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {['cards','grid'].includes(getSectionData('features').layout) && (
            <div className="space-y-3">
              <Label htmlFor="features_columns">{t("Columns")}</Label>
              <Select
                value={String(getSectionData('features').columns || 3)}
                onValueChange={(val) => updateSectionData('features', { columns: parseInt(val) })}
              >
                <SelectTrigger id="features_columns" className="cursor-pointer">
                  <SelectValue placeholder={t("Select columns")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1" className="cursor-pointer">{t("1 Column")}</SelectItem>
                  <SelectItem value="2" className="cursor-pointer">{t("2 Columns")}</SelectItem>
                  <SelectItem value="3" className="cursor-pointer">{t("3 Columns")}</SelectItem>
                  <SelectItem value="4" className="cursor-pointer">{t("4 Columns")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
      </div>

      {/* Features Content Subsection */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg shrink-0">
            <Type className="h-5 w-5 text-green-600 dark:text-green-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t("Features Content")}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">{t("Features section title and description")}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div className="space-y-3">
            <Label htmlFor="features_title">{t("Features Title")}</Label>
            <Input
              id="features_title"
              name="features_title"
              value={getSectionData('features').title || ''}
              onChange={(e) => updateSectionData('features', { title: e.target.value })}
              placeholder="Features section title"
              className="dark:bg-gray-900 dark:border-gray-700"
            />
            {errors.features_title && (
              <p className="text-red-600 text-sm">{errors.features_title}</p>
            )}
          </div>
          
          <div className="space-y-3">
            <Label htmlFor="features_description">{t("Features Description")}</Label>
            <Textarea
              id="features_description"
              name="features_description"
              value={getSectionData('features').description || ''}
              onChange={(e) => updateSectionData('features', { description: e.target.value })}
              placeholder={t("Description text for features section")}
              rows={3}
              className="dark:bg-gray-900 dark:border-gray-700 resize-none"
            />
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="features_show_icons" className="cursor-pointer">{t("Show Icons")}</Label>
              <Switch
                id="features_show_icons"
                name="features_show_icons"
                checked={getSectionData('features').show_icons !== false}
                onCheckedChange={(checked) => updateSectionData('features', { show_icons: checked })}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              {t("Display icons with features")}
            </p>
          </div>
        </div>
      </div>

      {/* Features Style Subsection */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg shrink-0">
            <Palette className="h-5 w-5 text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t("Features Style")}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">{t("Configure section image (background variants are managed globally in General)")}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div className="space-y-3">
            <MediaPicker
              label={t("Section Image")}
              value={getDisplayUrl(getSectionData('features').image || '')}
              onChange={(value) => {
                updateSectionData('features', { image: convertToRelativePath(value) });
              }}
              placeholder={t("Select features section image...")}
            />
          </div>
        </div>
      </div>

      {/* Feature Boxes Subsection */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg shrink-0">
            <Star className="h-5 w-5 text-orange-600 dark:text-orange-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t("Feature Boxes")}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">{t("Individual feature items with icons")}</p>
          </div>
        </div>
        
        <div className="space-y-4">
          {(getSectionData('features').features_list || []).map((feature, index) => (
            <div key={index} className="bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                  <span className="w-6 h-6 bg-orange-100 dark:bg-orange-900/40 text-orange-600 dark:text-orange-400 rounded-full flex items-center justify-center text-xs font-bold shrink-0">{index + 1}</span>
                  {t("Feature")} {index + 1}
                </h4>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="text-gray-500 shrink-0"
                  onClick={() => {
                    const newFeatures = (getSectionData('features').features_list || []).filter((_, i) => i !== index);
                    updateSectionData('features', { features_list: newFeatures });
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-3">
                  <Label htmlFor={`feature_${index}_title`}>{t("Title")}</Label>
                  <Input
                    id={`feature_${index}_title`}
                    value={feature.title || ''}
                    onChange={(e) => {
                      const newFeatures = [...(getSectionData('features').features_list || [])];
                      newFeatures[index] = { ...newFeatures[index], title: e.target.value };
                      updateSectionData('features', { features_list: newFeatures });
                    }}
                    placeholder="Feature title"
                    className="dark:bg-gray-900 dark:border-gray-700"
                  />
                </div>
                
                <div className="space-y-3">
                  <Label htmlFor={`feature_${index}_icon`}>{t("Icon")}</Label>
                  <Select
                    value={feature.icon || 'users'}
                    onValueChange={(val) => {
                      const newFeatures = [...(getSectionData('features').features_list || [])];
                      newFeatures[index] = { ...newFeatures[index], icon: val };
                      updateSectionData('features', { features_list: newFeatures });
                    }}
                  >
                    <SelectTrigger id={`feature_${index}_icon`} className="cursor-pointer">
                      <SelectValue placeholder={t("Select icon")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="message-circle" className="cursor-pointer">{t("Message / WhatsApp")}</SelectItem>
                      <SelectItem value="store" className="cursor-pointer">{t("Store / Multi-Store")}</SelectItem>
                      <SelectItem value="shopping-bag" className="cursor-pointer">{t("Shopping Bag / Storefront")}</SelectItem>
                      <SelectItem value="package" className="cursor-pointer">{t("Package / Products & Stock")}</SelectItem>
                      <SelectItem value="credit-card" className="cursor-pointer">{t("Credit Card / Payments")}</SelectItem>
                      <SelectItem value="palette" className="cursor-pointer">{t("Palette / Themes")}</SelectItem>
                      <SelectItem value="users" className="cursor-pointer">{t("Users / Team")}</SelectItem>
                      <SelectItem value="dollar-sign" className="cursor-pointer">{t("Dollar / Pricing & Revenue")}</SelectItem>
                      <SelectItem value="clock" className="cursor-pointer">{t("Clock / Fast Orders")}</SelectItem>
                      <SelectItem value="calendar" className="cursor-pointer">{t("Calendar / Schedule & Booking")}</SelectItem>
                      <SelectItem value="user-plus" className="cursor-pointer">{t("User Plus / Customers")}</SelectItem>
                      <SelectItem value="award" className="cursor-pointer">{t("Award / Quality")}</SelectItem>
                      <SelectItem value="briefcase" className="cursor-pointer">{t("Briefcase / Merchant Tools")}</SelectItem>
                      <SelectItem value="bar-chart-2" className="cursor-pointer">{t("Bar Chart / Analytics")}</SelectItem>
                      <SelectItem value="trending-up" className="cursor-pointer">{t("Trending Up")}</SelectItem>
                      <SelectItem value="shield" className="cursor-pointer">{t("Shield / Security")}</SelectItem>
                      <SelectItem value="shield-check" className="cursor-pointer">{t("Shield Check / Compliance")}</SelectItem>
                      <SelectItem value="sparkles" className="cursor-pointer">{t("Sparkles / Automation")}</SelectItem>
                      <SelectItem value="layers" className="cursor-pointer">{t("Layers / Modules")}</SelectItem>
                      <SelectItem value="activity" className="cursor-pointer">{t("Activity / Pulse")}</SelectItem>
                      <SelectItem value="cpu" className="cursor-pointer">{t("CPU / AI Engine")}</SelectItem>
                      <SelectItem value="file-text" className="cursor-pointer">{t("File Text / Documents")}</SelectItem>
                      <SelectItem value="check-circle" className="cursor-pointer">{t("Check Circle")}</SelectItem>
                      <SelectItem value="globe" className="cursor-pointer">{t("Globe")}</SelectItem>
                      <SelectItem value="star" className="cursor-pointer">{t("Star")}</SelectItem>
                      <SelectItem value="zap" className="cursor-pointer">{t("Zap")}</SelectItem>
                      <SelectItem value="lock" className="cursor-pointer">{t("Lock")}</SelectItem>
                      <SelectItem value="heart" className="cursor-pointer">{t("Heart")}</SelectItem>
                      <SelectItem value="smartphone" className="cursor-pointer">{t("Smartphone")}</SelectItem>
                      <SelectItem value="qr-code" className="cursor-pointer">{t("QR Code")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3 sm:col-span-2 lg:col-span-1">
                  <Label htmlFor={`feature_${index}_description`}>{t("Description")}</Label>
                  <Textarea
                    id={`feature_${index}_description`}
                    value={feature.description || ''}
                    onChange={(e) => {
                      const newFeatures = [...(getSectionData('features').features_list || [])];
                      newFeatures[index] = { ...newFeatures[index], description: e.target.value };
                      updateSectionData('features', { features_list: newFeatures });
                    }}
                    placeholder={t("Feature description")}
                    rows={3}
                    className="dark:bg-gray-900 dark:border-gray-700 resize-none"
                  />
                </div>
              </div>
            </div>
          ))}
          
          <Button
            type="button"
            variant="outline"
            className="w-full border-2"
            style={{ color: brandColor, borderColor: brandColor }}
            onClick={() => {
              const newFeatures = [...(getSectionData('features').features_list || []), { title: '', description: '', icon: 'qr-code' }];
              updateSectionData('features', { features_list: newFeatures });
            }}
          >
            <Plus className="h-4 w-4 mr-2" />
            {t('Add Feature Box')}
          </Button>
        </div>
      </div>
    </div>
  );
}