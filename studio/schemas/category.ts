import { defineField, defineType } from 'sanity';

/**
 * 产品分类：在 Studio 里自行新增 / 改名 / 排序。
 * value 是前台 URL 与 product.category 使用的值，务必唯一且用小写连字符。
 * 新增分类后保存并 Publish，网站会自动重建并出现在筛选器与导航下拉里。
 */
export const category = defineType({
  name: 'category',
  title: 'Product category',
  type: 'document',
  fields: [
    defineField({
      name: 'title', title: 'Display name', type: 'string',
      description: '前台显示的分类名，如 Embedded PC。可随时改名。',
      validation: r => r.required(),
    }),
    defineField({
      name: 'value', title: 'URL value', type: 'string',
      description: '英文小写、用连字符，如 embedded。产品归属与筛选链接都用它；保存后请勿随意改，否则已归属产品会失联。',
      validation: r => r.required().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
        name: 'url-safe',
        message: '只能用小写字母、数字和连字符，例如 edge-ai',
      }),
    }),
    defineField({
      name: 'description', title: 'Short description', type: 'string',
      description: '一句话简介，显示在页眉 Products 下拉菜单里（可选）。',
    }),
    defineField({
      name: 'i18nKey', title: 'Translation key', type: 'string',
      description: '内置分类的多语键（如 cat.embedded）；自建分类留空即可，前台会直接显示上面的英文显示名。',
    }),
    defineField({
      name: 'order', title: 'Sort order', type: 'number',
      description: '数字越小越靠前。',
      initialValue: 100,
    }),
  ],
  preview: {
    select: { title: 'title', subtitle: 'value', order: 'order' },
    prepare({ title, subtitle, order }) {
      return { title: title || 'Untitled category', subtitle: `${subtitle || ''}  ·  order ${order ?? 100}` };
    },
  },
});
