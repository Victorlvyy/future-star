/**
 * 产品分类：一处定义，产品 schema、Desk 分类目录、移动分类操作共用。
 * value 必须和线上已有产品的 category 字段值保持一致，否则分组会漏掉文档。
 */
export interface ProductCategory {
  title: string;
  value: string;
}

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  { title: 'Embedded PC', value: 'embedded' },
  { title: 'Panel PC', value: 'panel-pc' },
  { title: 'Industrial Display', value: 'display' },
  { title: 'Rackmount IPC', value: 'rackmount' },
  { title: 'Edge AI PC', value: 'edge-ai' },
];
