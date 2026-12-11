import { defineField, defineType } from 'sanity';

/**
 * CPU model library. Products reference these documents via their cpus array;
 * the site renders them as a full-width table on the detail page.
 */
export const cpu = defineType({
  name: 'cpu',
  title: 'CPU Library',
  type: 'document',
  fields: [
    defineField({
      name: 'model',
      title: 'Model',
      type: 'string',
      validation: r => r.required(),
      description: 'Full name including the brand trademark, e.g. Intel® Core™ i5-12400 / Intel® Core™ Ultra 5 125H',
    }),
    defineField({
      name: 'architecture',
      title: 'Architecture',
      type: 'string',
      description: 'Microarchitecture codename, e.g. Alder Lake, Raptor Lake, Meteor Lake, Jasper Lake',
    }),
    defineField({
      name: 'graphics',
      title: 'Integrated Graphics',
      type: 'string',
      description: 'Integrated GPU, e.g. Intel UHD Graphics 730 / Intel Arc Graphics (8 Xe-cores). Use — if none.',
    }),
    defineField({
      name: 'cores',
      title: 'Cores / Threads',
      type: 'string',
      description: 'e.g. 6 Cores / 12 Threads',
    }),
    defineField({
      name: 'frequency',
      title: 'Frequency',
      type: 'string',
      description: 'e.g. 2.5 GHz (up to 4.4 GHz)',
    }),
    defineField({
      name: 'tdp',
      title: 'TDP',
      type: 'string',
      description: 'e.g. 65W',
    }),
    defineField({
      name: 'order',
      title: 'Sort order',
      type: 'number',
      initialValue: 50,
      description: 'Lower numbers appear first in the CPU table on the product page',
    }),
    // Filter-only fields: used by the picker in the Studio, not shown on the site.
    defineField({
      name: 'brand',
      title: 'Brand (filter)',
      type: 'string',
      options: {
        list: [
          { title: 'Intel', value: 'Intel' },
          { title: 'AMD', value: 'AMD' },
          { title: 'ARM', value: 'ARM' },
          { title: 'NVIDIA', value: 'NVIDIA' },
          { title: 'Other', value: 'Other' },
        ],
      },
      description: 'Used only for filtering when picking CPUs for a product.',
    }),
    defineField({
      name: 'generation',
      title: 'Generation (filter)',
      type: 'string',
      description: 'e.g. 12th Gen / 13th Gen / Ultra 5 / 8th Gen. Used only for filtering.',
    }),
    defineField({
      name: 'socket',
      title: 'Socket (filter)',
      type: 'string',
      description: 'e.g. LGA1700 / BGA / Onboard. Used only for filtering.',
    }),
  ],
  preview: {
    select: {
      title: 'model',
      architecture: 'architecture',
      graphics: 'graphics',
    },
    prepare({ title, architecture, graphics }) {
      return {
        title: title || 'Untitled CPU',
        subtitle: [architecture, graphics].filter(Boolean).join(' · '),
      };
    },
  },
});
