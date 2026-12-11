import React, { useEffect, useMemo, useState } from 'react';
import { useClient, set } from 'sanity';

/**
 * CPU 批量勾选控件（完全自渲染）：
 * - 从 CPU 型号库拉取全部型号
 * - 按品牌 / 世代 / 插槽筛选 + 关键词搜索
 * - 勾选后以芯片形式显示在上方，可移除、上移、下移（顺序即前台表格顺序）
 * - 写入的是 reference 数组，指向 CPU 型号库文档
 */

interface CpuDoc {
  _id: string;
  model?: string;
  brand?: string;
  generation?: string;
  socket?: string;
  cores?: string;
  frequency?: string;
  tdp?: string;
}

function makeKey(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

const box: React.CSSProperties = {
  border: '1px solid #d9dde4',
  borderRadius: 8,
  background: '#fff',
  padding: 14,
};

const sectionTitle: React.CSSProperties = {
  fontSize: 13,
  fontWeight: 700,
  color: '#334',
  marginBottom: 10,
};

const filterGrid: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  gap: 10,
  marginBottom: 12,
};

const selectStyle: React.CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '7px 9px',
  border: '1px solid #c8ced8',
  borderRadius: 5,
  fontSize: 13,
  fontFamily: 'inherit',
  background: '#fff',
};

const rowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  padding: '8px 10px',
  borderBottom: '1px solid #eef1f5',
};

const chipStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  padding: '6px 10px',
  margin: '0 6px 8px 0',
  border: '1px solid #bcd4f7',
  borderRadius: 16,
  background: '#eef5ff',
  fontSize: 12.5,
  color: '#1a4480',
};

const miniBtn: React.CSSProperties = {
  cursor: 'pointer',
  padding: '2px 7px',
  border: '1px solid #c8ced8',
  borderRadius: 5,
  background: '#f7f9fc',
  fontSize: 12,
  color: '#334',
};

function labelOf(d: CpuDoc | undefined, fallback: string): string {
  if (!d) return fallback + ' (deleted)';
  return d.model || fallback;
}

function subOf(d: CpuDoc | undefined): string {
  if (!d) return '';
  return [d.brand, d.generation, d.socket].filter(Boolean).join(' · ');
}

export function CpuPickerInput(props: any) {
  const client = useClient({ apiVersion: '2024-01-01' });
  const [library, setLibrary] = useState<CpuDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [brand, setBrand] = useState('');
  const [generation, setGeneration] = useState('');
  const [socket, setSocket] = useState('');
  const [keyword, setKeyword] = useState('');

  useEffect(() => {
    let active = true;
    client
      .fetch(`*[_type == "cpu"] | order(order asc, model asc) { _id, model, brand, generation, socket, cores, frequency, tdp }`)
      .then((docs: CpuDoc[]) => {
        if (active) {
          setLibrary(Array.isArray(docs) ? docs : []);
          setLoading(false);
        }
      })
      .catch((err: any) => {
        if (active) {
          setLoadError(err?.message || 'Load failed');
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [client]);

  const current: any[] = Array.isArray(props.value) ? props.value : [];
  const selectedIds: string[] = current.map((i) => i?._ref).filter(Boolean);

  const docById = useMemo(() => {
    const m: Record<string, CpuDoc> = {};
    library.forEach((d) => {
      m[d._id] = d;
    });
    return m;
  }, [library]);

  const brands = useMemo(
    () => Array.from(new Set(library.map((d) => d.brand).filter(Boolean) as string[])).sort(),
    [library]
  );
  const generations = useMemo(
    () => Array.from(new Set(library.map((d) => d.generation).filter(Boolean) as string[])).sort(),
    [library]
  );
  const sockets = useMemo(
    () => Array.from(new Set(library.map((d) => d.socket).filter(Boolean) as string[])).sort(),
    [library]
  );

  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    return library.filter((d) => {
      if (brand && d.brand !== brand) return false;
      if (generation && d.generation !== generation) return false;
      if (socket && d.socket !== socket) return false;
      if (kw) {
        const hay = [d.model, d.brand, d.generation, d.socket, d.cores].filter(Boolean).join(' ').toLowerCase();
        if (hay.indexOf(kw) < 0) return false;
      }
      return true;
    });
  }, [library, brand, generation, socket, keyword]);

  function commit(items: any[]) {
    props.onChange(set(items, []));
  }

  function addCpu(id: string) {
    if (selectedIds.indexOf(id) >= 0) return;
    commit([...current, { _key: makeKey(), _type: 'reference', _ref: id }]);
  }

  function removeCpu(id: string) {
    commit(current.filter((i) => i?._ref !== id));
  }

  function removeByKey(key: string) {
    commit(current.filter((i) => i?._key !== key));
  }

  function move(key: string, dir: number) {
    const i = current.findIndex((it) => it?._key === key);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= current.length) return;
    const next = current.slice();
    const tmp = next[i];
    next[i] = next[j];
    next[j] = tmp;
    commit(next);
  }

  const children: React.ReactNode[] = [];

  children.push(
    React.createElement(
      'div',
      { key: 'hdr', style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 } },
      React.createElement('div', { style: sectionTitle }, 'Selected CPUs (order = site table order)'),
      React.createElement(
        'span',
        { style: { fontSize: 12, color: '#778' } },
        `${current.length} selected · ${library.length} in library`
      )
    )
  );

  if (current.length) {
    current.forEach((item, idx) => {
      const d = docById[item?._ref];
      children.push(
        React.createElement(
          'span',
          { key: 'chip-' + (item?._key || idx), style: chipStyle },
          React.createElement('strong', null, labelOf(d, item?._ref || 'Unknown model')),
          subOf(d)
            ? React.createElement('span', { style: { color: '#5a7fb5' } }, subOf(d))
            : null,
          React.createElement(
            'button',
            { type: 'button', disabled: idx === 0, onClick: () => move(item._key, -1), style: miniBtn, title: 'Move up' },
            '↑'
          ),
          React.createElement(
            'button',
            { type: 'button', disabled: idx === current.length - 1, onClick: () => move(item._key, 1), style: miniBtn, title: 'Move down' },
            '↓'
          ),
          React.createElement(
            'button',
            { type: 'button', onClick: () => removeByKey(item._key), style: { ...miniBtn, color: '#c62828' }, title: 'Remove' },
            '×'
          )
        )
      );
    });
  } else {
    children.push(
      React.createElement(
        'div',
        { key: 'emptysel', style: { fontSize: 12.5, color: '#889', fontStyle: 'italic', marginBottom: 10 } },
        'No CPUs selected. Use the filters below to find and select models.'
      )
    );
  }

  children.push(
    React.createElement('hr', { key: 'hr', style: { border: 0, borderTop: '1px solid #e8ebf0', margin: '14px 0' } })
  );
  children.push(
    React.createElement(
      'div',
      { key: 'libtitle', style: sectionTitle },
      'Select from the library (filter by brand / generation / socket)'
    )
  );

  function selectWithOptions(field: string, value: string, opts: string[], onChange: (v: string) => void, placeholder: string) {
    return React.createElement(
      'select',
      { key: field, value, onChange: (e: React.ChangeEvent<HTMLSelectElement>) => onChange(e.target.value), style: selectStyle },
      React.createElement('option', { value: '' }, placeholder),
      ...opts.map((o) => React.createElement('option', { key: o, value: o }, o))
    );
  }

  children.push(
    React.createElement(
      'div',
      { key: 'filters', style: filterGrid },
      selectWithOptions('brand', brand, brands, setBrand, 'All brands'),
      selectWithOptions('generation', generation, generations, setGeneration, 'All generations'),
      selectWithOptions('socket', socket, sockets, setSocket, 'All sockets'),
      React.createElement('input', {
        key: 'kw',
        type: 'text',
        value: keyword,
        onChange: (e: React.ChangeEvent<HTMLInputElement>) => setKeyword(e.target.value),
        placeholder: 'Search model keyword...',
        style: selectStyle,
      })
    )
  );

  if (loading) {
    children.push(
      React.createElement('div', { key: 'loading', style: { fontSize: 12.5, color: '#889' } }, 'Loading CPU library...')
    );
  } else if (loadError) {
    children.push(
      React.createElement('div', { key: 'err', style: { fontSize: 12.5, color: '#c62828' } }, 'Failed to load library: ' + loadError)
    );
  } else if (!library.length) {
    children.push(
      React.createElement(
        'div',
        { key: 'libempty', style: { fontSize: 12.5, color: '#889', lineHeight: 1.6 } },
        'The library is empty. First create models under Content → CPU Library, then come back to select them.'
      )
    );
  } else if (!filtered.length) {
    children.push(
      React.createElement(
        'div',
        { key: 'nofilter', style: { fontSize: 12.5, color: '#889' } },
        'No models match the filters. Try relaxing them or clearing the search.'
      )
    );
  } else {
    children.push(
      React.createElement(
        'div',
        { key: 'list', style: { border: '1px solid #e8ebf0', borderRadius: 8, overflow: 'hidden' } },
        ...filtered.map((d) => {
          const checked = selectedIds.indexOf(d._id) >= 0;
          return React.createElement(
            'label',
            { key: d._id, style: { ...rowStyle, cursor: 'pointer', background: checked ? '#f4f9ff' : '#fff' } },
            React.createElement('input', {
              type: 'checkbox',
              checked: checked,
              onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
                e.target.checked ? addCpu(d._id) : removeCpu(d._id),
              style: { width: 16, height: 16, cursor: 'pointer', margin: 0 },
            }),
            React.createElement(
              'div',
              { style: { flex: 1, minWidth: 0 } },
              React.createElement(
                'div',
                { style: { fontSize: 13, fontWeight: 600, color: '#223' } },
                d.model || '(unnamed model)'
              ),
              React.createElement(
                'div',
                { style: { fontSize: 11.5, color: '#889', marginTop: 2 } },
                [d.brand, d.generation, d.socket, d.cores, d.frequency, d.tdp].filter(Boolean).join(' · ') || 'No specs'
              )
            )
          );
        })
      )
    );
  }

  return React.createElement('div', { style: box }, ...children);
}
