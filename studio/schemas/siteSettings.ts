import { defineField, defineType } from 'sanity';

/**
 * 站点设置（单例）：页眉 / 页尾的文字与显示项集中在这里维护。
 * 文档 ID 固定为 siteSettings，Studio 结构里只出现一个编辑入口。
 * 前端每个字段都有默认值兜底，没填时保持原有外观。
 */
export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  fields: [
    // ---------------- Header ----------------
    defineField({ name: 'showTopbar', title: 'Show top bar', type: 'boolean', initialValue: true }),
    defineField({ name: 'tagline', title: 'Top bar tagline', type: 'string', description: 'Left side of the thin bar above the header.' }),
    defineField({ name: 'topEmail', title: 'Top bar email', type: 'string' }),
    defineField({ name: 'topPhone', title: 'Top bar phone', type: 'string' }),
    defineField({ name: 'brandFirst', title: 'Brand text (first part)', type: 'string', description: 'e.g. TP — the bold part before the accent.' }),
    defineField({ name: 'brandAccent', title: 'Brand text (accent part)', type: 'string', description: 'e.g. -IPC — shown in the accent colour.' }),
    defineField({ name: 'navCtaLabel', title: 'Header CTA button text', type: 'string', description: 'The Get a quote button in the navigation.' }),
    defineField({ name: 'showLanguageSwitcher', title: 'Show language switcher', type: 'boolean', initialValue: true }),
    defineField({
      name: 'navLinks', title: 'Navigation links', type: 'array',
      of: [{ type: 'object', name: 'navLink', fields: [
        defineField({ name: 'label', title: 'Label', type: 'string' }),
        defineField({ name: 'href', title: 'URL', type: 'string', description: 'e.g. /products/' }),
      ]}],
      description: 'Leave empty to use the default navigation (Home / Products / Solutions / Downloads / Insights / FAQ / Contact).',
    }),

    // ---------------- Footer ----------------
    defineField({ name: 'footerDescription', title: 'Footer description', type: 'text', rows: 3 }),
    defineField({ name: 'footerProductsTitle', title: 'Products column title', type: 'string' }),
    defineField({
      name: 'footerProductsLinks', title: 'Products column links', type: 'array',
      of: [{ type: 'object', name: 'footerLink', fields: [
        defineField({ name: 'label', title: 'Label', type: 'string' }),
        defineField({ name: 'href', title: 'URL', type: 'string' }),
      ]}],
    }),
    defineField({ name: 'footerResourcesTitle', title: 'Resources column title', type: 'string' }),
    defineField({
      name: 'footerResourcesLinks', title: 'Resources column links', type: 'array',
      of: [{ type: 'object', name: 'footerLink', fields: [
        defineField({ name: 'label', title: 'Label', type: 'string' }),
        defineField({ name: 'href', title: 'URL', type: 'string' }),
      ]}],
    }),
    defineField({ name: 'footerContactTitle', title: 'Contact column title', type: 'string' }),
    defineField({ name: 'footerAddress', title: 'Address', type: 'text', rows: 3 }),
    defineField({ name: 'footerEmail', title: 'Email', type: 'string' }),
    defineField({ name: 'footerPhone', title: 'Phone', type: 'string' }),
    defineField({ name: 'footerImText', title: 'IM line (WhatsApp / Skype …)', type: 'string' }),
    defineField({ name: 'footerCompany', title: 'Copyright company name', type: 'string' }),
    defineField({ name: 'footerRights', title: 'Copyright tail text', type: 'string' }),
    defineField({ name: 'showBuiltWith', title: 'Show "Built with Astro · Content:" line', type: 'boolean', initialValue: true }),
  ],
  preview: {
    prepare() {
      return { title: 'Site Settings (header / footer)' };
    },
  },
});
