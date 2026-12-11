import { defineField, defineType } from 'sanity';

// 产品文档类型：字段与 Astro 的 content.config.ts schema 一一对应
export const product = defineType({
  name: 'product',
  title: 'Product',
  type: 'document',
  fields: [
    defineField({ name: 'name', title: 'Product name', type: 'string', validation: r => r.required() }),
    defineField({ name: 'slug', title: 'URL slug', type: 'slug', options: { source: 'name' }, validation: r => r.required() }),
    defineField({ name: 'model', title: 'Model code', type: 'string', description: 'e.g. IBOX-601-GT-PRO' }),
    defineField({
      name: 'category', title: 'Category', type: 'string',
      options: {
        list: [
          { title: 'Embedded PC', value: 'embedded' },
          { title: 'Panel PC', value: 'panel-pc' },
          { title: 'Industrial Display', value: 'display' },
          { title: 'Rackmount IPC', value: 'rackmount' },
          { title: 'Edge AI PC', value: 'edge-ai' },
        ],
      },
      validation: r => r.required(),
    }),
    defineField({ name: 'series', title: 'Series', type: 'string' }),
    defineField({ name: 'summary', title: 'Short summary', type: 'text', rows: 2 }),
    defineField({
      name: 'features', title: 'Key features', type: 'array', of: [{ type: 'string' }],
      description: 'One feature per line',
    }),
    defineField({
      name: 'specs', title: 'Specifications', type: 'array',
      of: [{ type: 'object', name: 'spec', fields: [
        defineField({ name: 'label', title: 'Label', type: 'string' }),
        defineField({ name: 'value', title: 'Value', type: 'string' }),
      ]}],
    }),
    defineField({ name: 'tags', title: 'Tags', type: 'array', of: [{ type: 'string' }], options: { layout: 'tags' } }),
    defineField({ name: 'featured', title: 'Featured on homepage', type: 'boolean', initialValue: false }),
    defineField({ name: 'order', title: 'Sort order', type: 'number', initialValue: 50 }),
    defineField({ name: 'overview', title: 'Overview (Markdown)', type: 'text', rows: 6 }),
    defineField({
      name: 'image',
      title: 'Product image',
      type: 'image',
      options: { hotspot: true },
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt text',
          type: 'string',
          description: 'Short description for accessibility and SEO',
        }),
      ],
      description: 'Upload the product photo directly here. The site will automatically serve an optimized size and format.',
    }),
    defineField({
      name: 'datasheet',
      title: 'Datasheet (PDF)',
      type: 'file',
      description: 'Upload the product datasheet PDF. Leave empty if none is available — the download button will be hidden automatically.',
    }),
  ],
  preview: {
    select: { title: 'name', subtitle: 'model' },
  },
});
