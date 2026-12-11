import { defineField, defineType } from 'sanity';

/**
 * CPU 型号库：集中维护所有可选 CPU 型号。
 * 产品页通过 cpus 引用数组勾选这里建立的型号，前台渲染成整栏表格。
 */
export const cpu = defineType({
  name: 'cpu',
  title: 'CPU 型号库',
  type: 'document',
  fields: [
    defineField({
      name: 'model',
      title: '型号名',
      type: 'string',
      validation: r => r.required(),
      description: '例如 Core i5-12400 / Ultra 5 125H / Celeron N5095',
    }),
    defineField({
      name: 'brand',
      title: '品牌',
      type: 'string',
      options: {
        list: [
          { title: 'Intel', value: 'Intel' },
          { title: 'AMD', value: 'AMD' },
          { title: 'ARM', value: 'ARM' },
          { title: 'NVIDIA', value: 'NVIDIA' },
          { title: '其他', value: 'Other' },
        ],
      },
      description: '后台勾选时可按品牌筛选',
    }),
    defineField({
      name: 'generation',
      title: '世代 / 系列',
      type: 'string',
      description: '例如 12th Gen / 13th Gen / Ultra 5 / 8th Gen。后台可按此筛选。',
    }),
    defineField({
      name: 'socket',
      title: '插槽 / 封装',
      type: 'string',
      description: '例如 LGA1700 / BGA1528 / 板载。后台可按此筛选。',
    }),
    defineField({
      name: 'cores',
      title: '核心 / 线程',
      type: 'string',
      description: '例如 6 核 / 12 线程',
    }),
    defineField({
      name: 'frequency',
      title: '频率',
      type: 'string',
      description: '例如 2.5 GHz（睿频 4.4 GHz）',
    }),
    defineField({
      name: 'tdp',
      title: 'TDP 功耗',
      type: 'string',
      description: '例如 65W',
    }),
    defineField({
      name: 'order',
      title: '排序',
      type: 'number',
      initialValue: 50,
      description: '数字越小，在产品页 CPU 表格里越靠前',
    }),
  ],
  preview: {
    select: {
      title: 'model',
      brand: 'brand',
      generation: 'generation',
      socket: 'socket',
    },
    prepare({ title, brand, generation, socket }) {
      const parts = [brand, generation, socket].filter(Boolean);
      return {
        title: title || '未命名 CPU',
        subtitle: parts.join(' · '),
      };
    },
  },
});
