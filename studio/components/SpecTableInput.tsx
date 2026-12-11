import React from 'react';
import { set, useFormValue } from 'sanity';

/**
 * Specifications 多列表格编辑器（完全自渲染，不用 JSX 以规避构建期的 JSX 编译问题）。
 *
 * 数据结构：
 *   { columns: [{ _key, title, width }], rows: [{ _key, cells: string[] }] }
 *   - 第一列是行名列（如 LAN / USB / COM），不可删除，但标题与宽度可改
 *   - 后面的数据列可自由增减（如不同 CPU 配置 / 机型），每列可设标题和像素宽度
 *   - 支持从 Excel 整表粘贴（Tab 分列、换行分行），自动扩展列数
 */

const MAX_COLS = 12;
const DEFAULT_W = 170;
const LABEL_W = 190;

const cellInput: React.CSSProperties = {
  width: '100%', boxSizing: 'border-box', padding: '7px 9px',
  border: '1px solid #c8ced8', borderRadius: 5, fontSize: 13, fontFamily: 'inherit',
};
const headInput: React.CSSProperties = {
  ...cellInput, fontWeight: 600, background: '#f7f9fc',
};
const numInput: React.CSSProperties = {
  ...cellInput, width: 78, textAlign: 'center',
};
const miniBtn: React.CSSProperties = {
  cursor: 'pointer', padding: '3px 9px', border: '1px solid #c8ced8',
  borderRadius: 5, background: '#f7f9fc', fontSize: 12, color: '#334',
};
const primaryBtn: React.CSSProperties = {
  cursor: 'pointer', padding: '7px 13px', borderRadius: 6,
  border: '1px solid #2276fc', background: '#2276fc', color: '#fff',
  fontWeight: 600, fontSize: 13,
};

function makeKey(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

interface SpecColumn { _key: string; title: string; width: number; }
interface SpecRow { _key: string; cells: string[]; }
interface SpecTableValue { columns: SpecColumn[]; rows: SpecRow[]; }

export function SpecTableInput(props: any) {
  const raw: SpecTableValue = props.value || {};
  const columns: SpecColumn[] = Array.isArray(raw.columns) && raw.columns.length
    ? raw.columns.map((c: any) => ({
        _key: c?._key || makeKey(),
        title: String(c?.title ?? ''),
        width: Number(c?.width) > 0 ? Number(c.width) : DEFAULT_W,
      }))
    : [{ _key: makeKey(), title: 'Specification', width: LABEL_W },
       { _key: makeKey(), title: 'Value', width: DEFAULT_W }];

  const rows: SpecRow[] = Array.isArray(raw.rows)
    ? raw.rows.map((r: any) => ({
        _key: r?._key || makeKey(),
        cells: Array.isArray(r?.cells) ? r.cells.map((x: any) => String(x ?? '')) : columns.map(() => ''),
      }))
    : [];

  const rawAny = raw as any;
  const headerMode: 'merged' | 'columns' | 'none' = rawAny.headerMode || 'merged';
  // 默认表头取当前产品型号；后台可随时手改，留空时前台也会自动回退到型号
  const productModel = String(useFormValue(['model']) || '');
  const mergedTitle: string = String(rawAny.mergedTitle ?? '') || productModel;

  function commit(cols: SpecColumn[], rws: SpecRow[], extra?: Record<string, any>) {
    // 展开 raw 保留 headerMode / mergedTitle 等其它字段，避免整体 set 时丢失
    props.onChange(set({ ...rawAny, columns: cols, rows: rws, ...(extra || {}) }, []));
  }

  function patchHeader(patch: Record<string, any>) {
    commit(columns, rows, patch);
  }

  function patchColumn(key: string, field: 'title' | 'width', v: string) {
    commit(columns.map(c => c._key === key
      ? { ...c, [field]: field === 'width' ? (Number(v) > 0 ? Number(v) : DEFAULT_W) : v }
      : c), rows);
  }

  function patchCell(rowKey: string, idx: number, v: string) {
    commit(columns, rows.map(r => {
      if (r._key !== rowKey) return r;
      const cells = r.cells.slice();
      while (cells.length < columns.length) cells.push('');
      cells[idx] = v;
      return { ...r, cells };
    }));
  }

  function addColumn() {
    if (columns.length >= MAX_COLS) return;
    const newCol: SpecColumn = { _key: makeKey(), title: `Column ${columns.length + 1}`, width: DEFAULT_W };
    commit([...columns, newCol], rows.map(r => ({ ...r, cells: [...r.cells, ''] })));
  }

  function removeColumn(idx: number) {
    if (idx === 0 || columns.length <= 2) return; // 首列行名不可删，至少保留 2 列
    commit(columns.filter((_, i) => i !== idx), rows.map(r => ({
      ...r, cells: r.cells.filter((_, i) => i !== idx),
    })));
  }

  function addRow() {
    commit(columns, [...rows, { _key: makeKey(), cells: columns.map(() => '') }]);
  }

  function removeRow(key: string) {
    commit(columns, rows.filter(r => r._key !== key));
  }

  function moveRow(key: string, dir: number) {
    const i = rows.findIndex(r => r._key === key);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= rows.length) return;
    const next = rows.slice();
    const tmp = next[i];
    next[i] = next[j];
    next[j] = tmp;
    commit(columns, next);
  }

  function onPaste(e: React.ClipboardEvent<HTMLTextAreaElement>) {
    const text = e.clipboardData.getData('text');
    if (!text || (!text.includes('\t') && !text.includes('\n'))) return;
    e.preventDefault();
    const lines = text.split(/\r?\n/).filter(l => l.trim());
    const dataRows = lines.map(l => l.split('\t').map(c => (c || '').trim()));
    const maxCols = dataRows.reduce((m, r) => Math.max(m, r.length), 0);
    if (!maxCols) return;

    // 列不足则自动扩容（保留首列行名）
    let cols = columns.slice();
    while (cols.length < maxCols && cols.length < MAX_COLS) {
      cols.push({ _key: makeKey(), title: `Column ${cols.length + 1}`, width: DEFAULT_W });
    }
    const width = cols.length;
    const newRows: SpecRow[] = dataRows.map(cells => {
      const padded = cells.slice(0, width);
      while (padded.length < width) padded.push('');
      return { _key: makeKey(), cells: padded };
    });
    commit(cols, [...rows, ...newRows]);
  }

  const children: React.ReactNode[] = [];

  // 表头样式选择：合并标题 / 每列标题 / 不显示表头
  children.push(React.createElement(
    'div',
    { key: 'headmode', style: { padding: 12, background: '#eef5ff', border: '1px solid #bcd4f7', borderRadius: 8, marginBottom: 12 } },
    React.createElement('div', { style: { fontSize: 12, fontWeight: 700, color: '#1a4480', marginBottom: 8 } }, 'Header style'),
    React.createElement(
      'div',
      { style: { display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 } },
      ...([
        { value: 'merged', label: 'Single merged title' },
        { value: 'columns', label: 'Per-column titles' },
        { value: 'none', label: 'No header' },
      ] as const).map(opt => React.createElement('button', {
        type: 'button', key: opt.value,
        onClick: () => patchHeader({ headerMode: opt.value }),
        style: {
          ...miniBtn,
          borderColor: headerMode === opt.value ? '#2276fc' : '#c8ced8',
          background: headerMode === opt.value ? '#2276fc' : '#fff',
          color: headerMode === opt.value ? '#fff' : '#334',
          fontWeight: headerMode === opt.value ? 600 : 400,
        },
      }, opt.label))
    ),
    headerMode === 'merged'
      ? React.createElement('div', { style: { display: 'flex', gap: 8, alignItems: 'center' } },
          React.createElement('span', { style: { fontSize: 12, color: '#556' } }, 'Title:'),
          React.createElement('input', {
            type: 'text', value: mergedTitle, placeholder: productModel || 'Product model',
            onChange: (e: React.ChangeEvent<HTMLInputElement>) => patchHeader({ mergedTitle: e.target.value }),
            style: { ...headInput, maxWidth: 320 },
          })
        )
      : null
  ));

  // 说明
  children.push(React.createElement(
    'div',
    { key: 'hint', style: { fontSize: 12, color: '#556', marginBottom: 10, lineHeight: 1.55 } },
    headerMode === 'merged'
      ? 'The whole header row shows one title above — it defaults to the product model and you can rename it freely. Every data column (including columns you add later) sits under it. First column = row label (e.g. LAN / USB). Set each column width in pixels.'
      : headerMode === 'none'
        ? 'No header row is shown on the site. First column = row label; the rest are data columns. Set each column width in pixels.'
        : 'Each column shows its own editable title. First column = row label (e.g. LAN / USB). Add data columns for each CPU option or model. Set each column width in pixels.'
  ));

  // 列设置区：每列标题 + 宽度 + 删除
  children.push(React.createElement(
    'div',
    { key: 'colsettings', style: { padding: 12, background: '#f7f9fc', border: '1px dashed #c8ced8', borderRadius: 8, marginBottom: 12 } },
    React.createElement('div', { style: { fontSize: 12, color: '#556', fontWeight: 600, marginBottom: 8 } }, `Columns (${columns.length}/${MAX_COLS})`),
    ...columns.map((c, idx) => React.createElement(
      'div',
      { key: c._key, style: { display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 } },
      React.createElement('span', { style: { fontSize: 11, color: '#889', width: 20 } }, String(idx + 1)),
      headerMode === 'columns'
        ? React.createElement('input', {
            type: 'text', value: c.title, placeholder: idx === 0 ? 'Specification' : 'e.g. i5-12400',
            onChange: (e: React.ChangeEvent<HTMLInputElement>) => patchColumn(c._key, 'title', e.target.value),
            style: headInput,
          })
        : React.createElement('span', {
            style: { fontSize: 12, color: '#556', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
            title: c.title || '(untitled)',
          }, (idx === 0 ? 'Row label · ' : 'Data · ') + (c.title || '(untitled)')),
      React.createElement('input', {
        type: 'number', value: c.width, min: 80, step: 10,
        onChange: (e: React.ChangeEvent<HTMLInputElement>) => patchColumn(c._key, 'width', e.target.value),
        style: numInput, title: 'Column width (px)',
      }),
      React.createElement('span', { style: { fontSize: 11, color: '#889' } }, 'px'),
      React.createElement('button', {
        type: 'button', disabled: idx === 0 || columns.length <= 2,
        onClick: () => removeColumn(idx), style: { ...miniBtn, color: idx === 0 ? '#aab' : '#c62828' },
        title: idx === 0 ? 'Row-label column cannot be removed' : 'Delete column',
      }, '×')
    )),
    React.createElement('button', {
      type: 'button', onClick: addColumn, disabled: columns.length >= MAX_COLS,
      style: { ...miniBtn, marginTop: 4, borderColor: '#2276fc', color: '#2276fc', fontWeight: 600 },
    }, '+ Add column')
  ));

  // 数据表：每格一个输入框
  const tableStyle: React.CSSProperties = { width: '100%', borderCollapse: 'collapse', fontSize: 13 };
  const thCell: React.CSSProperties = { ...cellInput, fontWeight: 600, background: '#f7f9fc' };
  const headRow = React.createElement(
    'tr',
    { key: 'thead' },
    ...columns.map((c, i) => React.createElement('th', {
      key: c._key,
      style: { padding: '4px 6px', textAlign: 'left', fontSize: 11, color: '#667', borderBottom: '1px solid #dde3ea', whiteSpace: 'nowrap' },
    }, i === 0 ? 'Row label' : (c.title || `Column ${i + 1}`))),
    React.createElement('th', { key: 'ops', style: { width: 96, padding: '4px 6px', fontSize: 11, color: '#667' } }, 'Order')
  );
  const bodyRows = rows.map((r, ri) => React.createElement(
    'tr',
    { key: r._key },
    ...columns.map((_, ci) => React.createElement('td', {
      key: ci, style: { padding: '4px 6px', borderBottom: '1px solid #eef1f5' },
    }, React.createElement('input', {
      type: 'text', value: r.cells[ci] || '',
      placeholder: ci === 0 ? 'e.g. LAN' : '',
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => patchCell(r._key, ci, e.target.value),
      style: ci === 0 ? thCell : cellInput,
    }))),
    React.createElement('td', { key: 'ops', style: { padding: '4px 6px', whiteSpace: 'nowrap' } },
      React.createElement('button', { type: 'button', disabled: ri === 0, onClick: () => moveRow(r._key, -1), style: miniBtn, title: 'Move up' }, '↑'),
      ' ',
      React.createElement('button', { type: 'button', disabled: ri === rows.length - 1, onClick: () => moveRow(r._key, 1), style: miniBtn, title: 'Move down' }, '↓'),
      ' ',
      React.createElement('button', { type: 'button', onClick: () => removeRow(r._key), style: { ...miniBtn, color: '#c62828' }, title: 'Delete row' }, '×')
    )
  ));
  children.push(React.createElement('table', { key: 'grid', style: tableStyle },
    React.createElement('thead', null, headRow),
    React.createElement('tbody', null, ...bodyRows)
  ));

  if (!rows.length) {
    children.push(React.createElement(
      'div', { key: 'empty', style: { fontSize: 13, color: '#889', fontStyle: 'italic', margin: '10px 0' } },
      'No rows yet. Click Add row, or paste a whole table from Excel below.'
    ));
  }

  // 操作按钮
  children.push(React.createElement(
    'div', { key: 'actions', style: { display: 'flex', gap: 8, marginTop: 10 } },
    React.createElement('button', { type: 'button', onClick: addRow, style: primaryBtn }, '+ Add row')
  ));

  // Excel 整表粘贴区
  children.push(React.createElement(
    'div',
    { key: 'paste', style: { marginTop: 14, padding: 12, background: '#f7f9fc', border: '1px dashed #c8ced8', borderRadius: 8 } },
    React.createElement('div', { style: { fontSize: 12, color: '#556', marginBottom: 6, fontWeight: 600 } }, 'Bulk paste whole table from Excel'),
    React.createElement('div', { style: { fontSize: 12, color: '#889', marginBottom: 8, lineHeight: 1.5 } },
      'Copy a block of cells (Tab-separated columns, one row per line) and press Ctrl+V in the box below. Rows are appended; new columns are created automatically if needed.'
    ),
    React.createElement('textarea', {
      rows: 3, placeholder: 'Paste here...', onPaste,
      style: { ...cellInput, resize: 'vertical', background: '#fff' },
    })
  ));

  return React.createElement('div', {}, ...children);
}
