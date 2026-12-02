import { useEffect } from 'react';
import { latToCyr } from '../lib/text';
import { useStore } from '../store';

const ORIGINALS = new WeakMap();
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'CODE', 'PRE', 'TEXTAREA', 'INPUT', 'SELECT', 'OPTION', 'SVG']);

function shouldSkip(node) {
  let p = node.parentElement;
  while (p) {
    if (SKIP_TAGS.has(p.tagName) || p.dataset?.noTranslate === '1') return true;
    p = p.parentElement;
  }
  return false;
}

function applyScript(root, cyrl) {
  if (!root) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    if (!node.nodeValue || !node.nodeValue.trim() || shouldSkip(node)) continue;
    if (!ORIGINALS.has(node)) {
      ORIGINALS.set(node, node.nodeValue);
    }
    const orig = ORIGINALS.get(node);
    const target = cyrl ? latToCyr(orig) : orig;
    if (node.nodeValue !== target) node.nodeValue = target;
  }
}

export default function ScriptSync() {
  const { settings } = useStore();
  const isCyrl = settings.uiScript === 'cyrl' || settings.voiceLang === 'uz-Cyrl-UZ';

  useEffect(() => {
    const root = document.getElementById('root');
    if (!root) return undefined;

    applyScript(root, isCyrl);
    if (!isCyrl) return undefined;

    let raf = 0;
    const obs = new MutationObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => applyScript(root, true));
    });
    obs.observe(root, { childList: true, subtree: true, characterData: true });

    return () => {
      obs.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [isCyrl]);

  return null;
}
