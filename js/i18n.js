'use strict';
/* -------------------------------- Languages --------------------------------
   English is the source language of the app. The other languages are dictionaries (app/i18n/*.js) that translate
   what is shown on screen, right after it is drawn: text, button labels, tooltips and placeholders.
   Keys may contain placeholders {0} {1} … for numbers, names and other changing parts.
   Project data – device, room and product names, typed values – is never translated, so tasks that ask for a
   name still mean exactly that name. */
const I18N = (() => {
  const LANGS = [['en', 'English', '🇬🇧'], ['de', 'Deutsch', '🇩🇪'], ['fr', 'Français', '🇫🇷'], ['es', 'Español', '🇪🇸'], ['it', 'Italiano', '🇮🇹'], ['nl', 'Nederlands', '🇳🇱']];
  const KEY = 'knxa_lang';
  const D = {};
  const NUM = /\d+(?:[.,:/]\d+)*/g;
  let lang = 'en';
  try { lang = localStorage.getItem(KEY) || ''; } catch (e) { lang = ''; }
  if (!LANGS.some(l => l[0] === lang)) { const nav = ((typeof navigator !== 'undefined' && navigator.language) || 'en').slice(0, 2).toLowerCase(); lang = LANGS.some(l => l[0] === nav) ? nav : 'en'; }

  const esc = s => s.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
  function add(l, obj) {
    const d = D[l] = D[l] || { exact: new Map(), pats: new Map(), any: [], cache: new Map() };
    for (const k in obj) {
      const v = obj[k]; if (!v) continue;
      const key = k.replace(/\s+/g, ' ').trim();
      d.exact.set(key, v);
      if (/\{\d\}/.test(key)) {
        const parts = key.split(/(\{\d\})/), order = [], keep = [];
        const re = new RegExp('^' + parts.map((p, i) => { const m = /^\{(\d)\}$/.exec(p); if (m) { order.push(+m[1]); keep.push(/["“„«]$/.test(parts[i - 1] || '') || /^["”“»]/.test(parts[i + 1] || '')); return '(.*?)'; } return esc(p); }).join('') + '$', 's');
        // only keys with enough fixed text become patterns ("{0} of {1}" would match inside any sentence – numbers are handled above)
        const lit = parts.filter(p => !/^\{\d\}$/.test(p)).join('').replace(/[\s\W]/g, '').length;
        const pre = parts[0].slice(0, 4).toLowerCase(), pat = { re, order, keep, v, lit: parts.filter(p => !/^\{\d\}$/.test(p)).join("").length };
        if (pre.length >= 4 && lit >= 4) { if (!d.pats.has(pre)) d.pats.set(pre, []); const b = d.pats.get(pre); b.push(pat); b.sort((x, y) => y.lit - x.lit); }   // most specific first: "Subject {0}: {1}" before "Subject {0}"
        else if (lit >= 7) { d.any.push(pat); d.any.sort((x, y) => y.lit - x.lit); }
      }
    }
    d.cache.clear();
  }
  const fill = (v, vals) => v.replace(/\{(\d)\}/g, (_, i) => vals[+i] !== undefined ? vals[+i] : '');
  function look(d, s) {
    if (d.exact.has(s)) return d.exact.get(s);
    // level titles: "Medium 3-07 Wiring ★ Milestone", "Service 2-15 Lost in the Building"
    const lt = /^((?:Starter|Medium|Advanced|Service) )?(\d+-\d+) +(.+?)( ★ Milestone)?$/.exec(s);
    if (lt) return (lt[1] ? (tr(lt[1].trim()) || lt[1].trim()) + ' ' : '') + lt[2] + '  ' + (tr(lt[3]) || lt[3]) + (lt[4] ? ' ★ ' + (tr('Milestone') || 'Milestone') : '');
    // numbers as placeholders: "Level 5 of 100" → "Level {0} of {1}"
    const nums = []; const k = s.replace(NUM, m => `{${nums.push(m) - 1}}`);
    if (nums.length && nums.length < 10 && d.exact.has(k)) return fill(d.exact.get(k), nums);
    // patterns with names and other text in them
    const cand = (d.pats.get(s.slice(0, 4).toLowerCase()) || []).concat(d.any);
    for (const p of cand) {
      const m = p.re.exec(s); if (!m) continue;
      const vals = []; p.order.forEach((ix, i) => { const x = m[i + 1]; vals[ix] = p.keep[i] || /^["“„«'][^"“”„«»]*["”“»']$/.test(x) ? x : (tr(x) || x); });   // names in quotes stay exactly as they are
      return fill(p.v, vals);
    }
    return null;
  }
  function tr(raw) {
    if (lang === 'en' || !raw) return null;
    const d = D[lang]; if (!d) return null;
    if (d.cache.has(raw)) return d.cache.get(raw);
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(raw), s = m[2].replace(/\s+/g, ' ');
    let out = null;
    if (/[A-Za-zÀ-ž]{2}/.test(s)) {
      out = look(d, s);
      if (out == null) {   // keep icons in front and punctuation at the end: "▶ Continue", "Rank:", "walk ·"
        const x = /^([^A-Za-zÀ-ž0-9"'(„“«{]*)(.*?)([\s:·.…!?,;)–-]*)$/s.exec(s);
        if (x && x[1] && x[2] + x[3]) { const t = look(d, x[2] + x[3]); if (t != null) out = x[1] + t; }
        if (out == null && x && (x[1] || x[3]) && x[2]) { const t = look(d, x[2]); if (t != null) out = x[1] + t + x[3]; }
      }
    }
    const res = out == null ? null : m[1] + out + m[3];
    if (d.cache.size > 20000) d.cache.clear();
    d.cache.set(raw, res);
    return res;
  }
  const t = s => tr(s) || s;   // for code that builds text directly

  const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'CODE', 'KBD']);
  const ATTRS = ['title', 'placeholder', 'aria-label'];
  function skip(el) { return el && el.closest && el.closest('[data-noi18n],.mono,.chip,.term,.tlg'); }
  function apply(root) {
    if (lang === 'en' || !D[lang] || !root) return;
    if (root.nodeType === 3) { if (!skip(root.parentElement)) { const x = tr(root.nodeValue); if (x != null) root.nodeValue = x; } return; }
    if (root.nodeType !== 1 || SKIP.has(root.tagName) || skip(root)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, { acceptNode: n => n.nodeType === 1 ? (SKIP.has(n.tagName) || n.hasAttribute('data-noi18n') || (n.classList && (n.classList.contains('mono') || n.classList.contains('chip'))) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) : NodeFilter.FILTER_ACCEPT });
    const els = [root];
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (n.nodeType === 3) { const x = tr(n.nodeValue); if (x != null) n.nodeValue = x; }
      else els.push(n);
    }
    for (const el of els) for (const a of ATTRS) { const v = el.getAttribute && el.getAttribute(a); if (v) { const x = tr(v); if (x != null) el.setAttribute(a, x); } }
  }
  let obs = null;
  function start() {
    if (typeof MutationObserver === 'undefined' || obs) return;
    obs = new MutationObserver(list => { if (lang === 'en') return; for (const m of list) for (const n of m.addedNodes) apply(n); });
    obs.observe(document.documentElement, { childList: true, subtree: true });
    apply(document.body);
    document.documentElement.lang = lang;
  }
  function set(l) {
    if (!LANGS.some(x => x[0] === l)) return;
    lang = l; try { localStorage.setItem(KEY, l); } catch (e) { /* private mode */ }
    document.documentElement.lang = l;
    if (typeof render === 'function') render();
    if (typeof FP !== 'undefined' && FP.active && FP.render) FP.render();
  }
  return { LANGS, add, tr, t, apply, start, set, get lang() { return lang; }, has: l => !!D[l], size: l => D[l] ? D[l].exact.size : 0 };
})();

