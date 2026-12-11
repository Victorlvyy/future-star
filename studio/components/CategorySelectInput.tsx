import React, { useEffect, useState } from 'react';
import { set, useClient, useFormValue } from 'sanity';
import { Select, Spinner, Flex, Text } from '@sanity/ui';
import { PRODUCT_CATEGORIES } from '../categories';

interface Cat { value: string; title: string; }

/**
 * 产品归属分类选择器（值仍是 string，保持历史数据兼容）。
 * 优先列出 Studio 里自建的 category 文档；拉取失败时回退内置分类。
 */
export function CategorySelectInput(props: any) {
  const client = useClient({ apiVersion: '2024-01-01' });
  const value = String(props.value || '');
  const [cats, setCats] = useState<Cat[]>(PRODUCT_CATEGORIES.map(c => ({ value: c.value, title: c.title })));
  const [loading, setLoading] = useState(true);
  useFormValue(['_id']); // 订阅文档，确保新建产品时组件随文档就绪刷新

  useEffect(() => {
    let alive = true;
    client.fetch(`*[_type == "category" && defined(value)] | order(order asc){value, title}`)
      .then((docs: any[]) => {
        if (!alive) return;
        if (Array.isArray(docs) && docs.length) {
          setCats(docs.map(d => ({ value: String(d.value), title: String(d.title || d.value) })));
        }
      })
      .catch(() => { /* 拉取失败保留内置分类 */ })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [client]);

  const options = [{ value: '', title: '— Uncategorized —' }, ...cats];
  // 历史数据里若有已删除分类的值，保留一个临时选项，避免保存时丢失
  if (value && !options.some(c => c.value === value)) {
    options.push({ value, title: `${value} (missing category)` });
  }

  return React.createElement(
    'div',
    null,
    React.createElement(
      Flex,
      { align: 'center', gap: 2, style: { marginBottom: 6 } },
      loading ? React.createElement(Spinner, { size: 1 }) : null,
      React.createElement(Text, { size: 1, muted: true },
        '分类在 Content → Product categories 里新增 / 改名 / 排序。⚠ 在这里改完必须点右上角 Publish，网站才会更新；或直接用顶部 Move category 按钮（即时生效）。'
      )
    ),
    React.createElement(
      Select,
      {
        value,
        onChange: (e: React.ChangeEvent<HTMLSelectElement>) => props.onChange(set(e.currentTarget.value)),
      },
      ...options.map(c => React.createElement('option', { key: c.value, value: c.value }, c.title))
    )
  );
}
