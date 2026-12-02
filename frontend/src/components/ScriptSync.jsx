import { useEffect } from 'react';
import { getUiLang, translateText } from '../lib/i18n';
import { useStore } from '../store';

const ORIGINALS = new WeakMap();
const ATTR_ORIGINALS = new WeakMap();
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'CODE', 'PRE', 'TEXTAREA', 'INPUT', 'SELECT', 'SVG']);
const ATTRS = ['placeholder', 'title', 'aria-label'];

function shouldSkipNode(node) {
  let p = node.parentElement;
  while (p) {
    if (SKIP_TAGS.has(p.tagName) || p.dataset?.noTranslate === '1') return true;
    p = p.parentElement;
  }
  return false;
}

function shouldSkipAttr(el) {
  let p = el;
  while (p) {
    if (p.tagName === 'SCRIPT' || p.tagName === 'STYLE' || p.tagName === 'SVG' || p.dataset?.noTranslate === '1') return true;
    p = p.parentElement;
  }
  return false;
}

function applyTranslation(root, lang) {
  if (!root) return;

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    if (!node.nodeValue || !node.nodeValue.trim() || shouldSkipNode(node)) continue;
    if (!ORIGINALS.has(node)) {
      ORIGINALS.set(node, node.nodeValue);
    }
    const orig = ORIGINALS.get(node);
    const target = translateText(orig, lang);
    if (node.nodeValue !== target) node.nodeValue = target;
  }

  const els = root.querySelectorAll('[placeholder],[title],[aria-label]');
  for (const el of els) {
    if (shouldSkipAttr(el)) continue;
    let map = ATTR_ORIGINALS.get(el);
    if (!map) {
      map = {};
      ATTR_ORIGINALS.set(el, map);
    }
    for (const attr of ATTRS) {
      if (!el.hasAttribute(attr)) continue;
      if (!(attr in map)) {
        map[attr] = el.getAttribute(attr) || '';
      }
      const origVal = map[attr];
      if (!origVal) continue;
      const targetVal = translateText(origVal, lang);
      if (el.getAttribute(attr) !== targetVal) {
        el.setAttribute(attr, targetVal);
      }
    }
  }
}

export default function ScriptSync() {
  const { settings } = useStore();
  const lang = getUiLang(settings);

  useEffect(() => {
    document.documentElement.lang = lang === 'ru' ? 'ru' : lang === 'en' ? 'en' : 'uz';
    const root = document.getElementById('root');
    if (!root) return undefined;

    applyTranslation(root, lang);
    if (lang === 'uz') return undefined;

    let raf = 0;
    const obs = new MutationObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => applyTranslation(root, lang));
    });
    obs.observe(root, { childList: true, subtree: true, characterData: true });

    return () => {
      obs.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [lang]);

  return null;
}
