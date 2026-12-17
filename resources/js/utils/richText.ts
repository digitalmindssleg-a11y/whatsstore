/**
 * Checks whether an HTML string from a rich-text editor contains meaningful content
 * (ignoring empty tags such as `<p><br></p>` or `&nbsp;`).
 */
export function hasRichTextContent(html?: string | null): boolean {
  if (!html || typeof html !== 'string') {
    return false;
  }

  const strippedText = html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .trim();

  if (strippedText.length > 0) {
    return true;
  }

  return /<(img|table|iframe|video|svg|hr)\b/i.test(html);
}

export type ProductInfoTabId = 'description' | 'specifications' | 'details';

export interface ProductInfoTab {
  id: ProductInfoTabId;
  label: string;
}

/**
 * Returns only the product information tabs that actually have content.
 */
export function getProductInfoTabs(product: {
  description?: string | null;
  specifications?: string | null;
  details?: string | null;
  customFields?: { name: string; value: string }[] | null;
}): ProductInfoTab[] {
  const tabs: ProductInfoTab[] = [];

  if (hasRichTextContent(product.description)) {
    tabs.push({ id: 'description', label: 'Description' });
  }

  const hasCustomFields = Array.isArray(product.customFields) && product.customFields.length > 0;
  if (hasRichTextContent(product.specifications) || hasCustomFields) {
    tabs.push({ id: 'specifications', label: 'Specifications' });
  }

  if (hasRichTextContent(product.details)) {
    tabs.push({ id: 'details', label: 'Additional Details' });
  }

  return tabs;
}

/**
 * Shared Tailwind classes for safely rendering rich HTML content inside product modals
 * without horizontal overflow, broken long strings, or unstyled lists/tables.
 */
export const RICH_TEXT_CLASS =
  'break-words [overflow-wrap:anywhere] max-w-full [&_p]:mb-2 [&_p:last-child]:mb-0 [&_ul]:list-disc [&_ul]:ps-5 [&_ul]:mb-2 [&_ul_ul]:list-[circle] [&_ul_ul]:mt-1 [&_ol]:list-decimal [&_ol]:ps-5 [&_ol]:mb-2 [&_li]:mb-1 [&_a]:underline [&_a]:break-all [&_img]:max-w-full [&_img]:h-auto [&_img]:rounded [&_pre]:overflow-x-auto [&_pre]:max-w-full [&_pre]:p-2 [&_pre]:rounded [&_table]:w-full [&_table]:block [&_table]:overflow-x-auto [&_table]:border-collapse [&_th]:border [&_th]:px-2 [&_th]:py-1 [&_td]:border [&_td]:px-2 [&_td]:py-1 [&_h1]:font-bold [&_h2]:font-bold [&_h3]:font-semibold';

/**
 * Fixed consistent height with bounded vertical scroll for tab content panels
 * so switching tabs never resizes or jumps the modal regardless of content length.
 */
export const TAB_PANEL_SCROLL_CLASS =
  'h-52 sm:h-60 md:h-64 overflow-y-auto overflow-x-hidden overscroll-contain [scrollbar-width:thin]';
