/* =====================================================================
   KNX Academy – Troubleshooting (levels 3301–4400)
   11 subjects, the same subjects as the 11 chapters of the courses, 100 levels each. Every level starts from
   a working, programmed installation that somebody broke: find and fix the faults. Within a subject the
   levels get harder: more faults, bigger installations, subtler faults and fewer free hints.
   ===================================================================== */
'use strict';

const TROUBLE_CHAPTERS = [
  { n: 1, title: 'Dead Wires', sub: 'Bus polarity, open bus cores, mains, neutral, PE and wire colours', lesson: 'wiring', who: 'lena', topic: 'wiring',
    intro: 'Lena here, service department. Most service calls are wiring: a swapped bus core, a missing neutral, a loose supply. Look at the Cabinet: bus status, mains and load wiring – and fix what the last installer left behind.' },
  { n: 2, title: 'Lost in the Building', sub: 'Devices in the wrong room, wrong floors and wrong room names', lesson: 'design', who: 'ruben',
    intro: 'Ruben here. The installation works, but the project file is a mess: devices sit in the wrong rooms, rooms have the wrong names or hang under the wrong floor. A wrong project costs the next technician hours – put everything where it really is.' },
  { n: 3, title: 'Address Conflicts', sub: 'Duplicate, missing and wrong individual addresses', lesson: 'topology', who: 'tim',
    intro: 'Tim again. Somebody typed addresses by hand: duplicates, device number 0 on a normal device, devices that are missing an address or carry the address of another line. Correct them and download the new addresses.' },
  { n: 4, title: 'Wrong Groups', sub: 'Wrong datapoint types, missing and wrong group addresses', lesson: 'ga', who: 'ruben',
    intro: 'The group address list was "tidied up" by a colleague: wrong datapoint types, a group address deleted, an actuator listening to the wrong address. Check every address against its function.' },
  { n: 5, title: 'Broken Links', sub: 'Flags, missing links and the sending address', lesson: 'objects', who: 'tim',
    intro: 'Links and flags: an actuator object that cannot be written, a push button that never transmits, a link that is gone or a status address that became the sending address. The Group Monitor shows you where the telegram stops.' },
  { n: 6, title: 'Not Downloaded', sub: 'Pending downloads, unloaded devices and programming mode', lesson: 'program', who: 'lena',
    intro: 'The project file is right – but is it in the devices? Look at the Adr Prg Par Grp Cfg columns: changes that were never downloaded, a device without application, a device still in programming mode.' },
  { n: 7, title: 'Strange Behaviour', sub: 'Parameters: inverted outputs, wrong channel functions, disabled channels', lesson: 'dpt', who: 'ruben',
    intro: 'Everything is linked and programmed, yet the client complains: a light that is on when it should be off, a button that only switches on, a dimmer channel that only switches. The answer is in the parameters.' },
  { n: 8, title: 'Service Rounds', sub: 'Complete installations with mixed faults', lesson: 'trouble', who: 'lena',
    intro: 'Real service calls rarely have one cause. Wiring, addresses, links, downloads and parameters – all mixed. Work systematically: bus voltage first, then programming, then links and parameters.' },
  { n: 9, title: 'Monitor Detective', sub: 'Fault finding with the Group Monitor', lesson: 'trouble', who: 'lena',
    intro: 'Use the Group Monitor like a professional: press a button, watch which telegram appears – or does not – and follow it to the receiver. Every fault leaves a trace.' },
  { n: 10, title: 'Line Trouble', sub: 'Couplers, filter tables and line power supplies', lesson: 'couplers', who: 'tim',
    intro: 'Multi-line buildings fail in their own way: a filter table that blocks a telegram, a line coupler with the wrong address, a dead line power supply, a device addressed in the wrong line.' },
  { n: 11, title: 'Master Troubleshooter', sub: 'Every kind of fault in large buildings', lesson: 'trouble', who: 'ivo',
    intro: 'Ivo de Wit, examiner. These installations have everything: several lines and many faults of every kind, without a list of hints. Find them all and you are a Master Troubleshooter.' },
];
const TROUBLE_TOTAL = TROUBLE_CHAPTERS.length * 100;

/* ------------------------------- the faults --------------------------------
   each fault gets the scenario and a function f, changes the installation and returns a hint – or null when it
   does not apply (then another fault is tried) */
const T_FAULTS = {
  // wiring
  polarity: (X, f) => { const B = P.dev(X.p, f.btn); let n = 0; for (const w of X.p.wires) { if (w.b === `${B.id}:B+`) { w.b = `${B.id}:B-`; n++; } else if (w.b === `${B.id}:B-`) { w.b = `${B.id}:B+`; n++; } } return n ? `"${B.name}": check the bus polarity (red +, black −).` : null; },
  busOpen: (X, f) => { const B = P.dev(X.p, f.btn), m = X.p.wires.length; X.p.wires = X.p.wires.filter(w => w.b !== `${B.id}:B-`); return X.p.wires.length < m ? 'Somewhere a bus core is not connected.' : null; },
  lampOut: (X, f) => { const A = P.dev(X.p, f.act), L = P.dev(X.p, f.load); if (CAT[L.cat].load === 'blind' || CAT[L.cat].load === 'dali' || CAT[A.cat].ch < 2) return null; const w = X.p.wires.find(w => w.b === `${L.id}:L` && w.a.startsWith(A.id + ':')); if (!w) return null; w.a = `${A.id}:O${(f.ch % CAT[A.cat].ch) + 1}`; return 'A load is connected to the wrong actuator output.'; },
  neutral: (X, f) => { const L = P.dev(X.p, f.load), m = X.p.wires.length; if (CAT[L.cat].load === 'blind') return null; X.p.wires = X.p.wires.filter(w => w.b !== `${L.id}:N`); return X.p.wires.length < m ? `"${L.name}" is missing its neutral conductor.` : null; },
  mainsAct: (X, f) => { const A = P.dev(X.p, f.act), m = X.p.wires.length; X.p.wires = X.p.wires.filter(w => w.b !== `${A.id}:L`); return X.p.wires.length < m ? 'An actuator has no 230 V supply.' : null; },
  psuN: (X) => { const s = U.pick(X.r, X.S.devs.psus), m = X.p.wires.length; X.p.wires = X.p.wires.filter(w => w.b !== `${s.id}:N`); return X.p.wires.length < m ? 'A whole line is dead – is its power supply fed?' : null; },
  colour: (X) => { const ws = X.p.wires.filter(w => !w.bad); if (!ws.length) return null; const w = U.pick(X.r, ws); w.color = U.pick(X.r, Object.keys(WIRE_COLORS).filter(c => c !== w.color)); return 'A wire has the wrong colour – check the colour code.'; },
  bypass: (X) => { const ld = U.pick(X.r, X.p.devices.filter(x => CAT[x.cat].load === 'lamp' || CAT[x.cat].load === 'dim')); if (!ld) return null; X.p.wires.push({ id: U.uid('w'), a: 'supply:L', b: `${ld.id}:L`, color: 'brown' }); return 'A lamp is connected directly to the mains and bypasses its actuator.'; },
  pe: (X) => { const ld = U.pick(X.r, X.p.devices.filter(x => CAT[x.cat].kind === 'load' && CAT[x.cat].terms.includes('PE') && X.p.wires.some(w => w.b === `${x.id}:PE`))); if (!ld) return null; X.p.wires = X.p.wires.filter(w => w.b !== `${ld.id}:PE`); X.needPE = true; return `"${ld.name}" has no protective earth (PE).`; },
  // building structure (the installation still works – the project file is wrong)
  misplace: (X, f) => { const d = P.dev(X.p, U.pick(X.r, [f.load, f.btn])), other = X.S.rooms.filter(r => r.id !== d.space); if (!other.length || !X.S.rooms.some(r => r.id === d.space)) return null; d.space = U.pick(X.r, other).id; return `"${d.name}" is filed in the wrong room.`; },
  unplace: (X, f) => { const d = P.dev(X.p, f.load); if (!d.space) return null; d.space = null; return `"${d.name}" is in "Unplaced devices".`; },
  distOut: (X, f) => { const A = P.dev(X.p, f.act); if (A.space !== X.S.dist.id) return null; A.space = U.pick(X.r, X.S.rooms).id; return `"${A.name}" is a DIN-rail device but is filed in a room.`; },
  roomName: (X) => { const rm = U.pick(X.r, X.S.rooms), sp = P.space(X.p, rm.id), want = X.roomTarget[rm.id].name; if (sp.name !== want) return null; sp.name = U.pick(X.r, [`Room ${U.int(X.r, 2, 9)}`, want.slice(0, -1), want.toLowerCase().replace(/ /g, ''), 'New room']); return `A room has the wrong name – compare with the floor plan.`; },
  floorMove: (X) => { const floors = X.p.spaces.filter(s => s.type === 'floor'); if (floors.length < 2) return null; const rm = U.pick(X.r, X.S.rooms), sp = P.space(X.p, rm.id); sp.parent = U.pick(X.r, floors.filter(x => x.id !== sp.parent)).id; return `A room hangs under the wrong floor.`; },
  // individual addresses (changed in the project – the devices must be downloaded again)
  dupIA: (X) => { const ds = U.shuffle(X.r, X.bus.filter(x => !isCouplerDev(x) && x.ia)); if (ds.length < 2) return null; const a = ds[0], b = ds.find(x => x.line === a.line && x.id !== a.id); if (!b) return null; b.ia = a.ia; return 'Two devices have the same individual address.'; },
  zeroIA: (X) => { const d = U.pick(X.r, X.bus.filter(x => !isCouplerDev(x) && x.ia && !x.ia.endsWith('.0'))); if (!d) return null; d.ia = `${d.line}.0`; return `"${d.name}" has device number 0 – that is reserved for couplers.`; },
  noIA: (X) => { const d = U.pick(X.r, X.bus.filter(x => !isCouplerDev(x) && x.ia)); if (!d) return null; d.ia = null; return `"${d.name}" has no individual address.`; },
  wrongLine: (X) => { if (X.S.lineIds.length < 2) return null; const d = U.pick(X.r, X.bus.filter(x => !isCouplerDev(x) && x.ia)); if (!d) return null; const ln = U.pick(X.r, X.S.lineIds.filter(l => l !== d.line)); d.ia = `${ln}.${P.nextFreeDevNum(X.p, ln)}`; return `"${d.name}" carries an address of another line than the one it is wired to.`; },
  couplerIA: (X) => { const c = U.pick(X.r, X.S.devs.couplers); if (!c) return null; c.ia = `${c.line}.${U.int(X.r, 20, 60)}`; return 'A line coupler does not have device number 0.'; },
  // group addresses
  dpt: (X, f) => { const g = P.gaByAddr(X.p, ADDR.ga(U.pick(X.r, f.gas))); if (!g) return null; g.dpt = U.pick(X.r, ['1.001', '1.008', '3.007', '5.001', '9.001', '1.005'].filter(x => x !== g.dpt)); return `A group address has the wrong datapoint type.`; },
  gaGone: (X, f) => { const g = P.gaByAddr(X.p, ADDR.ga(f.gas[0])); if (!g) return null; X.p.gas = X.p.gas.filter(x => x.id !== g.id); for (const d of X.p.devices) for (const k in d.links) d.links[k] = d.links[k].filter(id => id !== g.id); X.relo(...X.p.devices.filter(d => CAT[d.cat].bus)); return `A group address was deleted.`; },
  wrongGA: (X, f) => { const A = P.dev(X.p, f.act), g0 = f.gas[0], cur = P.gaByAddr(X.p, ADDR.ga(g0)); if (!cur) return null; const k = Object.keys(A.links).find(k => k.startsWith(f.ch + '.') && A.links[k].includes(cur.id)); if (!k) return null; const g = P.addGA(X.p, g0.main, 7, U.int(X.r, 100, 200), 'Spare', g0.dpt); A.links[k] = [g.id]; X.relo(A); return 'An actuator listens to a different group address than the push button sends to.'; },
  // links and flags
  flagW: (X, f) => { const A = P.dev(X.p, f.act), k = Object.keys(A.links).find(k => k.startsWith(f.ch + '.')); if (!k) return null; A.flags[k] = { c: true, r: false, w: false, t: false, u: false }; X.relo(A); return 'An actuator input object cannot be written.'; },
  flagT: (X, f) => { const B = P.dev(X.p, f.btn), k = Object.keys(B.links).find(k => f.X ? k.startsWith(f.X + '.') : true); if (!k) return null; B.flags[k] = { c: true, r: false, w: true, t: false, u: false }; X.relo(B); return 'A sensor object never transmits.'; },
  noLink: (X, f) => { const A = P.dev(X.p, f.act), k = Object.keys(A.links).find(k => k.startsWith(f.ch + '.') && A.links[k].length); if (!k) return null; delete A.links[k]; X.relo(A); return 'An actuator object is not linked at all.'; },
  sendOrder: (X, f) => { const B = P.dev(X.p, f.btn), k = f.X && `${f.X}.sw`; if (!f.status || !k || !B.links[k] || B.links[k].length < 2) return null; B.links[k].reverse(); X.relo(B); return 'A push button sends to its status address – the sending address must be the first one.'; },
  // commissioning
  stale: (X, f) => { const B = P.dev(X.p, f.btn); if (!B.loadedApp) return null; B.loadedApp = P.snapshot(X.p, B); B.loadedApp.links = {}; return 'The project is right, but was it downloaded? Check the Grp column.'; },
  staleParam: (X, f) => { const B = P.dev(X.p, f.btn); if (!f.X || !B.loadedApp) return null; B.loadedApp = P.snapshot(X.p, B); B.loadedApp.params = Object.assign({}, B.loadedApp.params, { [`${f.X}.func`]: 'off' }); return 'A parameter change was never downloaded (Par column).'; },
  noApp: (X, f) => { const A = P.dev(X.p, f.act); if (!A.loadedApp) return null; A.loadedApp = null; return `"${A.name}" was replaced – the new device has no application yet.`; },
  progMode: (X) => { const d = U.pick(X.r, X.bus.filter(x => !x.prog)); if (!d) return null; d.prog = true; return 'A device was left in programming mode.'; },
  noConn: (X) => { if (!X.p.connection) return null; X.p.connection = null; return 'No bus connection is selected.'; },
  // parameters
  nc: (X, f) => { const A = P.dev(X.p, f.act); if (CAT[A.cat].app !== 'switch') return null; A.params[`${f.ch}.mode`] = 'nc'; X.relo(A); return 'An output behaves inverted – check its operating mode.'; },
  react: (X, f) => { if (!f.X || f.kind !== 'switch') return null; const B = P.dev(X.p, f.btn); B.params[`${f.X}.react`] = U.pick(X.r, ['on', 'off']); X.relo(B); return 'A push button can only switch in one direction.'; },
  funcOff: (X, f) => { if (!f.X) return null; const B = P.dev(X.p, f.btn); B.params[`${f.X}.func`] = 'off'; for (const k of Object.keys(B.links)) if (k.startsWith(f.X + '.')) delete B.links[k]; X.relo(B); return 'A push button channel is disabled in the parameters.'; },
  funcWrong: (X, f) => { if (!f.X || !(f.kind === 'dim' || f.kind === 'blind' || f.kind === 'dali')) return null; const B = P.dev(X.p, f.btn); delete B.params[`${f.X}.func`]; X.relo(B); return `A push button channel is set to "Switching" instead of ${f.kind === 'blind' ? '"Blind"' : '"Dimming"'}.`; },
  // lines
  filter: (X) => { const c = U.pick(X.r, X.S.devs.couplers.filter(c => c.loadedApp)); if (!c) return null; c.loadedApp = Object.assign({}, c.loadedApp, { filter: [] }); return 'Telegrams do not pass from one line to another – filter table!'; },
};
const T_POOLS = [
  ['polarity', 'busOpen', 'lampOut', 'neutral', 'mainsAct', 'psuN', 'colour', 'bypass', 'pe'],
  ['misplace', 'misplace', 'unplace', 'distOut', 'roomName', 'floorMove'],
  ['dupIA', 'zeroIA', 'noIA', 'dupIA', 'wrongLine', 'couplerIA'],
  ['dpt', 'dpt', 'gaGone', 'wrongGA'],
  ['flagW', 'flagT', 'noLink', 'sendOrder', 'wrongGA'],
  ['stale', 'staleParam', 'noApp', 'progMode', 'noConn'],
  ['nc', 'react', 'funcOff', 'funcWrong'],
  ['polarity', 'busOpen', 'neutral', 'mainsAct', 'dupIA', 'noIA', 'dpt', 'flagW', 'noLink', 'stale', 'noApp', 'nc', 'react', 'funcWrong'],
  ['flagW', 'flagT', 'wrongGA', 'stale', 'polarity', 'busOpen', 'lampOut', 'nc', 'react', 'neutral', 'funcOff', 'mainsAct'],
  ['filter', 'filter', 'psuN', 'couplerIA', 'wrongLine', 'busOpen', 'stale'],
  null,   // all faults
];
/* the faults of the first levels of a subject: only the easiest ones */
const T_EASY = { 0: ['polarity', 'busOpen', 'neutral', 'mainsAct'], 1: ['misplace', 'unplace'], 2: ['dupIA', 'noIA'], 3: ['dpt', 'gaGone'], 4: ['flagW', 'flagT', 'noLink'], 5: ['stale', 'noApp'], 6: ['nc', 'funcOff'], 9: ['filter', 'psuN'] };

const T_COMPLAINTS = {
  0: ['Since the electrician was here, half of the lights are dead.', 'A push button does nothing at all – its LED stays dark.', 'Something smells hot in the distribution board and lights do not react.'],
  1: ['The installation works, but nobody can find anything in the project file.', 'The new technician spent an hour looking for a device in the wrong room.', 'Before we hand over the documentation, the building view must be correct.'],
  2: ['A colleague typed the addresses by hand – now downloads fail and devices answer twice.', 'ETS reports an address conflict on the line.', 'After a device swap the addressing is a mess.'],
  3: ['The visualisation shows nonsense values and some functions stopped working.', 'A colleague "cleaned up" the group addresses.', 'Since the last change, a function no longer reacts.'],
  4: ['The push button sends, but the light does not react.', 'The status LED of a push button lies.', 'One function stopped working after a change in the links.'],
  5: ['We made all the changes in ETS – but the building still behaves like before.', 'A device was replaced last week and does nothing since then.', 'The download log looks incomplete.'],
  6: ['A light is on when it should be off.', 'A push button only switches on, never off.', 'The dimmer button only switches – dimming does not work.'],
  7: ['Several things are broken – the client is not amused.', 'A whole list of complaints after the last renovation.', 'Nothing works the way it should.'],
  8: ['Some lights do not work anymore!', 'Half of the house reacts, the other half does not.', 'Strange behaviour of the lights and blinds.'],
  9: ['Buttons on the first floor cannot switch the lights in the distribution board line.', 'One line is completely dead.', 'Since the extension, telegrams do not cross the lines.'],
  10: ['The whole building is a disaster – every kind of fault.', 'The last installer went bankrupt and left this behind.', 'The final service call: everything at once.'],
};

/* checks for the subjects whose faults do not show in the function test */
const tBuildingOk = (p, T) => Object.keys(T).every(id => { const d = P.dev(p, id), sp = d && P.space(p, d.space); return sp && sp.type === T[id].type && sp.name === T[id].name && (!T[id].parent || (P.space(p, sp.parent) || {}).name === T[id].parent); });
const tRoomsOk = (p, R) => Object.keys(R).every(id => { const sp = P.space(p, id); return sp && sp.name === R[id].name && (P.space(p, sp.parent) || {}).name === R[id].parent; });
const tIaOk = p => { const bus = p.devices.filter(x => CAT[x.cat].bus), a = bus.map(x => x.ia); return a.every(Boolean) && new Set(a).size === a.length && bus.every(x => isCouplerDev(x) ? x.ia.endsWith('.0') : !x.ia.endsWith('.0')); };
const tLinesOk = (p, S) => p.devices.filter(x => CAT[x.cat].bus && S.lineOf[x.id]).every(x => (x.ia || '').startsWith(S.lineOf[x.id] + '.'));
const tGaOk = (p, S) => S.plan.every(g => { const x = P.gaByAddr(p, ADDR.ga(g)); return x && x.dpt === g.dpt; });

function troubleMake(r, s, k, d) {
  const ms = k % 10 === 9;
  // installation size
  const n = Math.min(10, 2 + Math.floor(d * 4) + (ms ? 1 : 0) + (s >= 7 ? 1 : 0));
  const kinds = d < 0.25 ? ['switch', 'switch', 'dim'] : d < 0.55 ? ['switch', 'switch', 'dim', 'blind'] : ['switch', 'dim', 'blind', 'heat', 'presence', 'dali'];
  const lines = s === 9 ? 2 + (k >= 50 ? 1 : 0) : s === 10 && k >= 30 ? 2 + (k >= 70 ? 1 : 0) : s === 2 && k >= 50 ? 2 : 1;
  const rooms = s === 1 ? Math.min(6, 2 + Math.floor(d * 4)) : Math.min(6, 1 + Math.ceil(n / 2));
  const statusP = s === 4 ? 0.6 : 0.3;
  const S = build(r, { rooms, funcs: funcMix(r, n, kinds, statusP), gas: true, links: true, ia: true, wired: true, programmed: true, lines });
  const p = S.p, O = [];
  // what "correct" is, before anything is broken
  const placeT = {}, roomT = {};
  for (const x of p.devices) { const sp = P.space(p, x.space); if (sp) placeT[x.id] = { type: sp.type, name: sp.name, parent: (P.space(p, sp.parent) || {}).name }; }
  for (const rm of S.rooms) roomT[rm.id] = { name: rm.name, parent: (P.space(p, rm.parent) || {}).name };
  // break it
  const nf = Math.min(7, (s === 10 ? 2 + Math.floor(d * 4) : s === 7 || s === 8 ? 1 + Math.floor(d * 3.5) : 1 + Math.floor(d * 2.6)) + (ms ? 1 : 0));
  const pool = k < 15 && T_EASY[s] ? T_EASY[s] : T_POOLS[s] || [...new Set(T_POOLS.filter(Boolean).flat())];
  const X = { r, S, p, bus: p.devices.filter(x => CAT[x.cat].bus), roomTarget: roomT, relo: (...ds) => { for (const dv of ds) if (dv.loadedApp) dv.loadedApp = P.snapshot(p, dv); } };
  const hints = [], used = new Set();
  const fs = U.shuffle(r, S.funcs);
  for (let i = 0, tries = 0; hints.length < nf && tries < 60; tries++, i++) {
    const t = U.pick(r, pool), f = fs[i % fs.length];
    if (used.has(t + f.load) || (used.has(t) && tries < 20 && pool.length > 2)) continue;
    const h = T_FAULTS[t](X, f);
    if (h) { hints.push(h); used.add(t); used.add(t + f.load); }
  }
  // objectives
  const wiringF = hints.length && T_POOLS[0].some(t => used.has(t)) || s === 0 || s >= 7;
  for (const f of S.funcs) O.push({ t: `Works: ${fnText(f)}`, c: p => fnWorks(p, 'real', f), how: 'Operate it in the Simulator and watch the Group Monitor: is a telegram sent? Who receives it? Then check wiring, addresses, links, flags, parameters and downloads.' });
  if (wiringF) {
    O.push({ t: 'No wiring errors or warnings (bus, mains, loads)', c: (p, x) => p.wires.length > 0 && !x.w.errors.length && !x.w.warnings.length, how: 'Cabinet view: devices with a red status have a wiring problem. Check polarity, open cores, L/N/PE.' });
    O.push({ t: 'All wires have the correct colour', c: p => p.wires.length > 0 && !p.wires.some(w => w.bad), how: 'Red/black for the bus, brown L, blue N, grey switched outputs, green-yellow PE.' });
    if (X.needPE) O.push({ t: 'Every load with a PE terminal is earthed (green-yellow)', c: (p, x) => p.devices.filter(d => CAT[d.cat].kind === 'load' && CAT[d.cat].terms.includes('PE')).every(d => { const m = x.w.loadMap[d.id]; return m && m.peOk; }), how: 'Connect the PE bar to the PE terminal of the load with a green-yellow wire.' });
  }
  if (s === 1 || (s === 10 && ['misplace', 'unplace', 'distOut', 'roomName', 'floorMove'].some(t => used.has(t)))) {
    O.push({ t: 'Every device is in the room (or distribution board) where it really is', c: p => tBuildingOk(p, placeT), how: 'The device names tell you the room ("Push button Kitchen", "Kitchen ceiling light"). DIN-rail devices belong in the distribution board. Drag devices in the Buildings view or change "Room" in Properties.' });
    O.push({ t: 'Room names and floors match the floor plan', c: p => tRoomsOk(p, roomT), how: 'Compare the Buildings view with the floor plan in the mission text. Rename rooms in Properties; drag a room onto the right floor.' });
  }
  if (s === 2 || s === 9 || s >= 7) {
    O.push({ t: 'Every individual address is unique and valid (couplers x.y.0, all other devices 1–255)', c: p => tIaOk(p), how: 'Topology view: look for duplicates, ".0" on normal devices and devices without an address.' });
    if (S.lineIds.length > 1) O.push({ t: 'Every device has an address in the line it is wired to', c: p => tLinesOk(p, S), how: 'The line follows from the power supply / line coupler the device is wired to (Cabinet).' });
  }
  if (s === 3 || s >= 7) O.push({ t: 'Every group address exists with the datapoint type of its function', c: p => tGaOk(p, S), how: 'Switching 1.001, up/down 1.008, stop 1.007, dimming 3.007, control value 5.001, wind alarm 1.005.' });
  if (s === 5 || s >= 7) { O.push({ t: 'No device is left in programming mode', c: p => !p.devices.some(x => x.prog), how: 'Press the programming button of a device with a lit LED to switch it off – or download its address.' }); O.push({ t: 'A bus connection is selected', c: p => !!p.connection, how: 'Commissioning → <b>Bus Connection</b>.' }); }
  O.push({ t: 'All devices are programmed (no pending downloads)', c: p => allProgrammed(p), how: 'Download every device whose Adr Prg Par Grp Cfg columns are not all ✓ – after you corrected it.' });
  // floor plan for the building subject
  const plan = s === 1 || O.some(o => /floor plan/.test(o.t)) ? ` Floor plan: ${[...new Set(Object.values(roomT).map(x => x.parent))].map(fl => `<b>${U.esc(fl)}</b> – ${Object.values(roomT).filter(x => x.parent === fl).map(x => U.esc(x.name)).join(', ')}`).join('; ')}.` : '';
  const count = k >= 70 ? 'Find and fix all faults – nobody knows how many there are.' : `Find and fix ${hints.length} fault${hints.length > 1 ? 's' : ''}.`;
  const tip = k < 20 && hints.length ? ` <i>Tip: ${U.esc(hints[0])}</i>` : '';
  const fixSpaces = p => {   // restores the building structure (the reference solution also re-does everything else)
    for (const id in roomT) { const sp = P.space(p, id); if (sp) { sp.name = roomT[id].name; sp.parent = p.spaces.find(x => x.type === 'floor' && x.name === roomT[id].parent).id; } }
    for (const id in placeT) { const d = P.dev(p, id), T = placeT[id]; if (d) d.space = p.spaces.find(x => x.type === T.type && x.name === T.name && (!T.parent || (P.space(p, x.parent) || {}).name === T.parent)).id; }
  };
  const view = s === 0 ? 'cabinet' : s === 1 ? 'buildings' : s === 2 || s === 9 ? 'topology' : s === 3 || s === 4 ? 'groups' : 'sim';
  return { S, p, O, view, faults: hints, fixSpaces, brief: `Service call from ${S.client}: "${U.pick(r, T_COMPLAINTS[s])}" ${count}${plan}${tip}` };
}

function getTroubleLevel(n) {
  const t = n - TROUBLE_BASE, c = Math.floor((t - 1) / 100), k = (t - 1) % 100, ch = TROUBLE_CHAPTERS[c], d = Math.min(1, k / 99);
  const lv = { n, course: 3, trouble: true, chapter: ch, chapIdx: 33 + c, k, type: 'trouble', base: 'trouble', typeName: 'Troubleshooting', milestone: k % 10 === 9, guided: false };
  lv.title = `Service ${ch.n}-${String(k + 1).padStart(2, '0')}  ${ch.title}${lv.milestone ? ' ★ Milestone' : ''}`;
  lv.make = () => withLevelIds(n, () => troubleMake(U.rng(n * 2654435761 + 98765), c, k, d));
  return lv;
}
