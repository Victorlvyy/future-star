import React, { useRef, useState } from 'react';
import { useClient, set } from 'sanity';

const MAX_IMAGES = 6;

function makeKey(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

/**
 * 自定义详情图输入控件：
 * - 顶部一个「一次上传多张」按钮（原生 file input 支持 multiple）
 * - 选中的图片逐张上传到 Sanity 资产库，再一次性写入数组
 * - 下方用 renderDefault 保留 Sanity 原生的排序、删除、hotspot、Alt text 编辑
 */
export function MultiImageInput(props: any) {
  const client = useClient({ apiVersion: '2024-01-01' });
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  const current = Array.isArray(props.value) ? props.value : [];
  const remaining = Math.max(0, MAX_IMAGES - current.length);
  const disabled = busy || remaining === 0;

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []) as File[];
    if (!files.length) return;

    const picked = files.slice(0, remaining);
    setBusy(true);
    setNotice('');
    try {
      const items: any[] = [];
      for (const file of picked) {
        const asset = await client.assets.upload('image', file, { filename: file.name });
        items.push({
          _type: 'image',
          _key: makeKey(),
          asset: { _type: 'reference', _ref: asset._id },
        });
      }
      if (items.length) {
        props.onChange(set([...current, ...items], []));
      }
      if (files.length > picked.length) {
        setNotice(`已添加 ${picked.length} 张；最多 ${MAX_IMAGES} 张，其余未添加。`);
      } else {
        setNotice(`已添加 ${picked.length} 张。`);
      }
    } catch (err: any) {
      setNotice('上传失败：' + (err?.message || '请重试'));
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  return React.createElement(
    'div',
    { style: { marginBottom: 16 } },
    React.createElement('input', {
      ref: fileRef,
      type: 'file',
      accept: 'image/*',
      multiple: true,
      onChange: onPick,
      style: { display: 'none' },
    }),
    React.createElement(
      'button',
      {
        type: 'button',
        onClick: () => fileRef.current && fileRef.current.click(),
        disabled,
        style: {
          cursor: disabled ? 'not-allowed' : 'pointer',
          padding: '9px 14px',
          borderRadius: 6,
          border: '1px solid #2276fc',
          background: disabled ? '#e8eef7' : '#2276fc',
          color: disabled ? '#667' : '#ffffff',
          fontWeight: 600,
          fontSize: 13,
        },
      },
      busy
        ? '上传中，请稍候…'
        : remaining === 0
          ? '已达到 6 张上限'
          : `一次上传多张图片（还可加 ${remaining} 张）`
    ),
    notice
      ? React.createElement(
          'div',
          {
            style: {
              marginTop: 8,
              fontSize: 13,
              color: notice.indexOf('失败') >= 0 ? '#c62828' : '#2e7d32',
            },
          },
          notice
        )
      : null,
    React.createElement('div', { style: { marginTop: 12 } }, props.renderDefault(props))
  );
}
