/* =====================================================================
   KNX Academy – light / dark mode
   theme: 'system' (follow Windows / the phone), 'light' or 'dark'. Stored per device (localStorage knxa_theme),
   applied by a small script in <head> before the first paint, and here whenever it changes.
   ===================================================================== */
'use strict';
const THEME = {
  get() { try { return localStorage.getItem('knxa_theme') || 'system'; } catch (e) { return 'system'; } },
  systemDark() {
    try { if (window.KNXAndroid && window.KNXAndroid.isNightMode) return !!window.KNXAndroid.isNightMode(); } catch (e) { /* old app */ }
    return !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  },
  isDark() { const t = THEME.get(); return t === 'dark' || (t === 'system' && THEME.systemDark()); },
  apply() {
    document.documentElement.classList.toggle('dark', THEME.isDark());
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', THEME.isDark() ? '#161c22' : '#1f2933');
  },
  set(t) { try { localStorage.setItem('knxa_theme', t); } catch (e) { /* private mode */ } THEME.apply(); if (typeof render === 'function') render(); },
  toggle() { THEME.set(THEME.isDark() ? 'light' : 'dark'); },
  btn: cls => `<button class="${cls} theme-btn" data-act="themeToggle" title="${THEME.isDark() ? 'Light mode' : 'Dark mode'}">${THEME.isDark() ? '☀' : '☾'}</button>`,
  card: () => `<div class="card"><b>Appearance</b><p>Light or dark screens. <i>System</i> follows the setting of ${window.KNXAndroid ? 'the phone' : 'Windows / the device'}.</p>${[['system', 'System'], ['light', 'Light'], ['dark', 'Dark']].map(([k, t]) => `<label style="display:inline-block;margin:4px 18px 4px 0"><input type="radio" name="theme" ${THEME.get() === k ? 'checked' : ''} data-act="themeSet" data-arg="${k}"> ${t}</label>`).join('')}</div>`,
};
THEME.apply();
if (window.matchMedia) { const mq = matchMedia('(prefers-color-scheme: dark)'), f = () => { if (THEME.get() === 'system' && !window.KNXAndroid) { THEME.apply(); if (typeof render === 'function') render(); } }; mq.addEventListener ? mq.addEventListener('change', f) : mq.addListener(f); }
/* the Android app calls this when the phone switches dark mode on/off */
window.KNXThemeChanged = () => { if (THEME.get() === 'system') { THEME.apply(); if (typeof render === 'function') render(); } };
document.addEventListener('DOMContentLoaded', () => Object.assign(ACT, { themeSet: a => THEME.set(a), themeToggle: () => THEME.toggle() }));
