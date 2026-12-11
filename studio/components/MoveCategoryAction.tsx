import React, { useEffect, useState } from 'react';
import { useClient } from 'sanity';
import { Box, Button, Dialog, Flex, Select, Stack, Text } from '@sanity/ui';
import { PRODUCT_CATEGORIES } from '../categories';

interface Cat { value: string; title: string; }

/**
 * 文档操作：把当前产品移动到另一个 Category。
 * 直接 patch 文档的 category 字段，Desk 里的分类目录会立刻跟着变化。
 */
export function MoveCategoryAction(props: any) {
  const { draft, published, onComplete } = props;
  const client = useClient({ apiVersion: '2024-01-01' });
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [cats, setCats] = useState<Cat[]>(PRODUCT_CATEGORIES.map(c => ({ value: c.value, title: c.title })));

  useEffect(() => {
    client.fetch(`*[_type == "category" && defined(value)] | order(order asc){value, title}`)
      .then((docs: any[]) => {
        if (Array.isArray(docs) && docs.length) {
          setCats(docs.map(d => ({ value: String(d.value), title: String(d.title || d.value) })));
        }
      })
      .catch(() => { /* 拉取失败保留内置分类 */ });
  }, [client]);

  const doc = draft || published;
  const current: string = doc?.category || '';
  const docId = draft?._id || published?._id;

  async function move() {
    if (!docId || !target || target === current) {
      setOpen(false);
      return;
    }
    setBusy(true);
    setError('');
    try {
      await client.patch(docId).set({ category: target }).commit();
      setOpen(false);
      onComplete();
    } catch (err: any) {
      setError(err?.message || '移动失败，请重试');
      setBusy(false);
    }
  }

  return (
    <>
      <Button
        text="Move category"
        mode="ghost"
        tone="primary"
        disabled={!docId}
        onClick={() => {
          setTarget(current);
          setError('');
          setOpen(true);
        }}
      />
      {open && (
        <Dialog
          id="move-product-category"
          header="Move product to category"
          onClose={() => setOpen(false)}
          width={0}
        >
          <Box padding={4}>
            <Stack space={4}>
              <Text size={1} muted>
                Current category: <strong>{current || 'Uncategorized'}</strong>
              </Text>
              <label style={{ display: 'block' }}>
                <Box marginBottom={2}>
                  <Text size={1} weight="semibold">Move to</Text>
                </Box>
                <Select
                  value={target}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setTarget(e.currentTarget.value)}
                >
                  <option value="">Uncategorized</option>
                  {cats.map((c) => (
                    <option key={c.value} value={c.value}>{c.title}</option>
                  ))}
                  {current && !cats.some(c => c.value === current) && (
                    <option value={current}>{current} (missing category)</option>
                  )}
                </Select>
              </label>
              <Text size={1} muted>
                移动后产品会出现在 Content → Products 下对应的分类目录里。建议先保存当前编辑内容。
              </Text>
              {error && <Text size={1} tone="critical">{error}</Text>}
              <Flex gap={2} justify="flex-end">
                <Button text="Cancel" mode="ghost" onClick={() => setOpen(false)} disabled={busy} />
                <Button
                  text={busy ? 'Moving…' : 'Move'}
                  tone="primary"
                  onClick={move}
                  disabled={busy || !target || target === current}
                />
              </Flex>
            </Stack>
          </Box>
        </Dialog>
      )}
    </>
  );
}
