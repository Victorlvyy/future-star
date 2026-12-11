import { defineField, defineType } from 'sanity';
import { MultiImageInput } from '../components/MultiImageInput';
import { SpecsInput } from '../components/SpecsInput';
import { SpecTableInput } from '../components/SpecTableInput';
import { CpuPickerInput } from '../components/CpuPickerInput';
import { CategorySelectInput } from '../components/CategorySelectInput';
import { PRODUCT_CATEGORIES } from '../categories';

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
      components: { input: CategorySelectInput },
      description: '从 Content → Product categories 里维护分类；这里选择产品归属。',
      options: { list: PRODUCT_CATEGORIES },
      validation: r => r.required(),
    }),
    defineField({ name: 'series', title: 'Series', type: 'string' }),
    defineField({ name: 'summary', title: 'Short summary', type: 'text', rows: 2 }),
    defineField({
      name: 'features', title: 'Key features', type: 'array', of: [{ type: 'string' }],
      description: 'One feature per line',
    }),
    defineField({
      name: 'specTable', title: 'Specifications (multi-column)', type: 'object',
      components: { input: SpecTableInput },
      fields: [
        defineField({
          name: 'headerMode', title: 'Header style', type: 'string', initialValue: 'merged',
          hidden: true, // 表头样式在上面自定义编辑器里选择，此处仅存数据
          options: {
            list: [
              { title: 'Single merged title (defaults to product model) — new columns go under it', value: 'merged' },
              { title: 'Editable title for each column', value: 'columns' },
              { title: 'No header row', value: 'none' },
            ],
            layout: 'radio',
          },
          description: 'Merged = one custom title spanning the whole table; Columns = old per-column titles; None = hide the header row.',
        }),
        defineField({
          name: 'mergedTitle', title: 'Merged header title', type: 'string',
          hidden: true, // 同上，在自定义编辑器里填写
          description: 'Shown only when Header style = Single merged title. Defaults to the product model; rename it freely.',
        }),
        defineField({ name: 'columns', title: 'Columns', type: 'array', of: [{ type: 'object', name: 'specColumn', fields: [
          defineField({ name: 'title', title: 'Header', type: 'string' }),
          defineField({ name: 'width', title: 'Width (px)', type: 'number' }),
        ]}] }),
        defineField({ name: 'rows', title: 'Rows', type: 'array', of: [{ type: 'object', name: 'specRow', fields: [
          defineField({ name: 'cells', title: 'Cells', type: 'array', of: [{ type: 'string' }] }),
        ]}] }),
      ],
      description: 'Multi-column spec table. First column = row label; add data columns for different CPU/config variants. Set each column width in px. Use the custom editor below.',
    }),
    defineField({
      name: 'specs', title: 'Legacy specifications (hidden, do not use)', type: 'array',
      components: { input: SpecsInput },
      hidden: true,
      of: [{ type: 'object', name: 'spec', fields: [
        defineField({ name: 'label', title: 'Label', type: 'string' }),
        defineField({ name: 'value', title: 'Value', type: 'string' }),
      ]}],
      description: 'Legacy label/value data kept for compatibility. The site uses specTable first, then falls back to this.',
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
