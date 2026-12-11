/**
 * 客户端多语言运行时。
 * - 从 localStorage 读取已选语言（默认 en）
 * - 遍历 [data-i18n] 元素替换文本；[data-i18n-attr] 替换指定属性（如 placeholder / aria-label）
 * - 阿拉伯语切换 <html dir="rtl">
 * - 通过 window.setSiteLang() 供 Header 切换器调用
 */
import { DICT, LANGUAGES, translate, type LangCode } from '../lib/i18n';

const STORAGE_KEY = 'brillcam-lang';
const VALID = new Set<string>(LANGUAGES.map(l => l.code));

function isLang(v: string | null): v is LangCode {
  return !!v && VALID.has(v);
}

function apply(lang: LangCode) {
  const html = document.documentElement;
  const meta = LANGUAGES.find(l => l.code === lang);
  html.lang = lang;
  html.dir = meta?.rtl ? 'rtl' : 'ltr';

  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n')!;
    let text = translate(key, lang);
    // 允许字典里带 {n} 占位，动态数字由 data-i18n-n 提供
    const n = el.getAttribute('data-i18n-n');
    if (n && text) text = text.replace('{n}', n);
    if (text) {
      // 保留箭头方向：RTL 下把 → 换成 ←，← 换成 →
      if (meta?.rtl) text = text.replace(/→/g, '↔').replace(/←/g, '→').replace(/↔/g, '←');
      el.textContent = text;
    } else if (lang === 'en') {
      // 回到英文时无需改动页面默认文本；占位符场景除外
    }
  });

  // 属性翻译：data-i18n-attr="placeholder:key,aria-label:key2"
  document.querySelectorAll<HTMLElement>('[data-i18n-attr]').forEach(el => {
    const spec = el.getAttribute('data-i18n-attr')!;
    for (const pair of spec.split(',')) {
      const [attr, key] = pair.split(':').map(s => s.trim());
      if (!attr || !key) continue;
      const text = translate(key, lang);
      if (text) el.setAttribute(attr, text);
    }
  });

  try { localStorage.setItem(STORAGE_KEY, lang); } catch { /* 隐私模式忽略 */ }
  document.dispatchEvent(new CustomEvent('site-lang-change', { detail: { lang } }));
}

function current(): LangCode {
  let saved: string | null = null;
  try { saved = localStorage.getItem(STORAGE_KEY); } catch { /* ignore */ }
  return isLang(saved) ? saved : 'en';
}

// 暴露给切换器：window.setSiteLang('ru')
(window as any).setSiteLang = (lang: string) => {
  if (!isLang(lang)) return;
  apply(lang);
  // 同步所有切换器的选中态
  document.querySelectorAll<HTMLSelectElement>('.lang-select').forEach(s => { s.value = lang; });
};

// 供页面在动态内容变化后刷新（如筛选后更新 count-note）
(window as any).refreshI18n = () => apply(current());

// 供脚本按 key 取当前译文；英文或缺失时回退到传入的英文原文
(window as any).ti18n = (key: string, fallbackEn: string) => {
  const lang = current();
  if (lang === 'en') return fallbackEn;
  return translate(key, lang) || fallbackEn;
};

// 首次应用
apply(current());

// 同步切换器初值
document.querySelectorAll<HTMLSelectElement>('.lang-select').forEach(s => { s.value = current(); });

// 切换器事件（支持多个）
document.querySelectorAll<HTMLSelectElement>('.lang-select').forEach(s => {
  s.addEventListener('change', () => (window as any).setSiteLang(s.value));
});
