import { defineField, defineType } from 'sanity';
import { MultiImageInput } from '../components/MultiImageInput';
import { SpecsInput } from '../components/SpecsInput';
import { CpuPickerInput } from '../components/CpuPickerInput';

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
      components: { input: SpecsInput },
      of: [{ type: 'object', name: 'spec', fields: [
        defineField({ name: 'label', title: 'Label', type: 'string' }),
        defineField({ name: 'value', title: 'Value', type: 'string' }),
      ]}],
      description: 'Each row is a label / value pair. Fill in line by line or bulk paste two columns from Excel. Rendered as a full-width table on the site.',
    }),
    defineField({
      name: 'cpus', title: 'Supported CPUs', type: 'array',
      of: [{ type: 'reference', to: [{ type: 'cpu' }] }],
      components: { input: CpuPickerInput },
      description: 'Filter by brand/generation/socket and select CPUs. Selected models render as a full-width table on the detail page; order = table order. Create models in CPU Library first.',
    }),
    defineField({ name: 'tags', title: 'Tags', type: 'array', of: [{ type: 'string' }], options: { layout: 'tags' } }),
    defineField({ name: 'featured', title: 'Featured on homepage', type: 'boolean', initialValue: false }),
    defineField({ name: 'order', title: 'Sort order', type: 'number', initialValue: 50 }),
    defineField({ name: 'overview', title: 'Overview (Markdown)', type: 'text', rows: 6 }),
    defineField({
      name: 'image',
      title: 'Legacy image (deprecated, do not use)',
      type: 'image',
      options: { hotspot: true },
      hidden: true,
      description: 'Legacy field for old data only. Use Cover image and Detail images below.',
    }),
    defineField({
      name: 'coverImage',
      title: 'Cover image (home / list)',
      type: 'image',
      options: { hotspot: true, collapsible: true, collapsed: false },
      fields: [
        defineField({ name: 'alt', title: 'Alt text', type: 'string' }),
      ],
      description: 'Landscape thumbnail for home and product lists (~1200x600). Drag the hotspot to set the crop. Fill in Alt text below.',
    }),
    defineField({
      name: 'images',
      title: 'Detail images (max 6)',
      type: 'array',
      validation: r => r.max(6),
      components: { input: MultiImageInput },
      of: [
        defineField({
          type: 'image',
          title: 'Image',
          options: { hotspot: true, collapsible: false, collapsed: false },
          fields: [
            defineField({ name: 'alt', title: 'Alt text', type: 'string' }),
          ],
        }),
      ],
      description: 'Carousel images in the square gray box on the detail page. Use the blue button to upload multiple at once, up to 6. Alt text shows under each image. Square (~800x800) recommended. 1 = static, 2-6 = auto + manual carousel.',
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
