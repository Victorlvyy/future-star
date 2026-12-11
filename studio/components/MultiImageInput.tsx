import React, { useRef, useState } from 'react';
import { useClient, set } from 'sanity';

const MAX_IMAGES = 6;
const PROJECT_ID = '58mat7ul';
const DATASET = 'production';

function makeKey(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

// Turn an asset ref like image-<hash>-2000x2000-png into a small CDN thumbnail URL.
function thumbUrl(ref?: string): string | null {
  if (!ref || ref.indexOf('image-') !== 0) return null;
  const rest = ref.slice('image-'.length);
  return `https://cdn.sanity.io/images/${PROJECT_ID}/${DATASET}/${rest}?w=200&h=200&fit=crop&auto=format`;
}

const cardStyle: React.CSSProperties = {
  display: 'flex',
  gap: 12,
  alignItems: 'flex-start',
  padding: 10,
  marginBottom: 8,
  border: '1px solid #d9dde4',
  borderRadius: 8,
  background: '#ffffff',
};

const thumbBoxStyle: React.CSSProperties = {
  width: 88,
  height: 88,
  flex: '0 0 88px',
  borderRadius: 6,
  background: '#f2f4f7',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  overflow: 'hidden',
  fontSize: 11,
  color: '#899',
};

const thumbImgStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  display: 'block',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '7px 9px',
  border: '1px solid #c8ced8',
  borderRadius: 5,
  fontSize: 13,
  fontFamily: 'inherit',
};

const miniBtn: React.CSSProperties = {
  cursor: 'pointer',
  padding: '3px 9px',
  border: '1px solid #c8ced8',
  borderRadius: 5,
  background: '#f7f9fc',
  fontSize: 12,
  color: '#334',
};

/**
 * 自定义详情图输入控件（完全自渲染，不依赖 Sanity 原生折叠列表）：
 * - 顶部「一次上传多张」按钮，选中多张后逐张上传并加入数组
 * - 每张图下方直接显示 Alt text 输入框，无需点开图片
 * - 支持上移/下移排序与删除，顺序即轮播顺序
 */
export function MultiImageInput(props: any) {
  const client = useClient({ apiVersion: '2024-01-01' });
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  const current: any[] = Array.isArray(props.value) ? props.value : [];
  const remaining = Math.max(0, MAX_IMAGES - current.length);
  const disabled = busy || remaining === 0;

  function commit(items: any[]) {
    props.onChange(set(items, []));
  }

  function patchItem(key: string, change: any) {
    commit(current.map((it) => (it._key === key ? { ...it, ...change } : it)));
  }

  function removeItem(key: string) {
    commit(current.filter((it) => it._key !== key));
  }

  function move(key: string, dir: number) {
    const i = current.findIndex((it) => it._key === key);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= current.length) return;
    const next = current.slice();
    const tmp = next[i];
    next[i] = next[j];
    next[j] = tmp;
    commit(next);
  }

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
          alt: '',
        });
      }
      if (items.length) commit([...current, ...items]);
      setNotice(
        files.length > picked.length
          ? `${picked.length} added; max ${MAX_IMAGES}, the rest were skipped.`
          : `${picked.length} added.`
      );
    } catch (err: any) {
      setNotice('Upload failed: ' + (err?.message || 'Please retry'));
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  const children: React.ReactNode[] = [
    React.createElement('input', {
      ref: fileRef,
      key: 'file',
      type: 'file',
      accept: 'image/*',
      multiple: true,
      onChange: onPick,
      style: { display: 'none' },
    }),
    React.createElement(
      'button',
      {
        key: 'btn',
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
        ? 'Uploading, please wait...'
        : remaining === 0
          ? `Max ${MAX_IMAGES} images reached`
          : `Upload multiple images (${remaining} remaining)`
    ),
  ];

  if (notice) {
    children.push(
      React.createElement(
        'div',
        {
          key: 'notice',
          style: {
            marginTop: 8,
            fontSize: 13,
            color: notice.toLowerCase().indexOf('fail') >= 0 ? '#c62828' : '#2e7d32',
          },
        },
        notice
      )
    );
  }

  current.forEach((item, idx) => {
    const url = thumbUrl(item?.asset?._ref);
    children.push(
      React.createElement(
        'div',
        { key: item._key || idx, style: cardStyle },
        React.createElement(
          'div',
          { style: thumbBoxStyle },
          url
            ? React.createElement('img', { src: url, alt: '', style: thumbImgStyle })
            : React.createElement('span', null, 'No preview')
        ),
        React.createElement(
          'div',
          { style: { flex: 1, minWidth: 0 } },
          React.createElement(
            'div',
            { style: { fontSize: 12, color: '#667', marginBottom: 5 } },
            `Image ${idx + 1} / ${current.length}`
          ),
          React.createElement('input', {
            type: 'text',
            value: typeof item.alt === 'string' ? item.alt : '',
            placeholder: 'Alt text (optional)',
            onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
              patchItem(item._key, { alt: e.target.value }),
            style: inputStyle,
          }),
          React.createElement(
            'div',
            { style: { marginTop: 7, display: 'flex', gap: 6 } },
            React.createElement(
              'button',
              { type: 'button', disabled: idx === 0, onClick: () => move(item._key, -1), style: miniBtn },
              '↑ Move up'
            ),
            React.createElement(
              'button',
              { type: 'button', disabled: idx === current.length - 1, onClick: () => move(item._key, 1), style: miniBtn },
              '↓ Move down'
            ),
            React.createElement(
              'button',
              { type: 'button', onClick: () => removeItem(item._key), style: { ...miniBtn, marginLeft: 'auto', color: '#c62828' } },
              'Delete'
            )
          )
        )
      )
    );
  });

  if (!current.length) {
    children.push(
      React.createElement(
        'div',
        { key: 'empty', style: { marginTop: 10, fontSize: 13, color: '#778', fontStyle: 'italic' } },
        'No detail images yet. Use the button above to upload multiple at once, up to 6.'
      )
    );
  }

  return React.createElement('div', { style: { marginBottom: 12 } }, ...children);
}
