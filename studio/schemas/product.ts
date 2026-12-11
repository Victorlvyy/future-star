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
      name: 'specs', title: 'Specifications (规格表)', type: 'array',
      components: { input: SpecsInput },
      of: [{ type: 'object', name: 'spec', fields: [
        defineField({ name: 'label', title: 'Label', type: 'string' }),
        defineField({ name: 'value', title: 'Value', type: 'string' }),
      ]}],
      description: '规格表：每行一个「项目 / 参数」。输入框直接摊开，可逐行填，也可从 Excel 复制两列批量粘贴；网站上独立成整栏表格。',
    }),
    defineField({
      name: 'cpus', title: 'Supported CPUs (支持的 CPU 型号)', type: 'array',
      of: [{ type: 'reference', to: [{ type: 'cpu' }] }],
      components: { input: CpuPickerInput },
      description: '从 CPU 型号库按品牌/世代/插槽筛选并勾选。选中的型号会在产品详情页渲染成整栏表格，顺序即表格顺序。型号请先在「CPU 型号库」里建立。',
    }),
    defineField({ name: 'tags', title: 'Tags', type: 'array', of: [{ type: 'string' }], options: { layout: 'tags' } }),
    defineField({ name: 'featured', title: 'Featured on homepage', type: 'boolean', initialValue: false }),
    defineField({ name: 'order', title: 'Sort order', type: 'number', initialValue: 50 }),
    defineField({ name: 'overview', title: 'Overview (Markdown)', type: 'text', rows: 6 }),
    defineField({
      name: 'image',
      title: 'Legacy image (已停用，勿再上传)',
      type: 'image',
      options: { hotspot: true },
      hidden: true,
      description: '历史字段，仅用于兼容旧数据。请改用下面的 Cover image 和 Detail images。',
    }),
    defineField({
      name: 'coverImage',
      title: 'Cover image (首页/列表封面)',
      type: 'image',
      options: { hotspot: true, collapsible: true, collapsed: false },
      fields: [
        defineField({ name: 'alt', title: 'Alt text', type: 'string' }),
      ],
      description: '用于首页和产品列表的长方形灰框。建议横版图片（约 1200×600），可拖动焦点决定裁剪位置。Alt text 直接在下方填写。',
    }),
    defineField({
      name: 'images',
      title: 'Detail images (详情图，最多 6 张)',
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
      description: '产品详情页正方形灰框里轮播的图片。用上方蓝色按钮一次选中多张上传，最多 6 张；每张图的 Alt text 直接显示在图片下方。建议正方形（约 800×800）。1 张静态显示，2-6 张自动+手动轮播。',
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
