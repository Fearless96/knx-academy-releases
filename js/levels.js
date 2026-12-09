/* =====================================================================
   KNX Academy – Story mode: chapters, 1000 procedurally built levels
   ===================================================================== */
'use strict';

const CAST = {
  tim: { name: 'Tim Vermeer', role: 'Master electrician – your mentor', av: 'TV', col: '#2e9d6b' },
  ruben: { name: 'Ruben Smit', role: 'Project manager', av: 'RS', col: '#3a6fd8' },
  lena: { name: 'Lena Okafor', role: 'Service technician', av: 'LO', col: '#c0663a' },
  ivo: { name: 'Ivo de Wit', role: 'KNX examiner', av: 'IW', col: '#7a4fc4' },
};
const CLIENTS = ['the Jansen family', 'Mrs. de Vries', 'Bakery Brood & Co', 'Dr. Haddad', 'the Peters family', 'Café Zonnig', 'Mr. Kowalski', 'Studio Lumen', 'the Moreau family', 'Hotel Duinzicht', 'Ms. Andersen', 'Library West', 'the Nguyen family', 'Office Park Delta', 'Mr. Rossi', 'Kindergarten Kleurrijk', 'Dental clinic Smile', 'the van Dijk family', 'Fitness Pulse', 'Gallery Noord'];
const ROOM_NAMES = ['Living room', 'Kitchen', 'Bedroom', 'Bathroom', 'Office', 'Hallway', 'Dining room', 'Kids room', 'Guest room', 'Garage', 'Laundry', 'Attic', 'Meeting room', 'Reception', 'Storage', 'Workshop', 'Studio', 'Lounge'];
const RANKS = ['Apprentice', 'Junior Installer', 'Building Planner', 'Installer', 'Senior Installer', 'Commissioning Engineer', 'System Integrator', 'Project Engineer', 'Troubleshooting Expert', 'Topology Specialist', 'KNX Master Integrator'];

const CHAPTERS = [
  { n: 1, title: 'First Day on Site', sub: 'Bus cable, power supply and wiring', lesson: 'wiring', who: 'tim',
    intro: 'Welcome to Voltara Installations! I am Tim, I will be your mentor. Before we program anything, you must be able to build a working KNX bus: power supply, red and black cores, and 230 V kept far away from the bus. Let\'s get our hands dirty in the distribution board.' },
  { n: 2, title: 'Building the Building', sub: 'Building structure, floors, rooms and device placement', lesson: 'design', who: 'ruben',
    intro: 'Hi, I\'m Ruben, project manager. Every good project starts in the Buildings view: building, floors, rooms and distribution boards – exactly like the architect\'s floor plan. Then every device gets its place. Later we even give each floor its own line.' },
  { n: 3, title: 'Every Device Needs an Address', sub: 'Topology and individual addresses', lesson: 'topology', who: 'tim',
    intro: 'Good wiring! Now every bus device needs its own individual address: Area.Line.Device. Couplers get number 0, normal devices start at 1, and no address may exist twice. You\'ll work in the Topology view.' },
  { n: 4, title: 'Speaking in Groups', sub: 'Group addresses and datapoint types', lesson: 'ga', who: 'ruben',
    intro: 'Ruben again. Our clients don\'t care about addresses – they want functions. Functions travel over group addresses: Main/Middle/Sub. Give each one a clear name and the correct datapoint type.' },
  { n: 5, title: 'Making Connections', sub: 'Group objects, links and flags', lesson: 'objects', who: 'tim',
    intro: 'Now we connect the dots: link the group objects of push buttons and actuators to group addresses. Remember: the first address is the sending one, sensors need C+T, actuators need C+W. Status feedback keeps toggle buttons honest.' },
  { n: 6, title: 'Download Day', sub: 'Commissioning and programming', lesson: 'program', who: 'lena',
    intro: 'Hey, Lena here from service. A project is worth nothing until it is in the devices! Select a bus connection, press the programming button, download the individual address, then the application. Watch the Adr Prg Par Grp Cfg columns.' },
  { n: 7, title: 'Lights, Blinds, Action!', sub: 'Dimming, blinds, heating, presence and parameters', lesson: 'dpt', who: 'ruben',
    intro: 'Clients want more than on/off. Dimming (3.007 and 5.001), blinds (1.008 and 1.007), heating control values and presence detectors. Parameters decide which group objects appear – explore them!' },
  { n: 8, title: 'The Smart Apartment', sub: 'Complete projects from start to finish', lesson: 'design', who: 'ruben',
    intro: 'You\'re ready for complete jobs. Every apartment: check the wiring, create the group addresses, link, program and then test it yourself in the Building Simulator before the client arrives.' },
  { n: 9, title: 'The Troubleshooter', sub: 'Fault finding with the Group Monitor', lesson: 'trouble', who: 'lena',
    intro: 'Service calls! Other installers left faulty installations. Use the Group Monitor and the troubleshooting checklist: bus voltage, programming, group addresses, DPTs, flags, parameters and the load wiring.' },
  { n: 10, title: 'Tower of Lines', sub: 'Multiple lines, couplers and filter tables', lesson: 'couplers', who: 'tim',
    intro: 'Big buildings need more than one line. Every line has its own power supply and a line coupler x.y.0 with a filter table. Forget to re-program a coupler after adding links and the telegram stops at the border.' },
  { n: 11, title: 'Master Integrator', sub: 'Final exams – everything combined', lesson: 'design', who: 'ivo',
    intro: 'I am Ivo de Wit, examiner. These are your final assessments: theory, complete projects, multi-line buildings and nasty faults. Pass all of them and you are a KNX Master Integrator.' },
];

/* ------------------------------- Check helpers --------------------------- */
function fnWorks(p, mode, f) {
  const s = new BusSim(p, mode, {});
  const B = P.dev(p, f.btn), L = P.dev(p, f.load);
  if (!B || !L) return false;
  const st = () => s.loadState(L);
  try {
    if (f.kind === 'switch') { s.pressButton(B, f.X, 'press'); const a = st().v > 0; s.pressButton(B, f.X, 'press'); const b = st().v === 0; s.pressButton(B, f.X, 'press'); return a && b && st().v > 0; }
    if (f.kind === 'wind') { const A = P.dev(p, f.act), sa = s.state(A); sa.tgt[f.ch] = 100; sa.pos[f.ch] = 100; s.measure(B, 'wind', 2); const a = st().tgt === 100; s.measure(B, 'wind', 22); return a && st().tgt === 0; }
    if (f.kind === 'vent') { s.measure(B, 'co2', 1600); const a = st().v > 0; s.measure(B, 'co2', 520); return a && st().v === 0; }
    if (f.kind === 'dim' || f.kind === 'dali') { s.sendCO(B, `${f.X}.dim`, 0x0B); s.run(); s.sendCO(B, `${f.X}.dim`, 0x0B); s.run(); const a = st().v > 0; s.sendCO(B, `${f.X}.sw`, 0); s.run(); const b = st().v === 0; s.sendCO(B, `${f.X}.sw`, 1); s.run(); return a && b && st().v > 0; }
    if (f.kind === 'blind') { s.sendCO(B, `${f.X}.ud`, 1); s.run(); const a = st(); const ok1 = a.tgt === 100 && !a.swapped; s.sendCO(B, `${f.X}.ud`, 0); s.run(); return ok1 && st().tgt === 0; }
    if (f.kind === 'presence') { s.sendCO(B, 'out', 1); s.run(); const a = st().v > 0; s.sendCO(B, 'out', 0); s.run(); return a && st().v === 0; }
    if (f.kind === 'heat') { const ss = s.state(B); ss.temp = 18; ss.sp = 21; s.rtcUpdate(B); s.run(); const a = st().v >= 50; ss.temp = 23; s.rtcUpdate(B); s.run(); return a && st().v === 0; }
  } catch (e) { console.warn(e); }
  return false;
}
function statusWorks(p, mode, f) {
  const s = new BusSim(p, mode, {});
  const B = P.dev(p, f.btn), A = P.dev(p, f.act);
  if (!B || !A || !s.cfg(A) || !s.alive(A)) return false;
  s.receive(A, `${f.ch}.sw`, 1); s.run();
  const a = s.state(B).co[`${f.X}.sw`] === 1;
  s.receive(A, `${f.ch}.sw`, 0); s.run();
  return a && s.state(B).co[`${f.X}.sw`] === 0;
}
function centralWorks(p, mode, c) {
  const s = new BusSim(p, mode, {});
  const B = P.dev(p, c.btn); if (!B) return false;
  for (const f of c.targets) { const A = P.dev(p, f.act); if (!A || !s.cfg(A)) return false; s.state(A).out[String(f.ch)] = 1; }
  s.sendCO(B, `${c.X}.sw`, 0); s.run();
  return c.targets.every(f => s.loadState(P.dev(p, f.load)).v === 0);
}
function anyButtonSwitches(p, roomId, loadId) {
  const L = P.dev(p, loadId); if (!L) return false;
  for (const b of p.devices.filter(d => d.space === roomId && CAT[d.cat].app === 'button')) {
    for (let i = 0; i < CAT[b.cat].ch; i++) {
      const s = new BusSim(p, 'real', {}), X = CH[i];
      if (!s.cfg(b)) continue;
      s.sendCO(b, `${X}.sw`, 1); s.run(); const a = s.loadState(L).v > 0;
      s.sendCO(b, `${X}.sw`, 0); s.run();
      if (a && s.loadState(L).v === 0) return true;
    }
  }
  return false;
}
const allProgrammed = p => p.devices.filter(d => CAT[d.cat].bus).every(d => { const s = P.status(p, d); return s && s.all; });
const nameHas = (n, want) => (n || '').toLowerCase().includes(want.toLowerCase());

/* ----------------------------- Scenario builder -------------------------- */
const KIND_INFO = {
  switch: { act: 'switch', load: 'lamp', label: 'ceiling light', sensor: 'button' },
  dim: { act: 'dimmer', load: 'dlamp', label: 'dimmable light', sensor: 'button' },
  blind: { act: 'blind', load: 'motor', label: 'blind', sensor: 'button' },
  heat: { act: 'heating', load: 'valve', label: 'radiator valve', sensor: 'rtc' },
  presence: { act: 'switch', load: 'lamp', label: 'presence light', sensor: 'presence' },
  dali: { act: 'dali', load: 'dalilamp', label: 'LED panel (DALI)', sensor: 'button' },
  wind: { act: 'blind', load: 'motor', label: 'awning', sensor: 'weather' },
  vent: { act: 'switch', load: 'lamp', label: 'ventilation fan', sensor: 'aq' },
};
/* product families: levels pick any product of the right kind, so every catalogue item appears in the game */
const FAM = pred => Object.keys(CAT).filter(k => pred(CAT[k]));
const FAMS = {
  switch: FAM(c => c.app === 'switch'), dimmer: FAM(c => c.app === 'dimmer' && !c.dali), dali: FAM(c => c.dali), blind: FAM(c => c.app === 'blind'), heating: FAM(c => c.app === 'heating'),
  button: FAM(c => c.app === 'button' && !c.aux), rtc: FAM(c => c.app === 'rtc'), presence: FAM(c => c.app === 'presence' && !c.outdoor), weather: FAM(c => c.app === 'weather'), aq: FAM(c => c.app === 'aq'),
  psu: FAM(c => c.psu && !c.auxOut), meter: FAM(c => c.app === 'meter'), logic: FAM(c => c.app === 'logic'), binary: FAM(c => c.app === 'binary'),
  din: FAM(c => c.din && c.bus && !c.coupler && c.kind !== 'actuator'),
};
FAMS.roomSensor = FAM(c => c.kind === 'sensor' && !c.din);
/* loads per function, with a fitting name */
const LOADS = { switch: ['lamp', 'wlamp', 'sock'], presence: ['lamp', 'wlamp', 'olamp'], vent: ['fan'], dim: ['dlamp', 'dstrip', 'dspot'], dali: ['dalilamp', 'dalidl'], blind: ['motor', 'rmotor'], wind: ['amotor'], heat: ['valve', 'fvalve'] };
const LOAD_LABEL = { lamp: 'ceiling light', wlamp: 'wall light', sock: 'socket', olamp: 'outdoor light', fan: 'ventilation fan', dlamp: 'dimmable light', dstrip: 'LED strip', dspot: 'spots', dalilamp: 'LED panel (DALI)', dalidl: 'downlight (DALI)', motor: 'blind', rmotor: 'shutter', amotor: 'awning', valve: 'radiator valve', fvalve: 'floor heating' };
const ACT_OPTS = { switch: FAMS.switch.map(k => [k, CAT[k].ch]), dimmer: FAMS.dimmer.map(k => [k, CAT[k].ch]), blind: FAMS.blind.map(k => [k, CAT[k].ch]), heating: FAMS.heating.map(k => [k, CAT[k].ch]), dali: FAMS.dali.map(k => [k, CAT[k].ch]) };
const ACT_NAME = { switch: 'Switch actuator', dimmer: 'Dimming actuator', blind: 'Blind actuator', heating: 'Heating actuator' };
/* a push button with enough channels for what the room needs (not much bigger) */
const pickButton = (r, need) => { const n = Math.max(1, Math.min(8, need)); return U.pick(r, FAMS.button.filter(k => CAT[k].ch >= n && CAT[k].ch <= Math.max(n, 2) + 4)); };
const ACT_CAT = { switch: ['sa4', 4], dimmer: ['da2', 2], blind: ['ba2', 2], heating: ['ha4', 4] };

function build(r, spec) {
  const client = U.pick(r, CLIENTS);
  const p = newProject(spec.title || `Project ${client}`);
  p.autoIA = spec.autoIA ?? false;
  const bld = p.spaces[0], gf = p.spaces[1];
  bld.name = spec.building || 'Building';
  const nRooms = Math.max(1, spec.rooms || 1);
  const ff = nRooms > 4 ? P.addSpace(p, 'floor', 'First floor', bld.id) : null;
  const names = U.shuffle(r, ROOM_NAMES).slice(0, nRooms);
  const rooms = names.map((n, i) => P.addSpace(p, 'room', n, ff && i >= Math.ceil(nRooms / 2) ? ff.id : gf.id));
  const dist = P.addSpace(p, 'dist', 'Distribution board', gf.id);
  const lineIds = spec.lineIds || Array.from({ length: spec.lines || 1 }, (_, i) => `1.${i + 1}`);
  const nLines = lineIds.length;
  const areaNums = [...new Set(lineIds.map(x => +x.split('.')[0]))];
  const multiArea = areaNums.length > 1;
  p.areas = areaNums.map(a => ({ a, name: `Area ${a}` }));
  p.lines = [];
  const LNAMES = ['Distribution', 'Ground floor', 'First floor', 'Second floor', 'Third floor', 'Basement'];
  for (const a of areaNums) p.lines.push({ a, l: 0, name: `Main line ${a}.0` });
  lineIds.forEach((id, i) => { const [a, l] = id.split('.').map(Number); p.lines.push({ a, l, name: `Line ${id} ${LNAMES[i % LNAMES.length]}` }); });
  const roomLine = i => (nLines > 1 && spec.sensorsOwnLine !== false) ? lineIds[1 + (i % (nLines - 1))] : lineIds[0];
  const mk = (cat, o) => P.addDevice(p, cat, Object.assign({ ia: null }, o));
  const devs = { psus: [], couplers: [], acts: [], sensors: [], loads: [], routers: [] };
  for (const id of lineIds) devs.psus.push(mk(U.pick(r, FAMS.psu), { space: dist.id, line: id, name: nLines > 1 ? `Power supply line ${id}` : 'Power supply' }));
  if (nLines > 1) for (const id of lineIds) { const c = mk('lc', { space: dist.id, name: `Line coupler ${id}` }); c._line = id; devs.couplers.push(c); }
  if (multiArea) for (const a of areaNums) {
    devs.psus.push(mk(U.pick(r, FAMS.psu), { space: dist.id, line: `${a}.0`, name: `Power supply main line ${a}.0` }));
    const ip = mk('ipr', { space: dist.id, name: `IP router area ${a}` }); ip._line = `${a}.0`; devs.routers.push(ip);
  }
  // actuators
  const actPool = {}; let actCount = {};
  const takeChannel = app => {
    let pool = actPool[app];
    if (!pool || pool.used >= pool.cap) {
      const [cat, cap] = U.pick(r, ACT_OPTS[app]);
      actCount[app] = (actCount[app] || 0) + 1;
      const label = { switch: 'Switch actuator', dimmer: 'Dimming actuator', blind: 'Blind actuator', heating: 'Heating actuator', dali: 'DALI gateway' }[app];
      const d = mk(cat, { space: dist.id, name: `${label} ${actCount[app]}` }); d._line = lineIds[0];
      devs.acts.push(d);
      pool = actPool[app] = { dev: d, used: 0, cap };
    }
    pool.used++;
    return { act: pool.dev, ch: pool.used };
  };
  // functions per room
  const funcs = [];
  const roomBtn = {};
  spec.funcs.forEach((fs, i) => {
    const ri = i % rooms.length, room = rooms[ri], info = KIND_INFO[fs.kind];
    const { act, ch } = takeChannel(info.act);
    const sameKind = funcs.filter(f => f.room === room.id && f.kind === fs.kind).length;
    const lcat = U.pick(r, LOADS[fs.kind] || [info.load]);
    const loadName = `${room.name} ${LOAD_LABEL[lcat] || info.label}${sameKind ? ' ' + (sameKind + 1) : ''}`;
    const load = mk(lcat, { space: room.id, name: loadName, feed: { act: act.id, ch } });
    devs.loads.push(load);
    let sensor, X = null;
    if (info.sensor === 'button') {
      let rb = roomBtn[room.id];
      const need = spec.funcs.filter((f, j) => j % rooms.length === ri && KIND_INFO[f.kind].sensor === 'button').length;
      if (!rb || rb.used >= CAT[rb.dev.cat].ch) {
        const cnt = rb ? rb.n + 1 : 1;
        const left = need - (rb ? rb.used : 0); const d = mk(pickButton(r, left), { space: room.id, name: `Push button ${room.name}${cnt > 1 ? ' ' + cnt : ''}` });
        d._line = roomLine(ri); devs.sensors.push(d);
        rb = roomBtn[room.id] = { dev: d, used: 0, n: cnt };
      }
      X = CH[rb.used++]; sensor = rb.dev;
      if (fs.kind === 'dim' || fs.kind === 'dali') sensor.params[`${X}.func`] = 'dim';
      if (fs.kind === 'blind') sensor.params[`${X}.func`] = 'blind';
    } else {
      const SC = { rtc: [U.pick(r, FAMS.rtc), 'Thermostat'], presence: [U.pick(r, FAMS.presence), 'Presence detector'], weather: [U.pick(r, FAMS.weather), 'Weather station'], aq: [U.pick(r, FAMS.aq), 'Air quality sensor'] }[info.sensor];
      const shared = info.sensor === 'weather' && devs.sensors.find(x => CAT[x.cat].app === 'weather');
      if (shared) sensor = shared;
      else sensor = mk(SC[0], { space: room.id, name: `${SC[1]} ${info.sensor === 'weather' ? '(roof)' : room.name}` });
      if (shared) { funcs.push({ kind: fs.kind, status: false, room: room.id, roomName: room.name, btn: sensor.id, X, act: act.id, ch, load: load.id, loadName, btnName: sensor.name, actName: act.name }); return; }
      sensor._line = roomLine(ri); devs.sensors.push(sensor);
    }
    funcs.push({ kind: fs.kind, status: !!fs.status, room: room.id, roomName: room.name, btn: sensor.id, X, act: act.id, ch, load: load.id, loadName, btnName: sensor.name, actName: act.name });
  });
  // group address plan
  const plan = [];
  const sub = {};
  const nextSub = (m, mi) => { const k = m + '/' + mi; sub[k] = (sub[k] || 0) + 1; return sub[k]; };
  const MAINS = { 1: 'Lighting', 2: 'Blinds', 3: 'Heating' };
  const MIDS = { '2/2': 'Wind alarm', '1/0': 'Switching', '1/1': 'Status', '1/2': 'Dimming', '2/0': 'Up/Down', '2/1': 'Stop', '3/0': 'Control value' };
  const addPlan = (m, mi, name, dpt, links) => { const g = { main: m, middle: mi, sub: nextSub(m, mi), name, dpt, links }; plan.push(g); return g; };
  for (const f of funcs) {
    f.gas = [];
    if (f.kind === 'switch' || f.kind === 'presence') {
      f.gas.push(addPlan(1, 0, `${f.loadName} switching`, '1.001', [[f.btn, f.kind === 'presence' ? 'out' : `${f.X}.sw`, 1], [f.act, `${f.ch}.sw`, 1]]));
      if (f.status && f.kind === 'switch') f.gas.push(addPlan(1, 1, `${f.loadName} status`, '1.001', [[f.act, `${f.ch}.st`, 1], [f.btn, `${f.X}.sw`, 0]]));
    }
    if (f.kind === 'vent') f.gas.push(addPlan(1, 0, `${f.loadName} switching`, '1.001', [[f.btn, 'vent', 1], [f.act, `${f.ch}.sw`, 1]]));
    if (f.kind === 'wind') { if (!plan.windGA) plan.windGA = addPlan(2, 2, 'Wind alarm', '1.005', [[f.btn, 'walarm', 1]]); plan.windGA.links.push([f.act, `${f.ch}.wind`, 1]); f.gas.push(plan.windGA); }
    if (f.kind === 'dim' || f.kind === 'dali') {
      f.gas.push(addPlan(1, 0, `${f.loadName} switching`, '1.001', [[f.btn, `${f.X}.sw`, 1], [f.act, `${f.ch}.sw`, 1]]));
      f.gas.push(addPlan(1, 2, `${f.loadName} dimming`, '3.007', [[f.btn, `${f.X}.dim`, 1], [f.act, `${f.ch}.rel`, 1]]));
      if (f.status) f.gas.push(addPlan(1, 1, `${f.loadName} status`, '1.001', [[f.act, `${f.ch}.sst`, 1], [f.btn, `${f.X}.sw`, 0]]));
    }
    if (f.kind === 'blind') {
      f.gas.push(addPlan(2, 0, `${f.loadName} up/down`, '1.008', [[f.btn, `${f.X}.ud`, 1], [f.act, `${f.ch}.ud`, 1]]));
      f.gas.push(addPlan(2, 1, `${f.loadName} stop`, '1.007', [[f.btn, `${f.X}.st`, 1], [f.act, `${f.ch}.st`, 1]]));
    }
    if (f.kind === 'heat') f.gas.push(addPlan(3, 0, `${f.loadName} control value`, '5.001', [[f.btn, 'ctrl', 1], [f.act, `${f.ch}.val`, 1]]));
  }
  if (spec.central && funcs.filter(f => f.kind === 'switch').length >= 2) {
    // central OFF on an extra button in the first room
    const room = rooms[0];
    const d = mk(pickButton(r, 1), { space: room.id, name: `Push button ${room.name} central` }); d._line = roomLine(0); devs.sensors.push(d);
    d.params['A.react'] = 'off';
    const targets = funcs.filter(f => f.kind === 'switch');
    const g = addPlan(1, 0, 'Central OFF all lights', '1.001', [[d.id, 'A.sw', 1], ...targets.map(f => [f.act, `${f.ch}.sw`, 0])]);
    spec._central = { btn: d.id, X: 'A', targets, ga: g, btnName: d.name };
  }
  // create GAs + links
  const created = {};
  if (spec.gas) for (const g of plan) {
    const ga = P.addGA(p, g.main, g.middle, g.sub, g.name, g.dpt); created[ADDR.ga(g)] = ga;
  }
  for (const m of p.mains) m.name = MAINS[m.num] || m.name;
  for (const m of p.middles) m.name = MIDS[m.main + '/' + m.num] || m.name;
  if (spec.gas && spec.links) for (const g of plan) {
    const ga = created[ADDR.ga(g)];
    for (const [id, key, sending] of g.links) { const d = P.dev(p, id); d.links[key] = d.links[key] || []; if (sending) d.links[key].unshift(ga.id); else d.links[key].push(ga.id); }
  }
  // extra products of the order (no function yet – mounted, wired, addressed): spec.extras = { room: [...], din: [...] }
  const short = c => CAT[c].name.replace(/ \(.*\)$/, '');
  for (const c of (spec.extras && spec.extras.room) || []) { const ri = U.int(r, 0, rooms.length - 1); const d = mk(c, { space: rooms[ri].id, name: `${short(c)} ${rooms[ri].name}` }); d._line = roomLine(ri); devs.sensors.push(d); }
  for (const c of (spec.extras && spec.extras.din) || []) { const d = mk(c, { space: dist.id, name: short(c) }); d._line = lineIds[0]; devs.sensors.push(d); }
  // devices needing auxiliary voltage -> power supply with aux output
  if (p.devices.some(d => CAT[d.cat].aux)) for (const ps of devs.psus) { ps.cat = 'psu1280'; if (ps.name === 'Power Supply 640 mA') ps.name = 'Power supply 1280 mA'; }
  // topology
  const allBus = p.devices.filter(d => CAT[d.cat].bus);
  const lineOf = {};
  for (const d of allBus) { d.line = d._line || '1.1'; lineOf[d.id] = d.line; }
  if (spec.wired) autoWire(p);
  if (spec.ia) {
    const cnt = {};
    for (const d of allBus) { if (isCouplerDev(d)) { d.ia = `${d.line}.0`; continue; } cnt[d.line] = (cnt[d.line] || 0) + 1; d.ia = `${d.line}.${cnt[d.line]}`; }
  } else for (const d of allBus) { d.ia = null; d.line = null; }
  for (const d of p.devices) delete d._line;
  if (spec.programmed) programAll(p);
  p.connection = spec.conn === false ? null : 'USB Interface';
  return { p, funcs, devs, plan, rooms, dist, client, central: spec._central, lineOf, lineIds, areaNums };
}

/* Function objective text */
const fnText = f => ({
  switch: `"${f.btnName}" channel ${f.X} switches "${f.loadName}" ON and OFF`,
  dim: `"${f.btnName}" channel ${f.X} switches and dims "${f.loadName}"`,
  blind: `"${f.btnName}" channel ${f.X} moves "${f.loadName}" up and down`,
  presence: `"${f.btnName}" switches "${f.loadName}" when someone enters`,
  heat: `"${f.btnName}" controls the valve "${f.loadName}"`,
  dali: `"${f.btnName}" channel ${f.X} switches and dims "${f.loadName}" via the DALI gateway`,
  wind: `"${f.btnName}" retracts "${f.loadName}" when the wind alarm triggers`,
  vent: `"${f.btnName}" switches "${f.loadName}" on when CO₂ is too high`,
}[f.kind]);
const fnHow = f => {
  const gl = (f.gas || []).map(g => `<b>${ADDR.ga(g)}</b> (${g.dpt})`).join(', ');
  return `Suggested group addresses: ${gl}. Link the sensor object as sending address and the actuator input object (output ${f.ch} of "${f.actName}").`;
};

/* --------------------------- Level type generators ----------------------- */
function funcMix(r, n, kinds, statusP = 0) { n = Math.min(12, n + (LVX.extraF || 0)); const out = []; for (let i = 0; i < n; i++) out.push({ kind: U.pick(r, kinds), status: r() < statusP }); return out; }
const objsFor = {
  wire(r, k, d) {
    const ms = k % 10 === 9;
    let kinds = [], nf = 0, extra = 0, lineIds = null, broken = 0, withAct = false;
    if (k < 6) extra = 1 + (k >= 3 ? 1 : 0);
    else if (k < 15) { extra = U.int(r, 2, 4); withAct = true; }
    else if (k < 35) { kinds = ['switch']; nf = U.int(r, 1, 3) + (ms ? 1 : 0); extra = U.int(r, 0, 2); }
    else if (k < 55) { kinds = ['switch', 'dim', 'blind']; nf = U.int(r, 3, 5) + (ms ? 1 : 0); extra = U.int(r, 1, 2); }
    else if (k < 75) { kinds = ['switch', 'dim', 'blind', 'heat', 'presence', 'dali', 'vent']; nf = U.int(r, 5, 7) + (ms ? 1 : 0); extra = U.int(r, 0, 2); broken = U.int(r, 2, 3); }
    else { kinds = ['switch', 'dim', 'blind', 'heat', 'presence', 'dali', 'wind', 'vent']; nf = U.int(r, 6, 9) + (ms ? 2 : 0); lineIds = ms && k >= 89 ? ['1.1', '1.2', '1.3'] : ['1.1', '1.2']; extra = U.int(r, 1, 2); broken = U.int(r, 2, 4); }
    const S = build(r, { rooms: Math.max(1, Math.min(6, Math.max(extra, Math.ceil(nf / 2)))), funcs: funcMix(r, nf, kinds.length ? kinds : ['switch']), lineIds, gas: true, links: true, ia: true, wired: false });
    const p = S.p, lines = S.lineIds;
    const roomLineOf = i => lines.length > 1 ? lines[1 + (i % (lines.length - 1))] : lines[0];
    for (let i = 0; i < extra; i++) {
      const ri = U.int(r, 0, S.rooms.length - 1), room = S.rooms[ri], cat = U.pick(r, k < 35 ? FAMS.roomSensor.filter(c => !CAT[c].aux && !CAT[c].outdoor) : FAMS.roomSensor), ln = roomLineOf(ri);
      const lbl = CAT[cat].name.replace(/ \(.*\)$/, '');
      const dv = P.addDevice(p, cat, { space: room.id, name: `${lbl} ${room.name} (${String.fromCharCode(97 + i)})`, ia: `${ln}.${P.nextFreeDevNum(p, ln)}` });
      S.lineOf[dv.id] = ln;
    }
    if (withAct) { const ac = U.pick(r, [...FAMS.switch, ...FAMS.dimmer, ...FAMS.blind]); const a = P.addDevice(p, ac, { space: S.dist.id, name: `${ACT_NAME[CAT[ac].app]} 1`, ia: `1.1.${P.nextFreeDevNum(p, '1.1')}` }); S.devs.acts.push(a); }
    if (p.devices.some(x => CAT[x.cat].aux)) for (const ps of S.devs.psus) { ps.cat = 'psu1280'; if (ps.name === 'Power Supply 640 mA') ps.name = 'Power supply 1280 mA'; }
    if (k >= 40 && r() < 0.5) { const em = P.addDevice(p, U.pick(r, [...FAMS.meter, ...FAMS.logic, ...FAMS.binary.filter(c => CAT[c].din)]), { space: S.dist.id, name: 'Energy & logic device', ia: `${lines[0]}.${P.nextFreeDevNum(p, lines[0])}` }); S.lineOf[em.id] = lines[0]; }
    const O = [];
    const psuOf = ln => S.devs.psus.find(s => s.line === ln);
    for (const s of S.devs.psus) O.push({ t: `"${s.name}" is connected to 230 V (L brown, N blue)`, c: (p, x) => x.w.dev[s.id] && x.w.dev[s.id].mains, how: 'In the Cabinet tab choose <b>Brown</b>, click the mains feed <b>L</b> and then PSU <b>L</b>. Repeat with <b>Blue</b> for N.' });
    for (const dv of p.devices.filter(x => CAT[x.cat].bus)) {
      const ps = lines.length > 1 ? psuOf(dv.line) : null;
      O.push({ t: ps ? `"${dv.name}" gets bus voltage from "${ps.name}"` : `"${dv.name}" has bus voltage`, c: (p, x) => x.w.dev[dv.id] && x.w.dev[dv.id].bus === 'ok' && (!ps || x.w.dev[dv.id].psu === ps.id), how: ps ? `This device belongs to line ${dv.line}: connect it (red/black) to the power supply of that line or to another device of that line – never to a different line.` : 'Use <b>Red</b> from PSU <b>B+</b> (or from another device B+) to this device B+, and <b>Black</b> for B−.' });
    }
    for (const ax of p.devices.filter(x => CAT[x.cat].aux)) O.push({ t: `"${ax.name}" has auxiliary voltage (A+ yellow, A− white from the PSU aux output)`, c: (p, x) => x.w.dev[ax.id] && x.w.dev[ax.id].aux === 'ok', how: 'Connect PSU <b>A+</b> to the device A+ with <b>Yellow</b> and <b>A−</b> with <b>White</b> – the spare pair of the bus cable.' });
    for (const a of p.devices.filter(x => CAT[x.cat].kind === 'actuator' || CAT[x.cat].mains)) O.push({ t: `"${a.name}" has a mains supply (L and N)`, c: (p, x) => x.w.dev[a.id] && x.w.dev[a.id].mains, how: 'Actuators switch 230 V: connect mains L (brown) and N (blue) to the actuator.' });
    for (const ld of p.devices.filter(x => CAT[x.cat].kind === 'load')) {
      const a = P.dev(p, ld.feed.act), lc = CAT[ld.cat], blind = lc.load === 'blind', pe = lc.terms.includes('PE') && k >= 35, peT = pe ? ', N and PE (green-yellow)' : ' and N';
      if (lc.load === 'dali') { O.push({ t: `"${ld.name}" is on the DALI line (DA+/DA−) of "${a.name}" with permanent L${peT}`, c: (p, x) => { const m = x.w.loadMap[ld.id]; return m && m.dali === a.id && m.lOk && m.nOk && (!pe || m.peOk); }, how: 'DALI lamps get permanent L/N from the mains feed. DA+ and DA− go to the gateway (polarity does not matter for DALI).' }); continue; }
      O.push({ t: blind ? `"${ld.name}" is connected to channel ${ld.feed.ch} (U${ld.feed.ch}/D${ld.feed.ch}) of "${a.name}"${peT}` : `"${ld.name}" is connected to output O${ld.feed.ch} of "${a.name}"${peT}`,
        c: (p, x) => { const m = x.w.loadMap[ld.id]; if (!m || !m.nOk || m.direct || (pe && !m.peOk)) return false; if (blind) { const u = m.feeds.find(f => f.pin === 'U'), dd = m.feeds.find(f => f.pin === 'D'); return u && dd && m.feeds.length === 2 && u.act === a.id && dd.act === a.id && u.ch === ld.feed.ch && dd.ch === ld.feed.ch && u.kind === 'U' && dd.kind === 'D'; } return m.feeds.length === 1 && m.feeds[0].act === a.id && m.feeds[0].ch === ld.feed.ch; },
        how: (blind ? 'Wire from actuator U to motor U, and from D to motor D (black/brown). Blue from N to the motor N.' : 'Grey wire from the actuator output to the lamp L; blue wire from mains N to the lamp N.') + (pe ? ' <b>Green-yellow</b> from the PE bar to PE.' : '') });
    }
    if (broken) {
      // a colleague started the job – keep part of the correct wiring and add some mistakes
      autoWire(p);
      p.wires = p.wires.filter(() => r() < 0.5);
      const bus = p.wires.filter(w => /B[+-]$/.test(w.b)), outs = p.wires.filter(w => /:[OUD]\d+$/.test(w.a));
      for (let i = 0; i < broken; i++) {
        const t = U.pick(r, ['polarity', 'colour', 'output', 'bypass', 'colour']);
        if (t === 'polarity' && bus.length) { const w = U.pick(r, bus); w.b = w.b.endsWith('B+') ? w.b.slice(0, -2) + 'B-' : w.b.slice(0, -2) + 'B+'; }
        else if (t === 'output' && outs.length) { const w = U.pick(r, outs); const [id, term] = w.a.split(':'); const cap = CAT[P.dev(p, id).cat].ch; w.a = `${id}:${term[0]}${(+term.slice(1) % cap) + 1}`; }
        else if (t === 'bypass') { const ld = U.pick(r, p.devices.filter(x => CAT[x.cat].load === 'lamp' || CAT[x.cat].load === 'dim')); if (ld) p.wires.push({ id: U.uid('w'), a: 'supply:L', b: `${ld.id}:L`, color: 'brown' }); }
        else if (p.wires.length) { const w = U.pick(r, p.wires); w.color = U.pick(r, Object.keys(WIRE_COLORS).filter(c => c !== w.color)); }
      }
      O.push({ t: 'No wiring warnings left (polarity, bypassed loads, lines connected directly)', c: (p, x) => !x.w.warnings.length && x.w.errors.length === 0 });
    }
    O.push({ t: 'No wiring errors (no short circuit, no 230 V on the bus)', c: (p, x) => p.wires.length > 0 && x.w.errors.length === 0 });
    O.push({ t: 'All wires use the correct colours', c: (p, x) => p.wires.length > 0 && !p.wires.some(w => w.bad) });
    const nDev = p.devices.length;
    return { S, p, O, view: 'cabinet', brief: broken ? `Another installer started wiring for ${S.client} and left. Some of the ${p.wires.length} existing wires are WRONG. Check every wire, remove the faulty ones and finish the job (${nDev} components${lines.length > 1 ? `, ${lines.length} separate lines – every line has its own power supply` : ''}).` : `${S.client} needs the installation wired in the distribution board: ${nDev} components. Connect the power supply, the bus${S.devs.loads.length ? ', the actuators and all loads' : ' and all devices'}.` };
  },
  ia(r, k, d) {
    const ms = k % 10 === 9, tier = k < 15 ? 0 : k < 35 ? 1 : k < 60 ? 2 : 3;
    const used = new Set();
    const randLine = a => { let l; do l = U.int(r, 1, 15); while (used.has(`${a}.${l}`)); used.add(`${a}.${l}`); return `${a}.${l}`; };
    const areas = U.shuffle(r, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
    let lineIds;
    if (tier === 0) lineIds = [randLine(areas[0])];
    else if (tier === 1) lineIds = [randLine(areas[0]), randLine(areas[0]), ...(k >= 25 ? [randLine(areas[0])] : [])];
    else if (tier === 2) lineIds = [randLine(areas[0]), randLine(areas[0]), ...(r() < 0.6 || ms ? [randLine(areas[0])] : [])];
    else { const na = 2 + (k >= 80 ? 1 : 0) + (ms && k >= 89 ? 1 : 0); lineIds = [randLine(areas[0])]; for (let i = 0; i < na; i++) { if (i > 0) lineIds.push(randLine(areas[i])); if (r() < 0.5 || ms) lineIds.push(randLine(areas[i])); } }
    const nf = Math.min(9, 1 + Math.floor(d * 5) + (ms ? 2 : 0) + (tier >= 2 ? 1 : 0));
    const S = build(r, { rooms: Math.min(6, Math.max(lineIds.length, 1 + Math.floor(nf / 2))), funcs: funcMix(r, nf, ['switch', 'switch', 'blind', 'dim', 'heat', 'presence']), lineIds, gas: true, links: true, ia: false, wired: true });
    const p = S.p, O = [], bus = p.devices.filter(x => CAT[x.cat].bus);
    const rule = tier >= 2 || (tier === 1 && ms);
    // targets & ranges
    const target = {}, groups = [];
    const byLine = {};
    for (const dv of bus) if (!isCouplerDev(dv)) { const ln = S.lineOf[dv.id]; const key = ln + '|' + dv.space; (byLine[ln] = byLine[ln] || {}); (byLine[ln][key] = byLine[ln][key] || []).push(dv); }
    for (const dv of bus) if (isCouplerDev(dv)) target[dv.id] = `${S.lineOf[dv.id]}.0`;
    for (const ln in byLine) {
      if (rule) {
        let cur = U.int(r, 1, 40);
        for (const key of U.shuffle(r, Object.keys(byLine[ln]))) {
          const ds = byLine[ln][key], lo = cur, hi = Math.min(255, lo + ds.length - 1 + U.int(r, 2, 10));
          const nums = U.shuffle(r, Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)).slice(0, ds.length);
          ds.forEach((dv, i) => target[dv.id] = `${ln}.${nums[i]}`);
          groups.push({ ln, lo, hi, ds, space: P.space(p, ds[0].space) });
          cur = hi + 1 + U.int(r, 0, 15);
        }
      } else {
        const all = Object.values(byLine[ln]).flat();
        const nums = U.shuffle(r, Array.from({ length: 250 }, (_, i) => i + 1)).slice(0, all.length);
        all.forEach((dv, i) => target[dv.id] = `${ln}.${nums[i]}`);
      }
    }
    // which parts of the topology exist at the start
    const startLines = tier === 0 ? lineIds : tier === 3 ? [lineIds[0]] : lineIds.filter((l, i) => i === 0 || r() < 0.4);
    const startAreas = [...new Set(startLines.map(l => +l.split('.')[0]))];
    const allAreas = S.areaNums;
    p.areas = p.areas.filter(a => startAreas.includes(a.a));
    p.lines = p.lines.filter(l => startAreas.includes(l.a) && (l.l === 0 || startLines.includes(`${l.a}.${l.l}`)));
    for (const a of allAreas) if (!startAreas.includes(a)) O.push({ t: `Create area ${a} "Area ${a}"`, c: p => p.areas.some(x => x.a === a), how: 'Topology view → Edit → <b>Add Area</b>. The main line ' + a + '.0 is created automatically.' });
    for (const ln of lineIds) if (!startLines.includes(ln)) { const [a, l] = ln.split('.').map(Number); O.push({ t: `Create line ${ln} in the topology`, c: p => p.lines.some(x => x.a === a && x.l === l), how: `Select area ${a} → Edit → <b>Add Line</b> → line number ${l}.` }); }
    for (const dv of bus.filter(isCouplerDev)) O.push({ t: `"${dv.name}" gets the individual address ${target[dv.id]}`, c: p => P.dev(p, dv.id).ia === target[dv.id], how: dv.cat === 'ipr' ? 'An IP router used as area coupler sits on the backbone side of its area: device number 0 on the main line (x.0.0).' : 'Line couplers always have device number 0 (x.y.0).' });
    if (rule) {
      for (const g of groups) O.push({ t: `All devices in "${g.space.name}" on line ${g.ln} (${g.ds.length}) get device numbers ${g.lo}–${g.hi} (${g.ln}.${g.lo} … ${g.ln}.${g.hi})`, c: p => g.ds.every(dv => { const x = ADDR.parseIA(P.dev(p, dv.id).ia); return x && x.line === g.ln && x.d >= g.lo && x.d <= g.hi; }), how: `Devices: ${g.ds.map(x => U.esc(x.name)).join(', ')}. Choose any free numbers in the range.` });
      O.push({ t: 'All individual addresses are unique; couplers use device number 0, all other devices 1–255', c: p => { const a = p.devices.filter(x => CAT[x.cat].bus).map(x => x.ia); return a.every(Boolean) && new Set(a).size === a.length && p.devices.filter(x => CAT[x.cat].bus && !isCouplerDev(x)).every(x => +x.ia.split('.')[2] >= 1); } });
      // a colleague's mistakes to fix
      const nonC = bus.filter(x => !isCouplerDev(x)), first = startLines[0];
      if (nonC.length >= 3) { nonC[0].ia = nonC[1].ia = `${first}.${U.int(r, 1, 9)}`; nonC[0].line = nonC[1].line = first; nonC[2].ia = `${first}.0`; nonC[2].line = first; }
    } else for (const dv of bus.filter(x => !isCouplerDev(x))) O.push({ t: `"${dv.name}" gets the individual address ${target[dv.id]}`, c: p => P.dev(p, dv.id).ia === target[dv.id], how: `Select the device and type <b>${target[dv.id]}</b> in Properties → Individual Address.` });
    const fix = p => {
      for (const a of allAreas) if (!p.areas.some(x => x.a === a)) { p.areas.push({ a, name: `Area ${a}` }); p.lines.push({ a, l: 0, name: `Main line ${a}.0` }); }
      for (const ln of lineIds) { const [a, l] = ln.split('.').map(Number); if (!p.lines.some(x => x.a === a && x.l === l)) p.lines.push({ a, l, name: `Line ${ln}` }); }
      for (const dv of p.devices) if (target[dv.id]) { dv.ia = target[dv.id]; dv.line = ADDR.parseIA(dv.ia).line; }
    };
    const where = allAreas.length > 1 ? `${allAreas.length} areas (${allAreas.join(', ')})` : `area ${allAreas[0]}`;
    return { S, p, O, fix, view: 'topology', brief: `${S.client}: ${bus.length} bus devices in ${where} with ${lineIds.length} line${lineIds.length > 1 ? 's' : ''}. ${rule ? 'The client uses a numbering plan per room – follow the ranges exactly. A colleague already typed some addresses: check them!' : 'Give every device exactly the address from the address list.'}${startLines.length < lineIds.length ? ' Not all areas/lines exist in the topology yet.' : ''}` };
  },
  bld(r, k, d) {
    const ms = k % 10 === 9;
    const client = U.pick(r, CLIENTS);
    const p = newProject(`Project ${client}`); p.autoIA = true;
    const O = [], fixes = [];
    const norm = s => (s || '').trim().toLowerCase();
    const findSp = (p, type, name, parentName) => p.spaces.find(s => s.type === type && norm(s.name) === norm(name) && (!parentName || norm((P.space(p, s.parent) || {}).name) === norm(parentName)));
    const bldg = p => p.spaces.find(s => s.type === 'building');
    const BN = ['Villa Zonneveld', 'Residence Oak Lane', 'Office Delta', 'Bakery Brood & Co', 'Clinic Smile', 'Library West', 'Hotel Duinzicht', 'Studio Lumen', 'School De Brug', 'House Kowalski', 'Apartments Noord', 'Café Zonnig', 'Farmhouse Linde', 'Gym Pulse'];
    const bname = U.pick(r, BN);
    if (k >= 8) { O.push({ t: `Rename the building to "${bname}"`, c: p => norm(bldg(p).name) === norm(bname), how: 'Buildings view → select "Building" → change the Name in Properties.' }); fixes.push(p => { bldg(p).name = bname; }); }
    let nFloors = k < 12 ? 1 : k < 35 ? 2 : k < 70 ? 2 + (r() < 0.5 ? 1 : 0) : 3 + (k >= 85 ? 1 : 0);
    const floors = ['Ground floor', 'First floor', 'Second floor', 'Third floor'].slice(0, nFloors);
    if (k >= 55 && r() < 0.45) floors.unshift('Basement');
    for (const f of floors) if (f !== 'Ground floor') { O.push({ t: `Create the floor "${f}"`, c: p => !!findSp(p, 'floor', f), how: 'Edit → <b>Add Floor</b> (or select the building → ＋ Floor) and type the name.' }); fixes.push(p => P.addSpace(p, 'floor', f, bldg(p).id)); }
    const per = Math.min(4, 1 + Math.floor(d * 3) + (ms ? 1 : 0), Math.floor(18 / floors.length));
    const names = U.shuffle(r, ROOM_NAMES);
    const plan = floors.map(f => ({ floor: f, rooms: [] }));
    let ni = 0;
    for (const fp of plan) { const n = Math.max(1, per - (r() < 0.3 ? 1 : 0)); for (let i = 0; i < n && ni < names.length; i++) fp.rooms.push(names[ni++]); }
    for (const fp of plan) {
      if (k < 40) for (const rn of fp.rooms) O.push({ t: `Create room "${rn}" on the ${fp.floor}`, c: p => !!findSp(p, 'room', rn, fp.floor), how: `Select "${fp.floor}" → Edit → <b>Add Room</b>.` });
      else O.push({ t: `${fp.floor}: rooms ${fp.rooms.map(x => `"${x}"`).join(', ')}`, c: p => fp.rooms.every(rn => findSp(p, 'room', rn, fp.floor)), how: `Select "${fp.floor}" and use <b>Add Room</b>. Tip: type a name, press <b>Enter</b> (or <b>＋</b>) for the next room – add them all at once.` });
      fixes.push(p => { const f = findSp(p, 'floor', fp.floor); for (const rn of fp.rooms) P.addSpace(p, 'room', rn, f.id); });
    }
    const dists = [];
    if (k >= 15) for (const f of (k >= 50 ? floors : ['Ground floor'])) { const dn = k >= 50 ? `DB ${f}` : 'Distribution board'; dists.push({ floor: f, name: dn }); O.push({ t: `Add the distribution board "${dn}" on the ${f}`, c: p => !!findSp(p, 'dist', dn, f), how: 'Select the floor → Edit → <b>Add Distrib. Board</b>.' }); fixes.push(p => P.addSpace(p, 'dist', dn, findSp(p, 'floor', f).id)); }
    const need = (where, type, parent, items) => {
      const txt = items.map(([c, n]) => `${n}× ${CAT[c].name}`).join(', ');
      O.push({ t: `"${where}" contains: ${txt}`, c: p => { const sp = findSp(p, type, where, parent); return sp && items.every(([c, n]) => p.devices.filter(x => x.space === sp.id && x.cat === c).length >= n); }, how: `Select "${where}" in the tree, open the <b>Catalog</b> and click ＋ next to each product.` });
      fixes.push(p => { const sp = findSp(p, type, where, parent); for (const [c, n] of items) for (let i = 0; i < n; i++) P.addDevice(p, c, { space: sp.id }); });
    };
    if (k >= 25) {
      const LOADS_ALL = FAM(c => c.kind === 'load');
      const pool = k < 45 ? [...FAMS.button, 'lamp', 'wlamp', 'sock'] : k < 70 ? [...FAMS.button, ...FAMS.presence, ...FAMS.rtc, ...FAMS.binary.filter(c => !CAT[c].din), 'usb', ...LOADS_ALL.filter(c => CAT[c].load !== 'dali')] : [...FAMS.roomSensor, 'usb', ...LOADS_ALL];
      const ACT_FOR_LOAD = { lamp: FAMS.switch, dim: FAMS.dimmer, blind: FAMS.blind, valve: FAMS.heating, dali: FAMS.dali };
      const loadAct = Object.fromEntries(LOADS_ALL.map(c => [c, U.pick(r, ACT_FOR_LOAD[CAT[c].load])]));
      const actsPerDist = {};
      for (const fp of plan) for (const rn of fp.rooms) {
        const cnt = {}; const m = U.int(r, 1, k < 45 ? 2 : 3);
        for (let i = 0; i < m; i++) { const c = U.pick(r, pool); cnt[c] = (cnt[c] || 0) + 1; }
        if (!Object.keys(cnt).some(c => CAT[c].bus)) cnt[pickButton(r, 2)] = 1;
        need(rn, 'room', fp.floor, Object.entries(cnt));
        const db = dists.find(x => x.floor === fp.floor) || dists[0];
        if (db) for (const c of Object.keys(cnt)) if (loadAct[c]) (actsPerDist[db.name] = actsPerDist[db.name] || new Set()).add(loadAct[c]);
      }
      if (k >= 35) for (const db of dists) { const extraDin = k >= 55 ? [[U.pick(r, [...FAMS.din, 'lr', 'ipi']), 1]] : []; const items = [[k >= 70 ? 'psu1280' : U.pick(r, FAMS.psu), 1], ...[...(actsPerDist[db.name] || [])].map(c => [c, 1]), ...extraDin]; need(db.name, 'dist', db.floor, items); }
    }
    if (k >= 60) {
      const n = U.int(r, 2, 4) + (ms ? 1 : 0);
      const rooms = plan.flatMap(fp => fp.rooms.map(rn => [rn, fp.floor]));
      for (let i = 0; i < n; i++) {
        const c = U.pick(r, [...FAMS.roomSensor, ...FAM(x => x.kind === 'load')]), [rn, fl] = U.pick(r, rooms);
        const dv = P.addDevice(p, c, { space: null, name: `${CAT[c].name} (box ${U.int(r, 10, 99)}${String.fromCharCode(65 + i)})` });
        O.push({ t: `The delivered "${dv.name}" belongs in "${rn}" (${fl})`, c: p => { const x = P.dev(p, dv.id), sp = findSp(p, 'room', rn, fl); return x && sp && x.space === sp.id; }, how: 'It is in "Unplaced devices": drag it onto the room in the Buildings tree, or choose the room in Properties.' });
        fixes.push(p => { P.dev(p, dv.id).space = findSp(p, 'room', rn, fl).id; });
      }
    }
    if (k >= 80) {
      floors.forEach((f, i) => {
        const ln = `1.${i + 1}`, l = i + 1;
        if (l > 1) { O.push({ t: `Create line ${ln} for the ${f}`, c: p => p.lines.some(x => x.a === 1 && x.l === l), how: 'Topology view → select Area 1 → <b>Add Line</b>.' }); fixes.push(p => p.lines.push({ a: 1, l, name: `Line ${ln} ${f}` })); }
        const under = (p, x) => { const sp = P.space(p, x.space); const fl = findSp(p, 'floor', f); return sp && fl && sp.parent === fl.id; };
        O.push({ t: `Every KNX device on the ${f} has an address in line ${ln}`, c: p => { const ds = p.devices.filter(x => CAT[x.cat].bus && under(p, x)); return ds.length > 0 && ds.every(x => x.ia && x.line === ln); }, how: `Topology view: drag the devices of the ${f} onto line ${ln}, or type ${ln}.x as individual address.` });
        const db = dists.find(x => x.floor === f);
        if (db) O.push({ t: `The power supply in "${db.name}" supplies line ${ln}`, c: p => { const sp = findSp(p, 'dist', db.name, f); return sp && p.devices.some(x => CAT[x.cat].psu && x.space === sp.id && x.line === ln); }, how: 'Select the power supply → Properties → <b>Line supplied by this power supply</b>.' });
        fixes.push(p => { const fl = findSp(p, 'floor', f); for (const x of p.devices) { const sp = P.space(p, x.space); if (!sp || sp.parent !== fl.id) continue; if (CAT[x.cat].psu) x.line = ln; else if (CAT[x.cat].bus) { x.ia = null; x.line = ln; x.ia = `${ln}.${P.nextFreeDevNum(p, ln)}`; } } });
      });
    }
    const rc = plan.reduce((a, f) => a + f.rooms.length, 0);
    return { p, O, fix: p => fixes.forEach(f => f(p)), view: 'buildings', brief: `${client} sent the floor plan${k >= 8 ? ` of "${bname}"` : ''}: ${floors.length} floor${floors.length > 1 ? 's' : ''} and ${rc} room${rc > 1 ? 's' : ''}. Build the structure in the Buildings view${k >= 25 ? ' and place the devices from the catalog where they belong' : ''}${k >= 80 ? ', then give every floor its own line in the topology' : ''}.` };
  },
  ga(r, k, d) {
    const kinds = k < 20 ? ['switch'] : k < 50 ? ['switch', 'dim', 'blind'] : k < 70 ? ['switch', 'dim', 'blind', 'heat'] : ['switch', 'dim', 'blind', 'heat', 'wind', 'vent', 'dali'];
    const S = build(r, { rooms: Math.min(4, 1 + Math.floor(d * 3)), funcs: funcMix(r, 1 + Math.floor(d * 4) + (k % 10 === 9 ? 2 : 0), kinds, k >= 35 ? 0.4 : 0), gas: false, links: false, ia: true, wired: true });
    const p = S.p, O = [];
    const mains = [...new Set(S.plan.map(g => g.main))];
    const MAINS = { 1: 'Lighting', 2: 'Blinds', 3: 'Heating' };
    if (k >= 10) for (const m of mains) O.push({ t: `Main group ${m} is named "${MAINS[m]}"`, c: p => p.mains.some(x => x.num === m && nameHas(x.name, MAINS[m])), how: 'Group Addresses view → <b>Add Main Group</b>, then rename it in Properties.' });
    for (const g of S.plan) {
      const a = ADDR.ga(g), key = g.name.split(' ').slice(-1)[0];
      const nm = g.name;
      O.push({ t: `Group address ${a} "${nm}" with ${DPT.label(g.dpt)}`, c: p => { const x = P.gaByAddr(p, a); return x && x.dpt === g.dpt && nameHas(x.name, nm.split(' ')[0]) && nameHas(x.name, key); },
        how: `Select (or create) middle group ${g.main}/${g.middle}, click <b>Add Group Address</b>, enter sub address <b>${g.sub}</b>, the name and choose <b>${g.dpt}</b>.` });
    }
    if (k >= 60) { // a pre-made wrong address to correct
      const g = U.pick(r, S.plan), wrongDpt = g.dpt === '1.001' ? '5.001' : '1.001';
      const x = P.addGA(p, g.main, g.middle, g.sub, g.name, wrongDpt);
      x.desc = 'Created by a colleague – check the data type!';
      for (const m of p.mains) m.name = `Main group ${m.num}`;
    }
    return { S, p, O, view: 'groups', brief: `Prepare the group address structure for ${S.client}. Use the 3-level structure Main/Middle/Sub.` };
  },
  link(r, k, d) {
    const kinds = k < 30 ? ['switch'] : k < 60 ? ['switch', 'switch', 'dim'] : ['switch', 'dim', 'blind'];
    const spec = { rooms: Math.min(4, 1 + Math.floor(d * 3)), funcs: funcMix(r, 1 + Math.floor(d * 4), kinds, k >= 25 ? 0.6 : 0), gas: k < 55, links: false, ia: true, wired: true, central: k >= 70 };
    const S = build(r, spec);
    const p = S.p, O = [];
    for (const f of S.funcs) {
      O.push({ t: fnText(f), c: p => fnWorks(p, 'config', f), how: fnHow(f) });
      if (f.status && (f.kind === 'switch' || f.kind === 'dim')) O.push({ t: `Status feedback: "${f.btnName}" channel ${f.X} knows the real state of output ${f.ch}`, c: p => statusWorks(p, 'config', f), how: `Link the actuator <b>Status</b> object of output ${f.ch} to ${ADDR.ga(f.gas[f.gas.length - 1])} (sending) and add the same GA to the push button switching object as a <b>second</b> (listening) address.` });
    }
    if (S.central) O.push({ t: `"${S.central.btnName}" channel A switches ALL lights off (central OFF)`, c: p => centralWorks(p, 'config', S.central), how: `Create ${ADDR.ga(S.central.ga)} "Central OFF", link the push button as sending address and add it to every actuator switching object as additional address.` });
    if (k >= 80) { const f = U.pick(r, S.funcs); const a = P.dev(p, f.act); const key = f.kind === 'blind' ? `${f.ch}.ud` : `${f.ch}.sw`; a.flags[key] = { c: true, r: false, w: false, t: false, u: false }; }
    return { S, p, O, view: 'groups', brief: `${S.client} has all devices installed and addressed${spec.gas ? ' and the group addresses are prepared' : ''}. Link the group objects so every function works.` };
  },
  program(r, k, d) {
    const S = build(r, { rooms: Math.min(4, 1 + Math.floor(d * 3)), funcs: funcMix(r, 1 + Math.floor(d * 3), k < 40 ? ['switch'] : ['switch', 'dim', 'blind'], 0.3), gas: true, links: true, ia: true, wired: true, programmed: false, conn: k >= 10 });
    const p = S.p, O = [];
    if (k < 10) O.push({ t: 'Select a bus connection (USB interface)', c: p => !!p.connection, how: 'Click <b>Bus: not connected</b> on the right of the menu bar, or Commissioning → <b>Bus Connection</b>.' });
    const bus = p.devices.filter(x => CAT[x.cat].bus);
    if (k >= 30) { const dv = U.pick(r, bus); dv.loadedIA = dv.ia; dv.loadedApp = P.snapshot(p, dv); const kk = Object.keys(dv.links)[0]; if (kk) dv.loadedApp.links[kk] = []; }
    if (k >= 50) { const dv = U.pick(r, bus.filter(x => !x.loadedApp)); if (dv) dv.prog = true; }
    if (k >= 70) { const dv = U.pick(r, bus.filter(x => CAT[x.cat].kind === 'sensor')); if (dv) p.wires = p.wires.filter(w => !(w.b === `${dv.id}:B+`)); }
    for (const dv of bus) O.push({ t: `"${dv.name}" (${dv.ia}) is completely programmed`, c: p => { const s = P.status(p, P.dev(p, dv.id)); return s && s.all; }, how: 'Select the device → Commissioning → <b>Download IA</b> (press the programming button first!) and then <b>Download Application</b>.' });
    const f = S.funcs[0];
    O.push({ t: `Test: "${f.loadName}" reacts in the Building Simulator`, c: (p, x) => x.seen.has('on:' + f.load), how: 'Open the <b>Simulator</b> tab and operate the push button.' });
    return { S, p, O, view: 'topology', brief: `Everything for ${S.client} is designed. Commission the installation and test it.` };
  },
  func(r, k, d) {
    const kinds = k < 25 ? ['dim'] : k < 50 ? ['dim', 'blind', 'dali'] : k < 75 ? ['dim', 'blind', 'heat', 'presence', 'dali', 'vent'] : ['switch', 'dim', 'blind', 'heat', 'presence', 'dali', 'wind', 'vent'];
    const S = build(r, { rooms: Math.min(4, 1 + Math.floor(d * 3)), funcs: funcMix(r, 1 + Math.floor(d * 3), kinds, 0.3), gas: k % 2 === 0, links: false, ia: true, wired: true, conn: true });
    const p = S.p, O = [];
    for (const f of S.funcs) {
      const b = P.dev(p, f.btn);
      if (f.X && (f.kind === 'dim' || f.kind === 'blind')) {
        delete b.params[`${f.X}.func`];
        const fv = f.kind;
        O.push({ t: `Parameter: channel ${f.X} of "${f.btnName}" is set to ${fv === 'dim' ? 'Dimming' : 'Blind'}`, c: p => paramVal(P.dev(p, f.btn), `${f.X}.func`) === fv, how: `Select the push button → <b>Parameters</b> → Channel ${f.X} → Function.` });
      }
      O.push({ t: fnText(f), c: p => fnWorks(p, 'config', f), how: fnHow(f) });
    }
    if (k >= 15) {
      const a = U.pick(r, S.devs.acts), app = CAT[a.cat].app;
      const opts = { switch: [['1.mode', 'nc', 'Output 1 operating mode = Normally closed'], ['1.stair', '180', 'Output 1 staircase function = 180 s']], dimmer: [['1.onval', '75', 'Output 1 switch-on brightness = 75 %'], ['1.min', '10', 'Output 1 minimum brightness = 10 %']], blind: [['1.type', 'shutter', 'Channel 1 type = Roller shutter'], ['1.time', '60', 'Channel 1 travel time = 60 s']], heating: [['1.vt', 'no', 'Valve 1 type = Normally open']] }[app];
      const [key, val, txt] = U.pick(r, opts);
      if (!(app === 'switch' && key === '1.mode')) O.push({ t: `Client wish – "${a.name}": ${txt}`, c: p => paramVal(P.dev(p, a.id), key) === val, how: 'Select the actuator → <b>Parameters</b>.' });
    }
    if (k >= 50) {
      O.push({ t: 'All devices are programmed (no pending downloads)', c: p => allProgrammed(p), how: 'Download IA and application to every device.' });
      const f = S.funcs[0]; O.push({ t: `Works in the real building: ${fnText(f)}`, c: p => fnWorks(p, 'real', f) });
    }
    return { S, p, O, view: 'buildings', brief: `${S.client} wants comfort functions. Set the parameters and link the objects.` };
  },
  project(r, k, d, big) {
    const tier = big ? 2 : k < 30 ? 0 : k < 65 ? 1 : 2;
    const n = Math.min(10, 2 + Math.floor(d * 5) + (big ? 3 : 0));
    const S = build(r, { rooms: Math.min(6, 1 + Math.floor(n / 2)), funcs: funcMix(r, n, ['switch', 'switch', 'dim', 'blind', 'heat', 'presence', 'dali', 'vent', 'wind'], 0.35), gas: false, links: false, ia: true, wired: tier === 0, conn: tier < 2, programmed: false });
    const p = S.p, O = [];
    if (tier >= 1) O.push({ t: 'Complete wiring: bus, mains and loads without errors', c: (p, x) => p.wires.length && !x.w.errors.length && p.devices.filter(d => CAT[d.cat].bus).every(d => x.w.dev[d.id] && x.w.dev[d.id].bus === 'ok') && p.devices.filter(d => CAT[d.cat].kind === 'actuator').every(d => x.w.dev[d.id].mains), how: 'Cabinet tab: PSU mains, red/black bus to all devices, actuator L/N, loads to the outputs.' });
    if (tier >= 2) O.push({ t: 'Select a bus connection', c: p => !!p.connection });
    for (const f of S.funcs) O.push({ t: fnText(f), c: p => fnWorks(p, 'real', f), how: fnHow(f) + ' Then download the devices.' });
    O.push({ t: 'All devices are programmed (no pending downloads)', c: p => allProgrammed(p) });
    const f = S.funcs[0]; O.push({ t: `Show the client: operate "${f.loadName}" in the Simulator`, c: (p, x) => x.seen.has('on:' + f.load) });
    return { S, p, O, view: tier >= 1 ? 'cabinet' : 'buildings', brief: `Complete job for ${S.client}: ${S.rooms.map(x => x.name).join(', ')}. Deliver a working installation.` };
  },
  fault(r, k, d) {
    const n = Math.min(8, 2 + Math.floor(d * 4));
    const multi = k >= 80;
    const S = build(r, { rooms: Math.min(4, 1 + Math.floor(n / 2)), funcs: funcMix(r, n, ['switch', 'switch', 'dim', 'blind'], 0.3), gas: true, links: true, ia: true, wired: true, programmed: true, lines: multi ? 2 : 1 });
    const p = S.p, O = [];
    const nf = 1 + Math.floor(d * 2.5) + (k % 10 === 9 ? 1 : 0);
    const pool = ['flagW', 'flagT', 'wrongGA', 'stale', 'polarity', 'busOpen', 'lampOut', 'nc', 'react', 'neutral', 'funcOff', 'mainsAct'];
    if (k >= 40) pool.push('psuN');
    if (multi) pool.push('filter', 'filter');
    const used = new Set(), hints = [];
    const fs = U.shuffle(r, S.funcs);
    for (let i = 0; i < nf; i++) {
      const f = fs[i % fs.length]; let t = U.pick(r, pool); if (used.has(t)) t = U.pick(r, pool); used.add(t);
      const A = P.dev(p, f.act), B = P.dev(p, f.btn), L = P.dev(p, f.load);
      const relo = dv => { dv.loadedApp = P.snapshot(p, dv); };
      const swKey = f.kind === 'blind' ? `${f.ch}.ud` : `${f.ch}.sw`, bKey = f.kind === 'blind' ? `${f.X}.ud` : `${f.X}.sw`;
      if (t === 'flagW') { A.flags[swKey] = { c: true, r: false, w: false, t: false, u: false }; relo(A); hints.push('An actuator input object cannot be written.'); }
      else if (t === 'flagT' && f.X) { B.flags[bKey] = { c: true, r: false, w: true, t: false, u: false }; relo(B); hints.push('A push button object never transmits.'); }
      else if (t === 'wrongGA') { const g = P.addGA(p, 1, 7, U.int(r, 100, 200), 'Spare', DPT[f.gas[0].dpt] ? f.gas[0].dpt : '1.001'); const k2 = f.kind === 'blind' ? `${f.ch}.ud` : f.kind === 'heat' ? `${f.ch}.val` : `${f.ch}.sw`; A.links[k2] = [g.id]; relo(A); hints.push('An actuator listens to a different group address than the sensor sends to.'); }
      else if (t === 'stale') { B.loadedApp = P.snapshot(p, B); B.loadedApp.links = {}; hints.push('The configuration in the project is right, but was it downloaded?'); }
      else if (t === 'polarity') { for (const w of p.wires) { if (w.b === `${B.id}:B+`) w.b = `${B.id}:B-`; else if (w.b === `${B.id}:B-`) w.b = `${B.id}:B+`; } hints.push('Check the bus status in the Cabinet – polarity!'); }
      else if (t === 'busOpen') { p.wires = p.wires.filter(w => w.b !== `${B.id}:B-`); hints.push('Somewhere a bus core is not connected.'); }
      else if (t === 'lampOut' && CAT[L.cat].load !== 'blind') { const nt = `${A.id}:O${(f.ch % CAT[A.cat].ch) + 1}`; const w = p.wires.find(w => w.b === `${L.id}:L`); if (w) w.a = nt; hints.push('A load is connected to the wrong actuator output.'); }
      else if (t === 'nc' && CAT[A.cat].app === 'switch') { A.params[`${f.ch}.mode`] = 'nc'; relo(A); hints.push('An output behaves inverted – check the operating mode.'); }
      else if (t === 'react' && f.X && f.kind === 'switch') { B.params[`${f.X}.react`] = 'on'; relo(B); hints.push('A push button can switch on but never off.'); }
      else if (t === 'neutral' && CAT[L.cat].load !== 'blind') { p.wires = p.wires.filter(w => w.b !== `${L.id}:N`); hints.push('A lamp is missing its neutral conductor.'); }
      else if (t === 'funcOff' && f.X) { B.params[`${f.X}.func`] = 'off'; for (const kk of Object.keys(B.links)) if (kk.startsWith(f.X + '.')) delete B.links[kk]; relo(B); hints.push('A push button channel is disabled in the parameters.'); }
      else if (t === 'mainsAct') { p.wires = p.wires.filter(w => w.b !== `${A.id}:L`); hints.push('An actuator has no 230 V supply.'); }
      else if (t === 'psuN') { const s = S.devs.psus[0]; p.wires = p.wires.filter(w => w.b !== `${s.id}:N`); hints.push('A whole line is dead – is the power supply fed?'); }
      else if (t === 'filter' && S.devs.couplers.length) { const c = S.devs.couplers[1] || S.devs.couplers[0]; c.loadedApp.filter = []; hints.push('Telegrams do not pass from one line to another – filter table!'); }
      else { A.flags[swKey] = { c: true, r: false, w: false, t: false, u: false }; relo(A); hints.push('An actuator input object cannot be written.'); }
    }
    for (const f of S.funcs) O.push({ t: `Works again: ${fnText(f)}`, c: p => fnWorks(p, 'real', f), how: 'Use the Group Monitor in the Simulator: does a telegram appear? Then check receiver, flags, GA, parameters and wiring.' });
    O.push({ t: 'No wiring errors or warnings left', c: (p, x) => !x.w.errors.length && !x.w.warnings.length });
    O.push({ t: 'All devices are programmed (no pending downloads)', c: p => allProgrammed(p) });
    return { S, p, O, view: 'sim', faults: hints, brief: `Service call from ${S.client}: "${U.pick(r, ['Some lights do not work anymore!', 'Since the last installer was here, things are broken.', 'Half of the house reacts, the other half does not.', 'Strange behaviour of the lights and blinds.'])}" Find and fix ${nf > 1 ? nf + ' faults' : 'the fault'}.` };
  },
  multi(r, k, d) {
    const lines = 2 + Math.floor(d * 2) + (k % 10 === 9 ? 1 : 0);
    const tier = k < 30 ? 0 : k < 60 ? 1 : 2;
    const ar = U.int(r, 1, 15), ls = U.shuffle(r, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]).slice(0, Math.min(4, lines));
    const S = build(r, { rooms: Math.min(6, lines + 1), funcs: funcMix(r, Math.min(8, lines + 1 + Math.floor(d * 3)), ['switch', 'switch', 'dim', 'blind']), lineIds: ls.map(l => `${ar}.${l}`), gas: true, links: tier > 0, ia: tier > 0, wired: true, programmed: tier === 2 });
    const p = S.p, O = [];
    if (tier === 0) {
      const bus = p.devices.filter(x => CAT[x.cat].bus);
      // restore lines from wiring of PSU per line: devices had line set by builder before ia=null; recompute via names
      for (const c of S.devs.couplers) { const ln = S.lineOf[c.id]; O.push({ t: `"${c.name}" gets address ${ln}.0`, c: p => P.dev(p, c.id).ia === `${ln}.0`, how: 'Couplers always have device number 0.' }); }
      O.push({ t: 'Every other device has a unique address with device number ≥ 1', c: p => { const a = p.devices.filter(x => CAT[x.cat].bus).map(x => x.ia); return a.every(Boolean) && new Set(a).size === a.length && p.devices.filter(x => CAT[x.cat].bus && !isCouplerDev(x)).every(x => +x.ia.split('.')[2] >= 1); } });
      O.push({ t: `Actuators in the distribution board are in line ${S.lineIds[0]}`, c: p => S.devs.acts.every(a => (P.dev(p, a.id).ia || '').startsWith(S.lineIds[0] + '.')) });
      for (const s of S.devs.sensors) {
        const ln = S.lineOf[s.id];
        O.push({ t: `"${s.name}" is wired to line ${ln} – give it an address in line ${ln}`, c: p => (P.dev(p, s.id).ia || '').startsWith(ln + '.') && !(P.dev(p, s.id).ia || '').endsWith('.0'), how: `Type an address like <b>${ln}.1</b> in Properties.` });
      }
      O.push({ t: 'Download all devices including the line couplers', c: p => allProgrammed(p), how: 'Couplers are programmed like any other device – their filter table comes with the application.' });
      return { S, p, O, view: 'topology', brief: `${S.client} has ${lines} lines. Address the couplers and devices according to the line they are wired to, then program everything.` };
    }
    if (tier === 2) {
      // a new function is added after programming: filter tables outdated
      const f = S.funcs[S.funcs.length - 1];
      for (const g of f.gas) { const ga = P.gaByAddr(p, ADDR.ga(g)); for (const [id, key] of g.links) { const dv = P.dev(p, id); dv.links[key] = (dv.links[key] || []).filter(x => x !== ga.id); dv.loadedApp = P.snapshot(p, dv); } }
      for (const c of S.devs.couplers) c.loadedApp = P.snapshot(p, c);
      O.push({ t: `Extension: ${fnText(f)} (add the links)`, c: p => fnWorks(p, 'config', f), how: fnHow(f) });
    }
    for (const f of S.funcs) O.push({ t: `Across the lines: ${fnText(f)}`, c: p => fnWorks(p, 'real', f), how: 'Program the devices AND both line couplers (filter tables).' });
    O.push({ t: 'All devices are programmed (no pending downloads)', c: p => allProgrammed(p) });
    return { S, p, O, view: 'topology', brief: tier === 1 ? `The ${lines}-line installation for ${S.client} is designed. Program it – don't forget the couplers.` : `${S.client} wants an extension in a multi-line building. Add it and keep the filter tables up to date.` };
  },
};

/* ------------------------------- Courses --------------------------------
   Starter (levels 1–1100), Medium (1101–2200) and Advanced (2201–3300): the same 11 chapters, the same level
   types and the same number of levels and theory questions. Medium and Advanced start further up the difficulty
   curve of every chapter, add more functions per project, have no guided levels and award stars more strictly.
   Troubleshooting (3301–4400, js/trouble.js) has 11 subjects with 100 fault-finding levels each. */
const COURSES = [
  { id: 'starter', name: 'Starter course', short: 'Starter', off: 0, sub: 'From your first bus cable to Master Integrator – with guided levels and step-by-step hints.' },
  { id: 'medium', name: 'Medium course', short: 'Medium', off: 30, sub: 'Same chapters, bigger jobs: every chapter starts where the Starter course gets serious, with more functions per project and stricter stars.' },
  { id: 'advanced', name: 'Advanced course', short: 'Advanced', off: 60, sub: 'For professionals: the hardest variant of every task, the largest projects, mixed theory from all chapters and stars only for flawless work.' },
];
const COURSE_LEVELS = 1100, TROUBLE_BASE = 3 * COURSE_LEVELS, ALL_LEVELS = TROUBLE_BASE + COURSE_LEVELS;
let LVX = { course: 0, extraF: 0 };   // difficulty context while a level is being generated
const courseOf = n => Math.min(3, Math.floor((n - 1) / COURSE_LEVELS));
const localN = n => ((n - 1) % COURSE_LEVELS) + 1;
const courseK = (k, course) => { const off = (COURSES[course] || COURSES[0]).off, x = k + off; return x <= 99 ? x : 90 + (k % 10); };   // keeps milestones on x-10
const courseExtraF = (k, course) => course === 1 ? 1 + (k >= 50 ? 1 : 0) : course === 2 ? 2 + Math.floor(k / 34) : 0;
/* level ids that are the same every time a level is generated (needed to resume a level after a restart) */
function withLevelIds(n, f) { const uid = U.uid; let i = 0; U.uid = (pfx = 'id') => `${pfx}_L${n}x${(++i).toString(36)}`; try { return f(); } finally { U.uid = uid; } }

/* ------------------------------- Level index ----------------------------- */
const quizAt = (k, every) => k % every === every - 1 && k % 10 !== 9;
function levelType(n) {
  if (n > ALL_LEVELS) return getWorkOrder(n).type;
  if (courseOf(n) === 3) return 'trouble';
  n = localN(n);
  const c = Math.floor((n - 1) / 100), k = (n - 1) % 100;
  const q = t => 'quiz:' + t;
  switch (c) {
    case 0: return quizAt(k, 6) ? q('basics') : 'wire';
    case 1: return 'bld';
    case 2: return quizAt(k, 6) ? q('addressing') : 'ia';
    case 3: return quizAt(k, 6) ? q(k % 12 === 11 ? 'dpt' : 'ga') : 'ga';
    case 4: return quizAt(k, 6) ? q('flags') : 'link';
    case 5: return quizAt(k, 6) ? q('program') : 'program';
    case 6: return quizAt(k, 6) ? q('dpt') : 'func';
    case 7: return quizAt(k, 8) ? q('mixed') : 'project';
    case 8: return quizAt(k, 6) ? q('telegram') : 'fault';
    case 9: return quizAt(k, 6) ? q('topology') : 'multi';
    default: { if (k === 99) return 'final'; const t = ['project', 'fault', 'multi', 'bigproject', 'wire', 'ia', 'quiz:mixed'][k % 7]; return t === 'quiz:mixed' && k % 10 === 9 ? 'bigproject' : t; }
  }
}
const TYPE_NAMES = { wire: 'Wiring', bld: 'Building structure', ia: 'Addressing', ga: 'Group addresses', link: 'Linking', program: 'Commissioning', func: 'Functions', project: 'Complete project', bigproject: 'Large project', fault: 'Fault finding', multi: 'Multi-line', final: 'Final exam', quiz: 'Theory', trouble: 'Troubleshooting' };
const TOTAL_LEVELS = 1100;

function getLevel(n) {
  if (n > ALL_LEVELS) return getWorkOrder(n);
  const course = courseOf(n);
  if (course === 3) return getTroubleLevel(n);
  const ln = localN(n), c = Math.floor((ln - 1) / 100), k = (ln - 1) % 100, ch = CHAPTERS[c];
  const type = levelType(n), base = type.split(':')[0];
  const ke = course ? courseK(k, course) : k, d = Math.min(1, ke / 99);
  const lv = { n, course, chapter: ch, chapIdx: course * 11 + c, k, type, base, typeName: TYPE_NAMES[base], milestone: k % 10 === 9, guided: course === 0 && (k < 3 || ((c === 0 || c === 1) && k < 6)) };
  lv.title = `${course ? COURSES[course].short + ' ' : ''}${ch.n}-${String(k + 1).padStart(2, '0')}  ${lv.typeName}${lv.milestone ? ' ★ Milestone' : ''}`;
  lv.make = () => {
    const r = U.rng(n * 2654435761 + 12345);
    if (base === 'quiz' || base === 'final') {
      // questions are chosen at random each time, avoiding questions you saw recently
      const rq = U.rng((Date.now() ^ (n * 7919)) >>> 0);
      const own = type.split(':')[1];
      // Starter: the chapter's topic. Medium: also topics of the chapters before. Advanced: every topic.
      const earlier = [...new Set(CHAPTERS.slice(0, c).map((x, i) => levelType(i * 100 + 6).split(':')[1]).filter(t => t && QUIZ.topics.includes(t)))];
      const topics = type === 'final' || own === 'mixed' || course === 2 ? QUIZ.topics : course === 1 && earlier.length ? [own, own, ...earlier] : [own];
      const nq = base === 'final' ? 12 : Math.min(5, 3 + Math.floor((k / 99) * 2) + (lv.milestone ? 1 : 0));
      const qs = []; let tq = U.shuffle(rq, topics), ti = 0;
      for (let g = 0; qs.length < nq && g < 100; g++) {
        const x = QUIZ.question(tq[ti++ % tq.length], rq);
        if (qs.some(y => y.key === x.key || y.q === x.q)) continue;
        qs.push(x); QUIZ.recent.push(x.key);
      }
      if (QUIZ.recent.length > 200) QUIZ.recent.splice(0, QUIZ.recent.length - 200);
      const what = course === 2 ? ' from all chapters' : course === 1 && topics.length > 1 ? ' (this chapter and the ones before)' : '';
      return { quiz: qs, brief: base === 'final' ? 'The final theory exam. Answer every question – 12 of them.' : `Theory check${what}: ${qs.length} questions. Wrong answers are explained – try again until you get it right.` };
    }
    LVX = { course, extraF: courseExtraF(k, course) };
    try {
      return withLevelIds(n, () => {
        if (base === 'bigproject') return objsFor.project(r, 80, 1, true);
        if (c === 10 && (base === 'wire' || base === 'ia')) return objsFor[base](r, 80 + (k % 20), 1);
        return objsFor[base](r, ke, d);
      });
    } finally { LVX = { course: 0, extraF: 0 }; }
  };
  return lv;
}
