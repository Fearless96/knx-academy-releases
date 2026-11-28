/* =====================================================================
   KNX Academy – password protection for "Unlock all levels" (teacher mode)
   Only a salted SHA-256 hash is stored (app/teacher-config.js, or a changed
   password in the user's settings). The password itself is never stored.
   ===================================================================== */
'use strict';

const TEACH = (() => {
  /* compact SHA-256 (works everywhere, also where crypto.subtle is unavailable) */
  function sha256(str) {
    const K = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
    const bytes = Array.from(new TextEncoder().encode(str));
    const bitLen = bytes.length * 8;
    bytes.push(0x80); while (bytes.length % 64 !== 56) bytes.push(0);
    for (let i = 7; i >= 0; i--) bytes.push(i > 3 ? 0 : (bitLen >>> (i * 8)) & 0xff);
    const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19], W = new Array(64);
    const rr = (x, n) => (x >>> n) | (x << (32 - n));
    for (let o = 0; o < bytes.length; o += 64) {
      for (let i = 0; i < 16; i++) W[i] = (bytes[o + 4 * i] << 24) | (bytes[o + 4 * i + 1] << 16) | (bytes[o + 4 * i + 2] << 8) | bytes[o + 4 * i + 3];
      for (let i = 16; i < 64; i++) { const s0 = rr(W[i - 15], 7) ^ rr(W[i - 15], 18) ^ (W[i - 15] >>> 3), s1 = rr(W[i - 2], 17) ^ rr(W[i - 2], 19) ^ (W[i - 2] >>> 10); W[i] = (W[i - 16] + s0 + W[i - 7] + s1) | 0; }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const t1 = (h + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + W[i]) | 0;
        const t2 = ((rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0; H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    return H.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
  }
  const SALT = 'knx-academy-unlock:';
  const hashOf = pw => sha256(SALT + pw);
  const current = () => SAVE.unlockHash || (typeof TEACHER_CONFIG !== 'undefined' && TEACHER_CONFIG.unlockHash) || '';
  let fails = 0, lockedUntil = 0;
  function check(pw) {
    if (Date.now() < lockedUntil) return { ok: false, msg: `Too many wrong attempts – wait ${Math.ceil((lockedUntil - Date.now()) / 1000)} s.` };
    if (current() && hashOf(pw) === current()) { fails = 0; return { ok: true }; }
    fails++;
    if (fails >= 5) { lockedUntil = Date.now() + 30000 * Math.min(10, fails - 4); return { ok: false, msg: `Wrong password. Too many attempts – locked for ${30 * Math.min(10, fails - 4)} s.` }; }
    return { ok: false, msg: 'Wrong password.' };
  }
  return { sha256, hashOf, current, check };
})();

Object.assign(ACT, {
  unlockDlg: () => modal('Unlock all levels', `<p>Teacher mode makes every story and installer level playable. Enter the teacher password:</p><div class="frm"><label>Password</label><input type="password" id="tPw" autocomplete="off" autofocus></div><div id="tMsg" class="note" style="margin-top:6px"></div>`, [{ label: 'Cancel', act: 'closeModal' }, { label: 'Unlock', act: 'unlockDo', pri: true }]),
  unlockDo: () => {
    const r = TEACH.check(val('tPw'));
    if (!r.ok) { const m = document.getElementById('tMsg'); if (m) m.textContent = r.msg; const f = document.getElementById('tPw'); if (f) { f.value = ''; f.focus(); } return; }
    SAVE.unlockAll = true; persist(); A.modal = null; toast('🔓 All levels unlocked (teacher mode).', 'ok'); render();
  },
  unlockOff: () => { SAVE.unlockAll = false; persist(); toast('🔒 Levels locked again.', 'info'); render(); },
  pwChangeDlg: () => modal('Change teacher password', `<div class="frm"><label>Current password</label><input type="password" id="tOld" autocomplete="off" autofocus><label>New password</label><input type="password" id="tNew" autocomplete="off"><label>Repeat new password</label><input type="password" id="tNew2" autocomplete="off"></div><div id="tMsg" class="note" style="margin-top:6px"></div><p style="font-size:12px;color:var(--tx3)">The new password is valid on this computer. To change it for every installation, the maintainer runs <code>node tools/set-unlock-password.js</code> before building.</p>`, [{ label: 'Cancel', act: 'closeModal' }, { label: 'Change', act: 'pwChangeDo', pri: true }]),
  pwChangeDo: () => {
    const m = document.getElementById('tMsg'), say = t => { if (m) m.textContent = t; };
    const r = TEACH.check(val('tOld')); if (!r.ok) return say(r.msg);
    const a = val('tNew'), b = val('tNew2');
    if (a.length < 6) return say('The new password needs at least 6 characters.');
    if (a !== b) return say('The two new passwords are not the same.');
    SAVE.unlockHash = TEACH.hashOf(a); persist(); A.modal = null; toast('✓ Teacher password changed.', 'ok'); render();
  },
});
