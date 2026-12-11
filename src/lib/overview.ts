/**
 * Overview 解析器
 * ------------------------------------------------------------------
 * 把 Sanity / Markdown 里的 overview 原文（markdown 风格的 `## 标题`）
 * 拆成结构化数据，供详情页分别渲染：
 *   - Overview 段：段落正文（全宽铺满）
 *   - Applications 段：分点列表（做成图标卡片网格）
 *   - Source 段：迁移来源（旧站链接 / 脚本信息），不展示给客户，直接过滤
 *
 * 兼容两种分点符号：`- ` 与 `• `；兼容 \n 与 \r\n。
 * 输入缺失或格式异常时全部降级为空，页面不会崩。
 */

export interface OverviewSection {
  title: string;
  paragraphs: string[];
  bullets: string[];
}

export interface OverviewData {
  overview: string[];          // Overview 段的段落
  overviewBullets: string[];   // Overview 段里的分点（部分机型用 • 列表写特性）
  applications: string[];      // Applications 段的分点
  applicationsText: string[];  // Applications 段里的非分点段落（兜底）
  sections: OverviewSection[]; // 其余自定义段（已排除 Overview / Applications / Source）
}

const HIDDEN_TITLES = new Set(['source', '来源']);

function makeSection(title: string, body: string): OverviewSection {
  const lines = body.split(/\r?\n/);
  const paragraphs: string[] = [];
  const bullets: string[] = [];
  let buffer: string[] = [];

  const flush = () => {
    const text = buffer.join(' ').replace(/\s+/g, ' ').trim();
    if (text) paragraphs.push(text);
    buffer = [];
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      flush();
      continue;
    }
    const bullet = line.match(/^[-•*]\s+(.+)$/);
    if (bullet) {
      flush();
      const text = bullet[1].trim();
      if (text) bullets.push(text);
      continue;
    }
    buffer.push(line);
  }
  flush();

  return { title, paragraphs, bullets };
}

/** 把 overview 原文解析成结构化段；raw 为空时返回空结构 */
export function parseOverview(raw?: string | null): OverviewData {
  const text = (raw || '').replace(/\r\n?/g, '\n').trim();

  const sections: OverviewSection[] = [];
  let current: { title: string; lines: string[] } | null = null;

  for (const line of text.split('\n')) {
    const heading = line.match(/^##\s+(.+?)\s*$/);
    if (heading) {
      if (current) sections.push(makeSection(current.title, current.lines.join('\n')));
      current = { title: heading[1].trim(), lines: [] };
    } else if (current) {
      current.lines.push(line);
    } else if (line.trim()) {
      // 没有 ## 标题的纯文本，整体归到 Overview
      current = { title: 'Overview', lines: [line] };
    }
  }
  if (current) sections.push(makeSection(current.title, current.lines.join('\n')));

  const byTitle = (name: string) =>
    sections.find(s => s.title.toLowerCase() === name.toLowerCase());

  const overview = byTitle('overview');
  const applications = byTitle('applications');
  const lower = (t: string) => t.toLowerCase();

  return {
    overview: overview?.paragraphs || [],
    overviewBullets: overview?.bullets || [],
    applications: applications?.bullets || [],
    applicationsText: applications?.paragraphs || [],
    sections: sections.filter(s =>
      !HIDDEN_TITLES.has(lower(s.title)) &&
      lower(s.title) !== 'overview' &&
      lower(s.title) !== 'applications'
    ),
  };
}
