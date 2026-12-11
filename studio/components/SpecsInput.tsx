import React from 'react';
import { set } from 'sanity';

/**
 * Specifications 自定义输入控件（完全自渲染）：
 * - label / value 两个输入框直接摊开，不用点进每一项
 * - 支持新增、删除、上下排序
 * - 支持从 Excel 复制的两列（制表符/逗号分隔，每行一条）一次性粘贴导入
 */

const cellInput: React.CSSProperties = {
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

function makeKey(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

interface SpecItem {
  _key: string;
  label?: string;
  value?: string;
}

export function SpecsInput(props: any) {
  const current: SpecItem[] = Array.isArray(props.value)
    ? props.value.map((it: any) => ({ ...it, _key: it?._key || makeKey() }))
    : [];

  function commit(items: SpecItem[]) {
    props.onChange(set(items, []));
  }

  function patch(key: string, field: 'label' | 'value', v: string) {
    commit(current.map(it => (it._key === key ? { ...it, [field]: v } : it)));
  }

  function remove(key: string) {
    commit(current.filter(it => it._key !== key));
  }

  function move(key: string, dir: number) {
    const i = current.findIndex(it => it._key === key);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= current.length) return;
    const next = current.slice();
    const tmp = next[i];
    next[i] = next[j];
    next[j] = tmp;
    commit(next);
  }

  function addRow() {
    commit([...current, { _key: makeKey(), label: '', value: '' }]);
  }

  function onPaste(e: React.ClipboardEvent<HTMLTextAreaElement>) {
    const text = e.clipboardData.getData('text');
    if (!text || (!text.includes('\t') && !text.includes(',') && !text.includes('\n'))) return;
    e.preventDefault();
    const lines = text.split(/\r?\n/).filter(l => l.trim());
    const rows: SpecItem[] = [];
    for (const line of lines) {
      const parts = line.includes('\t') ? line.split('\t') : line.split(',');
      const label = (parts[0] || '').trim();
      const value = parts.slice(1).join(parts.includes('\t') ? '\t' : ',').trim();
      if (label || value) rows.push({ _key: makeKey(), label, value });
    }
    if (rows.length) commit([...current, ...rows]);
  }

  const children: React.ReactNode[] = [];

  // 表头
  children.push(
    React.createElement(
      'div',
      {
        key: 'head',
        style: {
          display: 'grid',
          gridTemplateColumns: '1fr 1fr auto',
          gap: 8,
          padding: '0 2px 4px',
          fontSize: 11,
          color: '#778',
          textTransform: 'uppercase',
          letterSpacing: '.05em',
        },
      },
      React.createElement('span', null, 'Label'),
      React.createElement('span', null, 'Value'),
      React.createElement('span', null, '')
    )
  );

  current.forEach((item, idx) => {
    children.push(
      React.createElement(
        'div',
        {
          key: item._key,
          style: {
            display: 'grid',
            gridTemplateColumns: '1fr 1fr auto',
            gap: 8,
            alignItems: 'center',
            marginBottom: 6,
          },
        },
        React.createElement('input', {
          type: 'text',
          value: item.label || '',
          placeholder: 'e.g. CPU',
          onChange: (e: React.ChangeEvent<HTMLInputElement>) => patch(item._key, 'label', e.target.value),
          style: cellInput,
        }),
        React.createElement('input', {
          type: 'text',
          value: item.value || '',
          placeholder: 'e.g. Intel Core i7',
          onChange: (e: React.ChangeEvent<HTMLInputElement>) => patch(item._key, 'value', e.target.value),
          style: cellInput,
        }),
        React.createElement(
          'div',
          { style: { display: 'flex', gap: 4 } },
          React.createElement('button', { type: 'button', disabled: idx === 0, onClick: () => move(item._key, -1), style: miniBtn, title: 'Move up' }, '↑'),
          React.createElement('button', { type: 'button', disabled: idx === current.length - 1, onClick: () => move(item._key, 1), style: miniBtn, title: 'Move down' }, '↓'),
          React.createElement('button', { type: 'button', onClick: () => remove(item._key), style: { ...miniBtn, color: '#c62828' }, title: 'Delete' }, '×')
        )
      )
    );
  });

  if (!current.length) {
    children.push(
      React.createElement(
        'div',
        { key: 'empty', style: { fontSize: 13, color: '#889', fontStyle: 'italic', margin: '6px 0 10px' } },
        'No specs yet. Click Add row, or paste two columns from Excel into the box below.'
      )
    );
  }

  // 操作按钮
  children.push(
    React.createElement(
      'div',
      { key: 'actions', style: { display: 'flex', gap: 8, marginTop: 10 } },
      React.createElement(
        'button',
        {
          type: 'button',
          onClick: addRow,
          style: {
            cursor: 'pointer', padding: '7px 13px', borderRadius: 6,
            border: '1px solid #2276fc', background: '#2276fc', color: '#fff',
            fontWeight: 600, fontSize: 13,
          },
        },
        '+ Add row'
      )
    )
  );

  // Excel 粘贴区
  children.push(
    React.createElement(
      'div',
      { key: 'paste', style: { marginTop: 14, padding: 12, background: '#f7f9fc', border: '1px dashed #c8ced8', borderRadius: 8 } },
      React.createElement(
        'div',
        { style: { fontSize: 12, color: '#556', marginBottom: 6, fontWeight: 600 } },
        'Bulk paste from Excel'
      ),
      React.createElement(
        'div',
        { style: { fontSize: 12, color: '#889', marginBottom: 8, lineHeight: 1.5 } },
        'Select two columns in Excel (label, value), copy, then click the box below and press Ctrl+V. Rows are split automatically.'
      ),
      React.createElement('textarea', {
        rows: 3,
        placeholder: 'Paste here...',
        onPaste,
        style: { ...cellInput, resize: 'vertical', background: '#fff' },
      })
    )
  );

  return React.createElement('div', {}, ...children);
}
