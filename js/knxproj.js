'use strict';
/* ----------------------------- .knxproj import -----------------------------
   Opens a real ETS5 / ETS6 project export (.knxproj = zip) as a Free Practice sandbox:
   topology (areas, lines, individual addresses), devices, building structure, group addresses with their names,
   ranges and datapoint types, and the links of the group objects (first = sending address).
   Each ETS device is mapped to the most similar product of the simulator catalog (same kind of device and enough
   channels); its real manufacturer, product and order number are kept in the device description.
   Password-protected projects cannot be opened (the project is encrypted) – export them without a password. */
const KNXPROJ = (() => {
  const local = n => (n || '').split(':').pop();
  const kids = (el, name) => el ? [...el.children].filter(c => local(c.localName || c.nodeName) === name) : [];
  const all = (el, name) => el ? [...el.getElementsByTagNameNS('*', name)] : [];
  const at = (el, a) => (el && el.getAttribute(a)) || '';
  const tail = id => (id || '').split('_').pop();
  const xml = s => { const d = new DOMParser().parseFromString(s.charCodeAt(0) === 0xfeff ? s.slice(1) : s, 'application/xml'); if (d.getElementsByTagName('parsererror').length) throw new Error('invalid XML'); return d; };
  const txt = u8 => fflate.strFromU8(u8);

  /* --- unzip, including the inner P-xxxx.zip of newer exports --- */
  /* zip entries with the 'encrypted' flag (ETS password protection) */
  function encrypted(u8) {
    for (let i = 0; i + 46 <= u8.length; i++) if (u8[i] === 0x50 && u8[i + 1] === 0x4b && u8[i + 2] === 1 && u8[i + 3] === 2 && (u8[i + 8] & 1)) return true;
    return false;
  }
  function unzip(u8) {
    let files;
    try { files = fflate.unzipSync(u8); } catch (e) { throw new Error('This is not a valid .knxproj file (' + e.message + ').'); }
    for (const name of Object.keys(files)) {
      if (/^P-[0-9A-F]{4}\.zip$/i.test(name)) {
        let inner;
        const pw = () => { const err = new Error('This project is protected with a password. In ETS open the project, choose Export and leave the password empty – then import that file.'); err.code = 'password'; return err; };
        if (encrypted(files[name])) throw pw();
        try { inner = fflate.unzipSync(files[name]); } catch (e) { const err = new Error('This project is protected with a password. In ETS open the project, choose Export and leave the password empty – then import that file.'); err.code = 'password'; throw err; }
        const dir = name.replace(/\.zip$/i, '') + '/';
        for (const k in inner) files[k.startsWith(dir) ? k : dir + k] = inner[k];
      }
    }
    return files;
  }

  /* --- the simulator product that fits an ETS device best --- */
  const FAM = (pred) => Object.keys(CAT).filter(k => pred(CAT[k]));
  function pickCh(cands, need) {
    const s = cands.filter(k => CAT[k].ch).sort((a, b) => CAT[a].ch - CAT[b].ch);
    return s.find(k => CAT[k].ch >= need) || s[s.length - 1] || cands[0];
  }
  const RULES = [
    [/dali/, 'dali'], [/\b(line|area|bereichs|linien|lijn|backbone)[- ]?(coupler|koppler|koppelaar)|coupleur/, 'lc'], [/ip[- ]?router|iprouter|routeur ip/, 'ipr'],
    [/ip[- ]?(interface|schnittstelle|interfaccia)|interface ip/, 'ipi'], [/\busb\b/, 'usb'], [/repeater|linienverst|line amplifier|versterker/, 'lr'],
    [/power supply|spannungsversorgung|netzteil|voeding|alimentation|alimentatore|zasilacz|fuente de alimentaci/, 'psu'],
    [/dimm|dimaktor|variateur|dimmer|ściemniacz|regulador/, 'dim'], [/blind|jalousie|shutter|rollladen|rolluik|zonwering|volet|store|tapparell|persian|rolet|żaluz/, 'blind'],
    [/heating actuator|heizungsaktor|heizaktor|stellantrieb|verwarmingsactor|valve|ventil|vanne|valvol|zawór|calefacci|chauffage/, 'heat'],
    [/presen[cz]|präsenz|aanwezigheid|présence|obecno/, 'pd'], [/motion|bewegung|beweging|mouvement|movimiento|movimento|ruchu/, 'md'],
    [/weather|wetter|weer(station)?|météo|meteo|pogod/, 'ws'], [/co2|co₂|air quality|luftqualit|luchtkwaliteit|qualité de l'air/, 'aq'],
    [/room (temperature )?controller|raumtemperatur|raumregler|thermostat|ruimtethermostaat|rtr\b|room controller|régulateur|termostat/, 'rtc'],
    [/energy|energie|zähler|meter|compteur|contator|licznik/, 'em'], [/touch|panel|display|visu|écran/, 'tp'],
    [/logic|logik|logica|logique/, 'lm'], [/time switch|zeitschaltuhr|schakelklok|horloge|astro|clock/, 'clk'], [/scene|szene|scène/, 'scn'],
    [/binary input|binäreingang|binaire ingang|universal interface|tasterschnittstelle|universalschnittstelle|entrée binaire|ingresso binario|wejś/, 'bi'],
    [/switch(ing)? actuator|schaltaktor|schakelactor|actionneur|attuatore|aktor|actuator|aktuator|actuador/, 'sw'],
    [/push ?button|taster|tastsensor|drukknop|toets|bouton|pulsant|pulsador|przycisk|sensor|glas/, 'btn'],
  ];
  function mapProduct(text, hw, objs) {
    const t = text.toLowerCase();
    const m = /(\d{1,2})\s*(?:-|\s)?(?:fold|fach|voudig|x\b|kanal|kanäle|channels?|ch\b|canaux|canali|canales|kanał|gang|g\b)/.exec(t) || /\b(\d{1,2})x\b/.exec(t);
    let need = m ? +m[1] : 0;
    let kind = hw.coupler ? (/ip/.test(t) ? 'ipr' : 'lc') : hw.psu ? 'psu' : null;
    if (!kind) for (const [re, k] of RULES) if (re.test(t)) { kind = k; break; }
    if (!kind && objs.length) {   // guess from the group objects
      const d = objs.map(o => o.dpt);
      kind = d.some(x => /^3\./.test(x)) && objs.some(o => o.status) ? 'dim' : d.some(x => x === '1.008') && objs.some(o => o.status) ? 'blind' : objs.some(o => o.status) ? 'sw' : 'btn';
    }
    const chans = new Set(objs.map(o => o.ch).filter(Boolean));
    need = Math.max(need, chans.size, 1);
    const pick = {
      dim: () => pickCh(FAM(c => c.kind === 'actuator' && /Dimming/.test(c.name)), need), dali: () => need > 4 ? 'dali8' : 'dali',
      blind: () => pickCh(FAM(c => c.kind === 'actuator' && /Blind|Shutter/.test(c.name)), need), heat: () => pickCh(FAM(c => c.kind === 'actuator' && /Heating/.test(c.name)), need),
      sw: () => pickCh(FAM(c => c.kind === 'actuator' && /Switch Actuator/.test(c.name)), need), bi: () => pickCh(['bi2', 'bi4', 'bi8'], need),
      btn: () => pickCh(['btn1', 'btn2', 'btn3', 'btn4', 'btn6', 'btn8'], need), tp: () => need > 6 ? 'tp' : 'tp4',
    };
    const cat = pick[kind] ? pick[kind]() : kind && CAT[kind] ? kind : null;
    return { cat: cat || 'lm', exact: !!cat };
  }

  /* channel of an ETS group object from its texts: "Channel A", "Kanal 2", "Output 3", "Taste 1" … */
  function chanOf(text) {
    const m = /\b(?:channel|kanal|kanaal|canal|canale|kanał|output|ausgang|uitgang|sortie|uscita|wyjście|button|taste|wippe|rocker|toets|bouton|tasto|input|eingang|ingang|entrée|ingresso|key|ch\.?|k)\s*([a-h]|\d{1,2})\b/i.exec(text) || /^([a-h]|\d{1,2})\s*[:\-–]/i.exec(text.trim());
    if (!m) return 0;
    const v = m[1].toLowerCase();
    return /\d/.test(v) ? +v : v.charCodeAt(0) - 96;
  }
  const dptOf = s => { const m = /DPS?T-(\d+)(?:-(\d+))?/.exec(s || ''); return m ? (m[2] ? `${m[1]}.${String(m[2]).padStart(3, '0')}` : `${m[1]}.001`) : ''; };
  const isStatus = t => /status|state|rückmeld|ruckmeld|feedback|melding|terugmeld|statut|stato|estado|stan\b|actual|ist-wert|istwert/i.test(t);

  /* the simulator object an ETS group object corresponds to */
  function matchObj(dev, o, used) {
    const c = CAT[dev.cat], letters = c.kind === 'sensor' && c.ch;
    const chKey = o.ch ? (letters ? String.fromCharCode(64 + o.ch) : String(o.ch)) : null;
    if (letters && chKey && (o.dpt.startsWith('3.') || o.dpt === '1.008' || o.dpt === '1.007')) { const want = o.dpt.startsWith('3.') ? 'dim' : 'blind'; if (dev.params[chKey + '.func'] !== want) dev.params[chKey + '.func'] = want; }
    const objs = deviceObjects(dev);
    const main = o.dpt.split('.')[0];
    const score = x => {
      let s = 0;
      if (x.dpt === o.dpt) s += 6; else if (x.dpt.split('.')[0] === main) s += 3; else return -1;
      const st = /status/i.test(x.func);
      if (st === o.status) s += 3;
      if (chKey) { if (x.key.split('.')[0] === chKey) s += 5; else if (/^[A-Z0-9]+\./.test(x.key)) s -= 4; }
      if (used.has(x.key)) s -= 2;
      return s;
    };
    let best = null, bs = 0;
    for (const x of objs) { const s = score(x); if (s > bs) { bs = s; best = x; } }
    return best;
  }

  function parse(u8, fileName) {
    const files = unzip(u8);
    const names = Object.keys(files);
    const pdir = (names.find(n => /^P-[0-9A-F]{4}\/0\.xml$/i.test(n)) || '').replace(/0\.xml$/, '');
    if (!pdir) throw new Error(names.some(n => /^P-[0-9A-F]{4}\.zip$/i.test(n)) ? 'The project inside the file could not be read.' : 'No ETS project found in this file (P-xxxx/0.xml is missing).');
    const doc = xml(txt(files[pdir + '0.xml']));
    let pname = fileName.replace(/\.knxproj$/i, '');
    if (files[pdir + 'project.xml']) { try { const pi = all(xml(txt(files[pdir + 'project.xml'])), 'ProjectInformation')[0]; if (at(pi, 'Name')) pname = at(pi, 'Name'); } catch (e) { /* keep the file name */ } }
    const report = { devices: 0, mapped: 0, guessed: [], gas: 0, links: 0, linksMissed: 0, spaces: 0, lines: 0, notes: [] };

    /* manufacturers and products */
    const manu = {};
    if (files['knx_master.xml']) try { for (const m of all(xml(txt(files['knx_master.xml'])), 'Manufacturer')) manu[at(m, 'Id')] = at(m, 'Name'); } catch (e) { /* optional */ }
    const hwCache = {}, appCache = {};
    const hwFile = mid => {
      if (mid in hwCache) return hwCache[mid];
      const f = files[mid + '/Hardware.xml']; let r = null;
      if (f) try {
        const d = xml(txt(f)); r = { prod: {}, h2p: {} };
        for (const hw of all(d, 'Hardware')) {
          const flags = { coupler: at(hw, 'IsCoupler') === 'true' || at(hw, 'IsCoupler') === '1', psu: at(hw, 'IsPowerSupply') === 'true' || at(hw, 'IsPowerSupply') === '1', hw: at(hw, 'Name') };
          for (const p of all(hw, 'Product')) r.prod[at(p, 'Id')] = { text: at(p, 'Text'), order: at(p, 'OrderNumber'), ...flags };
          for (const h of all(hw, 'Hardware2Program')) { const ap = all(h, 'ApplicationProgramRef')[0]; r.h2p[at(h, 'Id')] = at(ap, 'RefId'); }
        }
      } catch (e) { r = null; }
      return (hwCache[mid] = r);
    };
    const appFile = appId => {
      if (!appId) return null;
      if (appId in appCache) return appCache[appId];
      const mid = appId.split('_')[0], fn = names.find(n => n.startsWith(mid + '/' + appId) && n.endsWith('.xml'));
      let r = null;
      if (fn) try {
        const d = xml(txt(files[fn])); r = { co: {}, ref: {}, name: at(all(d, 'ApplicationProgram')[0], 'Name') };
        for (const c of all(d, 'ComObject')) r.co[at(c, 'Id')] = { text: at(c, 'Text'), func: at(c, 'FunctionText'), num: +at(c, 'Number') || 0, dpt: dptOf(at(c, 'DatapointType')) };
        for (const c of all(d, 'ComObjectRef')) r.ref[at(c, 'Id')] = { co: at(c, 'RefId'), text: at(c, 'Text'), func: at(c, 'FunctionText'), dpt: dptOf(at(c, 'DatapointType')) };
      } catch (e) { r = null; }
      return (appCache[appId] = r);
    };

    const p = newProject(pname);
    p.autoIA = false; p.lines = []; p.areas = []; p.spaces = []; p.imported = { from: fileName, at: Date.now() };

    /* group addresses */
    const gaById = {};
    const gaRoot = all(doc, 'GroupAddresses')[0];
    const nameMain = {}, nameMid = {};
    const walk = (el, depth) => {
      for (const r of kids(el, 'GroupRange')) {
        const st = +at(r, 'RangeStart') || 0;
        if (depth === 0) nameMain[st >> 11] = at(r, 'Name'); else if (depth === 1) nameMid[(st >> 11) + '/' + ((st >> 8) & 7)] = at(r, 'Name');
        walk(r, depth + 1);
      }
      for (const g of kids(el, 'GroupAddress')) {
        const a = +at(g, 'Address');
        const ga = P.addGA(p, a >> 11, (a >> 8) & 7, a & 255, at(g, 'Name') || `GA ${a >> 11}/${(a >> 8) & 7}/${a & 255}`, dptOf(at(g, 'DatapointType')) || null);
        ga.desc = at(g, 'Description') || '';
        gaById[at(g, 'Id')] = ga; gaById[tail(at(g, 'Id'))] = ga; report.gas++;
      }
    };
    if (gaRoot) { const rr = kids(gaRoot, 'GroupRanges')[0]; walk(rr || gaRoot, 0); }
    for (const m of p.mains) if (nameMain[m.num]) m.name = nameMain[m.num];
    for (const m of p.middles) if (nameMid[m.main + '/' + m.num]) m.name = nameMid[m.main + '/' + m.num];

    /* topology + devices */
    const devByRef = {}, wantLoads = [];
    for (const area of all(doc, 'Area')) {
      const a = +at(area, 'Address') || 0;
      if (!p.areas.some(x => x.a === a)) p.areas.push({ a, name: at(area, 'Name') || `Area ${a}` });
      for (const line of kids(area, 'Line')) {
        const l = +at(line, 'Address') || 0;
        p.lines.push({ a, l, name: at(line, 'Name') || `Line ${a}.${l}` }); report.lines++;
        const dis = [...kids(line, 'DeviceInstance'), ...kids(line, 'Segment').flatMap(s => kids(s, 'DeviceInstance'))];
        for (const di of dis) {
          report.devices++;
          const prodRef = at(di, 'ProductRefId'), mid = prodRef.split('_')[0], hw = hwFile(mid) || { prod: {}, h2p: {} };
          const prod = hw.prod[prodRef] || { text: '', order: '' };
          const app = appFile(hw.h2p[at(di, 'Hardware2ProgramRefId')]);
          /* the group objects of this device with their links */
          const objs = [];
          for (const ci of all(di, 'ComObjectInstanceRef')) {
            let gas = [], send = null;
            const links = at(ci, 'Links');
            if (links) gas = links.split(/\s+/).filter(Boolean);
            for (const s of all(ci, 'Send')) { send = at(s, 'GroupAddressRefId'); gas.unshift(send); }
            for (const s of all(ci, 'Receive')) gas.push(at(s, 'GroupAddressRefId'));
            const rid = at(ci, 'RefId');
            const full = rid.startsWith('M-') || !app ? rid : Object.keys(app.ref).find(k => k.endsWith('_' + rid)) || rid;
            const ref = app && app.ref[full] || {}, co = app && app.co[ref.co] || {};
            const text = [at(ci, 'Text'), ref.text, co.text].find(Boolean) || '', func = [at(ci, 'FunctionText'), ref.func, co.func].find(Boolean) || '';
            const gaObjs = [...new Set(gas)].map(g => gaById[g] || gaById[tail(g)]).filter(Boolean);
            if (!gaObjs.length) continue;
            const dpt = dptOf(at(ci, 'DatapointType')) || ref.dpt || co.dpt || (gaObjs[0].dpt || '');
            objs.push({ text, func, dpt: dpt || '1.001', status: isStatus(text + ' ' + func), ch: chanOf(text + ' ' + func) || chanOf(func), gas: gaObjs, num: co.num });
          }
          const label = [at(di, 'Name'), prod.text, prod.hw, app && app.name].filter(Boolean).join(' ');
          const mp = mapProduct(label, prod, objs);
          const no = +at(di, 'Address');
          const ia = at(di, 'Address') !== '' ? `${a}.${l}.${no}` : null;
          const dev = P.addDevice(p, mp.cat, { name: at(di, 'Name') || prod.text || CAT[mp.cat].name, ia, line: `${a}.${l}` });
          if (!CAT[mp.cat].bus) { dev.line = `${a}.${l}`; dev.ia = null; }
          dev.desc = [`ETS: ${manu[mid] || mid || ''} ${prod.text || ''}`.trim(), prod.order ? `order no. ${prod.order}` : '', at(di, 'Description') || at(di, 'Comment') || ''].filter(Boolean).join(' · ');
          if (mp.exact) report.mapped++; else report.guessed.push(dev.name);
          devByRef[at(di, 'Id')] = dev; devByRef[tail(at(di, 'Id'))] = dev;
          /* links */
          const used = new Set();
          for (const o of objs) {
            const x = CAT[dev.cat].bus ? matchObj(dev, o, used) : null;
            if (!x) { report.linksMissed += o.gas.length; continue; }
            used.add(x.key);
            for (const g of o.gas) { P.link(p, dev, x.key, g); report.links++; if (!g.dpt) g.dpt = x.dpt; }
            if (CAT[dev.cat].kind === 'actuator' && !/status/i.test(x.func)) wantLoads.push({ dev, ch: +x.key.split('.')[0], ga: o.gas[0] });
          }
        }
      }
    }
    if (!p.lines.length) { p.areas = [{ a: 1, name: 'Area 1' }]; p.lines = [{ a: 1, l: 0, name: 'Main line 1.0' }, { a: 1, l: 1, name: 'Line 1.1' }]; }
    for (const ar of p.areas) if (!p.lines.some(x => x.a === ar.a && x.l === 0)) p.lines.push({ a: ar.a, l: 0, name: `Main line ${ar.a}.0` });

    /* building structure: ETS6 Locations/Space, ETS5 Buildings/BuildingPart */
    const TYPES = { Building: 'building', BuildingPart: 'building', Floor: 'floor', Room: 'room', Stairway: 'room', Corridor: 'corridor', DistributionBoard: 'dist', Area: 'room', Segment: 'room' };
    const roots = [...all(doc, 'Locations').flatMap(l => kids(l, 'Space')), ...all(doc, 'Buildings').flatMap(l => kids(l, 'BuildingPart'))];
    const addSp = (el, parent, ptype) => {
      let type = TYPES[at(el, 'Type')] || 'room';
      if (!parent) type = 'building';
      else if (type === 'building') type = ptype === 'building' ? 'floor' : 'room';
      let par = parent;
      if ((type === 'room' || type === 'dist' || type === 'corridor') && ptype === 'building') { // rooms need a floor
        let f = p.spaces.find(s => s.parent === parent && s.type === 'floor' && s._auto);
        if (!f) { f = P.addSpace(p, 'floor', 'Ground floor', parent); f._auto = true; }
        par = f.id;
      }
      const sp = P.addSpace(p, type, at(el, 'Name') || type, par); report.spaces++;
      for (const r of kids(el, 'DeviceInstanceRef')) { const d = devByRef[at(r, 'RefId')] || devByRef[tail(at(r, 'RefId'))]; if (d) d.space = sp.id; }
      for (const c of [...kids(el, 'Space'), ...kids(el, 'BuildingPart')]) addSp(c, sp.id, type === 'room' ? 'floor' : type);
      return sp;
    };
    for (const r of roots) addSp(r, null, null);
    if (!p.spaces.length) { const b = P.addSpace(p, 'building', 'Building', null); P.addSpace(p, 'floor', 'Ground floor', b.id); }
    for (const s of p.spaces) delete s._auto;

    if (report.guessed.length) report.notes.push(`${report.guessed.length} device(s) could not be recognised and were added as a logic module.`);
    return { p, report, wantLoads };
  }

  /* make the imported project run: power supplies, loads on the linked outputs, wiring and download */
  function makeReady(p, wantLoads) {
    const lines = [...new Set(p.devices.filter(d => CAT[d.cat].bus && d.ia).map(d => d.ia.split('.').slice(0, 2).join('.')))];
    for (const ln of lines) if (!p.devices.some(d => CAT[d.cat].psu && d.line === ln)) { const s = P.addDevice(p, 'psu', { name: `Power supply ${ln}` }); s.line = ln; }
    const LOADCAT = { Switch: 'lamp', Dimming: 'dlamp', DALI: 'dalilamp', Blind: 'motor', Shutter: 'rmotor', Heating: 'valve' };
    const seen = new Set();
    for (const w of wantLoads) {
      if (!w.ch || seen.has(w.dev.id + ':' + w.ch)) continue;
      seen.add(w.dev.id + ':' + w.ch);
      const k = Object.keys(LOADCAT).find(x => CAT[w.dev.cat].name.includes(x)); if (!k) continue;
      const sensor = p.devices.find(d => d !== w.dev && d.space && Object.values(d.links).some(l => l.includes(w.ga.id)));
      P.addDevice(p, LOADCAT[k], { name: w.ga.name, space: sensor ? sensor.space : w.dev.space, feed: { act: w.dev.id, ch: w.ch } });
    }
    p.connection = p.connection || 'USB Interface';
    autoWire(p); programAll(p);
  }

  /* entry from the Free Practice import button */
  function open(buf, fileName) {
    let res;
    try { res = parse(new Uint8Array(buf), fileName); } catch (e) { return modal('Import .knxproj', `<p>${E(e.message)}</p>`, [{ label: 'OK', act: 'closeModal', pri: true }]); }
    const r = res.report;
    KNXPROJ.pending = res;
    const list = `<ul style="margin:6px 0 10px 18px;padding:0"><li><b>${r.devices}</b> devices in <b>${r.lines}</b> line(s) – ${r.mapped} recognised${r.guessed.length ? `, ${r.guessed.length} not recognised` : ''}</li><li><b>${r.gas}</b> group addresses</li><li><b>${r.links}</b> links of group objects${r.linksMissed ? ` (${r.linksMissed} could not be matched to an object of the simulator)` : ''}</li><li><b>${r.spaces}</b> buildings, floors and rooms</li></ul>`;
    modal('Import .knxproj', `<p><b>${E(res.p.name)}</b></p>${list}${r.notes.map(n => `<p class="warn">${E(n)}</p>`).join('')}<p style="font-size:12px;color:var(--tx3)">Every ETS device is replaced by the most similar product of the KNX Academy catalog; the real product and order number are in its description. Parameters of the real devices are not imported.</p>`,
      [{ label: 'Cancel', act: 'closeModal' }, { label: 'Open as designed', act: 'kpOpen', arg: 'plain' }, { label: 'Open wired & programmed', act: 'kpOpen', arg: 'ready', pri: true }]);
  }
  function finish(mode) {
    const res = KNXPROJ.pending; KNXPROJ.pending = null; if (!res) return;
    if (mode === 'ready') makeReady(res.p, res.wantLoads);
    A.modal = null; res.p.rt = {}; openSandbox(U.uid('pr'), res.p); toast('Project imported – it is saved as a Free Practice project.', 'ok');
  }
  return { parse, makeReady, open, finish, mapProduct, chanOf, pending: null };
})();
