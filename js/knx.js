/* =====================================================================
   KNX Academy – core model: catalog, datapoint types, addressing,
   wiring analysis and bus simulation (1:1 with real KNX TP behaviour)
   ===================================================================== */
'use strict';

const U = {
  uid: (p = 'id') => p + '_' + Math.random().toString(36).slice(2, 9),
  clone: o => JSON.parse(JSON.stringify(o)),
  esc: s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
  hex: (n, w = 2) => '$' + n.toString(16).toUpperCase().padStart(w, '0'),
  rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; },
  pick: (r, a) => a[Math.floor(r() * a.length)],
  int: (r, a, b) => a + Math.floor(r() * (b - a + 1)),
  shuffle(r, a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  eq: (a, b) => JSON.stringify(a) === JSON.stringify(b),
};

/* ---------------------------- Datapoint types ---------------------------- */
const DPT = {
  '1.001': { name: 'switch', main: 1, len: '1 bit', fmt: v => (v ? 'On' : 'Off') },
  '1.007': { name: 'step', main: 1, len: '1 bit', fmt: v => (v ? 'Increase' : 'Decrease') },
  '1.008': { name: 'up/down', main: 1, len: '1 bit', fmt: v => (v ? 'Down' : 'Up') },
  '1.017': { name: 'trigger', main: 1, len: '1 bit', fmt: () => 'Trigger' },
  '3.007': { name: 'dimming control', main: 3, len: '4 bit', fmt: v => ((v & 8) ? 'Increase ' : 'Decrease ') + ((v & 7) === 0 ? 'Break' : (100 / 2 ** ((v & 7) - 1)).toFixed((v & 7) > 3 ? 1 : 0) + ' %') },
  '5.001': { name: 'percentage (0..100%)', main: 5, len: '1 byte', fmt: v => Math.round(v) + ' %' },
  '9.001': { name: 'temperature (°C)', main: 9, len: '2 bytes', fmt: v => Number(v).toFixed(2) + ' °C' },
  '9.004': { name: 'lux (Lux)', main: 9, len: '2 bytes', fmt: v => Number(v).toFixed(0) + ' lx' },
  '1.005': { name: 'alarm', main: 1, len: '1 bit', fmt: v => (v ? 'Alarm' : 'No alarm') },
  '9.005': { name: 'speed (m/s)', main: 9, len: '2 bytes', fmt: v => Number(v).toFixed(1) + ' m/s' },
  '9.007': { name: 'humidity (%)', main: 9, len: '2 bytes', fmt: v => Number(v).toFixed(0) + ' %' },
  '9.008': { name: 'parts/million (ppm)', main: 9, len: '2 bytes', fmt: v => Number(v).toFixed(0) + ' ppm' },
  '13.010': { name: 'active energy (Wh)', main: 13, len: '4 bytes', fmt: v => Math.round(v) + ' Wh' },
  '14.056': { name: 'power (W)', main: 14, len: '4 bytes', fmt: v => Number(v).toFixed(1) + ' W' },
};
DPT.label = id => (DPT[id] ? `DPT ${id} ${DPT[id].name}` : '—');
DPT.encode = (id, v) => {
  const d = DPT[id]; if (!d) return '';
  if (d.main === 1) return v ? '$01' : '$00';
  if (d.main === 3) return U.hex(v & 15);
  if (d.main === 5) return U.hex(Math.round(Math.max(0, Math.min(100, v)) * 255 / 100));
  if (d.main === 9) { // KNX 2-byte float  (S EEEE MMMMMMMMMMM)
    let m = Math.round(v * 100), e = 0;
    while (m < -2048 || m > 2047) { m = Math.round(m / 2); e++; }
    const sign = m < 0 ? 1 : 0; const mant = m & 0x7ff;
    const raw = (sign << 15) | (e << 11) | mant;
    return U.hex(raw >> 8) + ' ' + U.hex(raw & 0xff).slice(1);
  }
  if (d.main === 13) { const x = (Math.round(v) >>> 0).toString(16).toUpperCase().padStart(8, '0'); return '$' + x.match(/../g).join(' '); }
  if (d.main === 14) { const b = new DataView(new ArrayBuffer(4)); b.setFloat32(0, v); return '$' + [0, 1, 2, 3].map(i => b.getUint8(i).toString(16).toUpperCase().padStart(2, '0')).join(' '); }
  return '';
};

/* ------------------------------- Addresses ------------------------------- */
const ADDR = {
  parseIA(s) {
    const m = /^\s*(\d{1,2})\.(\d{1,2})\.(\d{1,3})\s*$/.exec(s || '');
    if (!m) return null;
    const a = +m[1], l = +m[2], d = +m[3];
    if (a > 15 || l > 15 || d > 255) return null;
    return { a, l, d, line: `${a}.${l}`, str: `${a}.${l}.${d}` };
  },
  parseGA(s) {
    const m = /^\s*(\d{1,2})\/(\d)\/(\d{1,3})\s*$/.exec(s || '');
    if (!m) return null;
    const main = +m[1], middle = +m[2], sub = +m[3];
    if (main > 31 || middle > 7 || sub > 255) return null;
    return { main, middle, sub };
  },
  ga: g => `${g.main}/${g.middle}/${g.sub}`,
  to2: g => `${g.main}/${g.middle * 256 + g.sub}`,
  toFree: g => g.main * 2048 + g.middle * 256 + g.sub,
};

/* -------------------------------- Catalog -------------------------------- */
const CH = 'ABCDEFGH';
const outs = (L, n) => Array.from({ length: n }, (_, i) => L + (i + 1));
/* Catalog of approved components, grouped by category (1–5 products per category). Fictional brand "Voltara". */
const CAT = {
  /* System devices */
  psu: { name: 'Power Supply 640 mA', order: 'VT-PS640.01', group: 'System devices', kind: 'system', din: true, w: 4, bus: false, psu: true,
    terms: ['L', 'N', 'B+', 'B-'], info: 'Generates the 29 V DC (SELV) bus voltage with an integrated choke. One per line (segment). Not a bus participant – it has no individual address.' },
  psu1280: { name: 'Power Supply 1280 mA with diagnostics & aux output', order: 'VT-PS1280.02', group: 'System devices', kind: 'system', din: true, w: 6, bus: false, psu: true, auxOut: true,
    terms: ['L', 'N', 'B+', 'B-', 'A+', 'A-'], info: 'Bus power supply with an additional unchoked 30 V DC auxiliary output (A+/A−) for devices such as weather stations and touch panels. The aux voltage is usually distributed on the yellow (+) / white (−) pair of the bus cable.' },
  lc: { name: 'Line Coupler', order: 'VT-LK.01', group: 'System devices', kind: 'system', din: true, w: 2, bus: true, coupler: true,
    terms: ['B+', 'B-'], info: 'Connects a line to the main line and filters group telegrams using its filter table. Always gets device number 0 (e.g. 1.1.0).' },
  ipr: { name: 'IP Router Secure', order: 'VT-IPR.S2', group: 'System devices', kind: 'system', din: true, w: 2, bus: true,
    terms: ['B+', 'B-'], info: 'Connects KNX TP to Ethernet (KNXnet/IP routing & tunnelling, KNX Data Secure and IP Secure). Used as backbone / area coupler (x.0.0) or line coupler.' },
  ipi: { name: 'IP Interface Secure', order: 'VT-IPS.S2', group: 'System devices', kind: 'system', din: true, w: 2, bus: true,
    terms: ['B+', 'B-'], info: 'Programming interface between the PC (Ethernet) and the bus, with KNXnet/IP Secure tunnelling and multiple simultaneous connections.' },
  /* Push buttons & panels */
  btn2: { name: 'Push Button 2-fold', order: 'VT-TS2.01', group: 'Push buttons & panels', kind: 'sensor', din: false, bus: true, app: 'button', ch: 2,
    terms: ['B+', 'B-'], info: 'Wall push button with 2 rockers. Each channel can be Switching, Dimming or Blind.' },
  btn4: { name: 'Push Button 4-fold', order: 'VT-TS4.01', group: 'Push buttons & panels', kind: 'sensor', din: false, bus: true, app: 'button', ch: 4,
    terms: ['B+', 'B-'], info: 'Wall push button with 4 rockers. Each channel can be Switching, Dimming or Blind.' },
  btn6: { model: 'glass', name: 'Glass Push Button 6-fold RGB (Secure)', order: 'VT-GT6.S1', group: 'Push buttons & panels', kind: 'sensor', din: false, bus: true, app: 'button', ch: 6,
    terms: ['B+', 'B-'], info: 'Capacitive glass push button with 6 touch areas, RGB status LEDs and KNX Data Secure.' },
  tp: { model: 'panel', name: 'Touch Panel 7" (needs aux voltage)', order: 'VT-TP7.S1', group: 'Push buttons & panels', kind: 'sensor', din: false, bus: true, app: 'button', ch: 8, aux: true,
    terms: ['B+', 'B-', 'A+', 'A-'], info: 'Room touch panel with 8 function tiles. Needs an auxiliary 24–30 V DC supply on A+/A− (yellow/white pair).' },
  /* Presence & motion */
  pd: { model: 'ceiling', name: 'Presence Detector 360°', order: 'VT-PM360.01', group: 'Presence & motion', kind: 'sensor', din: false, bus: true, app: 'presence',
    terms: ['B+', 'B-'], info: 'Ceiling presence detector. Sends ON when presence is detected and OFF after the delay time.' },
  md: { model: 'pir', name: 'Motion Detector Outdoor IP55', order: 'VT-BM220.02', group: 'Presence & motion', kind: 'sensor', din: false, bus: true, app: 'presence', outdoor: true,
    terms: ['B+', 'B-'], info: 'Wall-mounted outdoor motion detector (220°) for entrance and garden lighting.' },
  /* Climate & air quality */
  rtc: { name: 'Room Temperature Controller', order: 'VT-RTR.01', group: 'Climate & air quality', kind: 'sensor', din: false, bus: true, app: 'rtc',
    terms: ['B+', 'B-'], info: 'Measures the room temperature and calculates a heating control value (PI controller).' },
  aq: { name: 'Air Quality Sensor CO₂ / Temp / Humidity', order: 'VT-AQS.02', group: 'Climate & air quality', kind: 'sensor', din: false, bus: true, app: 'aq',
    terms: ['B+', 'B-'], info: 'Measures CO₂ (ppm), temperature and relative humidity. Switches ventilation when the CO₂ threshold is exceeded.' },
  /* Weather */
  ws: { model: 'weather', name: 'Weather Station GPS (needs aux voltage)', order: 'VT-WS.GPS', group: 'Weather', kind: 'sensor', din: false, bus: true, app: 'weather', aux: true, outdoor: true,
    terms: ['B+', 'B-', 'A+', 'A-'], info: 'Measures wind speed, rain, brightness and outdoor temperature. Sends a wind alarm to protect blinds. Needs auxiliary voltage on A+/A−.' },
  /* Binary inputs */
  bi4: { name: 'Binary Input 4-fold', order: 'VT-BE4.230', group: 'Binary inputs', kind: 'sensor', din: true, w: 2, bus: true, app: 'binary', ch: 4,
    terms: ['B+', 'B-'], info: 'Reads 4 potential-free contacts (window contacts, conventional switches, alarms) and sends KNX telegrams.' },
  /* Switch actuators */
  sa4: { name: 'Switch Actuator 4-fold 16 A', order: 'VT-SA4.16', group: 'Switch actuators', kind: 'actuator', din: true, w: 4, bus: true, app: 'switch', ch: 4,
    terms: ['B+', 'B-', 'L', 'N', ...outs('O', 4)], info: 'Switches 4 independent 230 V loads via relay contacts.' },
  sa8: { name: 'Switch Actuator 8-fold 16 A', order: 'VT-SA8.16', group: 'Switch actuators', kind: 'actuator', din: true, w: 8, bus: true, app: 'switch', ch: 8,
    terms: ['B+', 'B-', 'L', 'N', ...outs('O', 8)], info: 'Switches 8 independent 230 V loads via relay contacts.' },
  sa12: { name: 'Switch Actuator 12-fold 16 A with current detection', order: 'VT-SA12.16C', group: 'Switch actuators', kind: 'actuator', din: true, w: 12, bus: true, app: 'switch', ch: 12,
    terms: ['B+', 'B-', 'L', 'N', ...outs('O', 12)], info: '12 relay outputs with load current measurement per channel (energy monitoring, lamp failure detection).' },
  /* Dimming & lighting control */
  da2: { name: 'Universal Dimming Actuator 2-fold', order: 'VT-UD2.300', group: 'Dimming & lighting control', kind: 'actuator', din: true, w: 4, bus: true, app: 'dimmer', ch: 2,
    terms: ['B+', 'B-', 'L', 'N', ...outs('O', 2)], info: 'Dims 2 lamp circuits (LED / halogen) using phase control.' },
  da4: { name: 'Universal Dimming Actuator 4-fold LED', order: 'VT-UD4.210', group: 'Dimming & lighting control', kind: 'actuator', din: true, w: 6, bus: true, app: 'dimmer', ch: 4,
    terms: ['B+', 'B-', 'L', 'N', ...outs('O', 4)], info: 'Dims 4 LED circuits (trailing edge), automatic load detection.' },
  dali: { name: 'KNX DALI-2 Gateway (64 ballasts, 4 groups)', order: 'VT-DG64.D2', group: 'Dimming & lighting control', kind: 'actuator', din: true, w: 4, bus: true, app: 'dimmer', ch: 4, dali: true,
    terms: ['B+', 'B-', 'L', 'N', 'DA+', 'DA-'], info: 'Controls DALI-2 drivers over the 2-wire DALI line (DA+/DA−, polarity-independent, can share a 5-core mains cable). The lamps themselves get permanent L/N.' },
  /* Blind actuators */
  ba2: { name: 'Blind Actuator 2-fold', order: 'VT-JA2.230', group: 'Blind actuators', kind: 'actuator', din: true, w: 4, bus: true, app: 'blind', ch: 2,
    terms: ['B+', 'B-', 'L', 'N', 'U1', 'D1', 'U2', 'D2'], info: 'Drives 2 blind/shutter motors (up and down outputs per channel).' },
  ba4: { name: 'Blind Actuator 4-fold', order: 'VT-JA4.230', group: 'Blind actuators', kind: 'actuator', din: true, w: 8, bus: true, app: 'blind', ch: 4,
    terms: ['B+', 'B-', 'L', 'N', 'U1', 'D1', 'U2', 'D2', 'U3', 'D3', 'U4', 'D4'], info: 'Drives 4 blind/shutter motors with travel-time positioning and wind alarm.' },
  /* Heating actuators */
  ha4: { name: 'Heating Actuator 4-fold', order: 'VT-HA4.24', group: 'Heating actuators', kind: 'actuator', din: true, w: 4, bus: true, app: 'heating', ch: 4,
    terms: ['B+', 'B-', 'L', 'N', ...outs('O', 4)], info: 'Controls 4 thermal valve drives with PWM based on a 0..100 % control value.' },
  ha6: { name: 'Heating Actuator 6-fold 230 V', order: 'VT-HA6.230', group: 'Heating actuators', kind: 'actuator', din: true, w: 6, bus: true, app: 'heating', ch: 6,
    terms: ['B+', 'B-', 'L', 'N', ...outs('O', 6)], info: 'Controls 6 thermal valve drives (floor heating manifolds), with valve protection.' },
  /* Energy & metering */
  em: { name: 'Energy Meter 1-phase 63 A (KNX)', order: 'VT-EZ1.63', group: 'Energy & metering', kind: 'sensor', din: true, w: 2, bus: true, app: 'meter', mains: true,
    terms: ['B+', 'B-', 'L', 'N'], info: 'MID energy meter. Sends active power (DPT 14.056) and energy (DPT 13.010) on the bus.' },
  /* Logic & controllers */
  lm: { name: 'Logic & Time Module (Secure)', order: 'VT-LTM.S1', group: 'Logic & controllers', kind: 'system', din: true, w: 2, bus: true, app: 'logic',
    terms: ['B+', 'B-'], info: 'Logic gates (AND / OR / XOR / NOT) and timers for building automation.' },
  /* ---------------- catalogue extension (1.14): more devices of every kind ---------------- */
  psu160: { name: 'Power Supply 160 mA', order: 'VT-PS160.01', group: 'System devices', kind: 'system', din: true, w: 2, bus: false, psu: true, terms: ['L', 'N', 'B+', 'B-'], info: 'Compact bus power supply for small lines (up to about 15 devices).' },
  psu320: { name: 'Power Supply 320 mA', order: 'VT-PS320.01', group: 'System devices', kind: 'system', din: true, w: 4, bus: false, psu: true, terms: ['L', 'N', 'B+', 'B-'], info: 'Bus power supply for medium lines (up to about 30 devices).' },
  psu640d: { name: 'Power Supply 640 mA with diagnostics', order: 'VT-PS640.D2', group: 'System devices', kind: 'system', din: true, w: 4, bus: false, psu: true, terms: ['L', 'N', 'B+', 'B-'], info: 'Bus power supply with display of bus voltage, current and overload, and a reset button for the line.' },
  lr: { name: 'Line Repeater', order: 'VT-LR.01', group: 'System devices', kind: 'system', din: true, w: 2, bus: true, terms: ['B+', 'B-'], info: 'Adds another segment (64 devices) to a line; the new segment needs its own power supply. Gets a normal device address in the line.' },
  usb: { name: 'USB Interface (flush-mounted)', order: 'VT-USB.UP', group: 'System devices', kind: 'system', din: false, bus: true, terms: ['B+', 'B-'], info: 'Programming interface between a PC (USB) and the bus, mounted in a flush box like a push button.' },
  btn1: { name: 'Push Button 1-fold', order: 'VT-TS1.01', group: 'Push buttons & panels', kind: 'sensor', din: false, bus: true, app: 'button', ch: 1, terms: ['B+', 'B-'], info: 'Wall push button with one rocker (e.g. for a corridor or a toilet).' },
  btn3: { name: 'Push Button 3-fold', order: 'VT-TS3.01', group: 'Push buttons & panels', kind: 'sensor', din: false, bus: true, app: 'button', ch: 3, terms: ['B+', 'B-'], info: 'Wall push button with 3 rockers.' },
  btn8: { name: 'Push Button 8-fold with labelling field', order: 'VT-TS8.01', group: 'Push buttons & panels', kind: 'sensor', din: false, bus: true, app: 'button', ch: 8, terms: ['B+', 'B-'], info: 'Wall push button with 8 rockers and a printable labelling field – typical for meeting rooms.' },
  btn4t: { name: 'Push Button 4-fold with temperature sensor', order: 'VT-TS4.T1', group: 'Push buttons & panels', kind: 'sensor', din: false, bus: true, app: 'button', ch: 4, terms: ['B+', 'B-'], info: 'Push button with 4 rockers and a built-in room temperature sensor.' },
  btn2g: { name: 'Glass Push Button 2-fold', order: 'VT-GT2.01', group: 'Push buttons & panels', kind: 'sensor', din: false, bus: true, app: 'button', ch: 2, model: 'glass', terms: ['B+', 'B-'], info: 'Capacitive glass push button with 2 touch areas and status LEDs.' },
  btn4g: { name: 'Glass Push Button 4-fold (Secure)', order: 'VT-GT4.S1', group: 'Push buttons & panels', kind: 'sensor', din: false, bus: true, app: 'button', ch: 4, model: 'glass', terms: ['B+', 'B-'], info: 'Capacitive glass push button with 4 touch areas, proximity sensor and KNX Data Secure.' },
  tp4: { name: 'Touch Panel 4.3" (needs aux voltage)', order: 'VT-TP4.S1', group: 'Push buttons & panels', kind: 'sensor', din: false, bus: true, app: 'button', ch: 6, aux: true, model: 'panel', terms: ['B+', 'B-', 'A+', 'A-'], info: 'Small room touch panel with 6 function tiles. Needs auxiliary voltage on A+/A− (yellow/white pair).' },
  pd2: { name: 'Presence Detector Mini (flush ceiling)', order: 'VT-PM360.M', group: 'Presence & motion', kind: 'sensor', din: false, bus: true, app: 'presence', model: 'ceiling', terms: ['B+', 'B-'], info: 'Small ceiling presence detector for offices and bathrooms.' },
  pdc: { name: 'Presence Detector Corridor 30 m', order: 'VT-PM30.C', group: 'Presence & motion', kind: 'sensor', din: false, bus: true, app: 'presence', model: 'ceiling', terms: ['B+', 'B-'], info: 'Ceiling detector with a long, narrow detection area for corridors.' },
  pdl: { name: 'Presence Detector with constant light control', order: 'VT-PM360.L', group: 'Presence & motion', kind: 'sensor', din: false, bus: true, app: 'presence', model: 'ceiling', terms: ['B+', 'B-'], info: 'Presence detector with a light sensor that keeps the room brightness constant together with a dimmer.' },
  md2: { name: 'Motion Detector Indoor 180°', order: 'VT-BM180.01', group: 'Presence & motion', kind: 'sensor', din: false, bus: true, app: 'presence', model: 'pir', terms: ['B+', 'B-'], info: 'Wall-mounted motion detector for stairways and hallways.' },
  md3: { name: 'Motion Detector Outdoor 280° IP55', order: 'VT-BM280.02', group: 'Presence & motion', kind: 'sensor', din: false, bus: true, app: 'presence', outdoor: true, model: 'pir', terms: ['B+', 'B-'], info: 'Outdoor motion detector with a wide 280° angle for corners of buildings.' },
  rtc2: { name: 'Room Controller with display', order: 'VT-RTR.D1', group: 'Climate & air quality', kind: 'sensor', din: false, bus: true, app: 'rtc', terms: ['B+', 'B-'], info: 'Room temperature controller with display and buttons for the setpoint and the operating mode.' },
  rtc3: { name: 'Floor Heating Thermostat', order: 'VT-RTR.FH', group: 'Climate & air quality', kind: 'sensor', din: false, bus: true, app: 'rtc', terms: ['B+', 'B-'], info: 'Room controller tuned for slow floor heating systems.' },
  rtcg: { name: 'Glass Room Controller (Secure)', order: 'VT-GRT.S1', group: 'Climate & air quality', kind: 'sensor', din: false, bus: true, app: 'rtc', model: 'glass', terms: ['B+', 'B-'], info: 'Glass room controller with touch buttons, display and KNX Data Secure.' },
  aq2: { name: 'CO₂ Sensor flush-mounted', order: 'VT-CO2.UP', group: 'Climate & air quality', kind: 'sensor', din: false, bus: true, app: 'aq', terms: ['B+', 'B-'], info: 'Measures CO₂, temperature and humidity in a flush box – controls ventilation on demand.' },
  aq3: { name: 'VOC Air Quality Sensor', order: 'VT-VOC.01', group: 'Climate & air quality', kind: 'sensor', din: false, bus: true, app: 'aq', terms: ['B+', 'B-'], info: 'Measures volatile organic compounds (air quality index), temperature and humidity.' },
  ws2: { name: 'Weather Station Basic (needs aux voltage)', order: 'VT-WS.B1', group: 'Weather', kind: 'sensor', din: false, bus: true, app: 'weather', aux: true, outdoor: true, model: 'weather', terms: ['B+', 'B-', 'A+', 'A-'], info: 'Measures wind, rain, brightness and temperature – without GPS. Needs auxiliary voltage.' },
  ws3: { name: 'Wind & Rain Sensor', order: 'VT-WR.01', group: 'Weather', kind: 'sensor', din: false, bus: true, app: 'weather', outdoor: true, model: 'weather', terms: ['B+', 'B-'], info: 'Bus-powered wind and rain sensor for awning and window protection.' },
  ws4: { name: 'Brightness & Twilight Sensor', order: 'VT-HD.01', group: 'Weather', kind: 'sensor', din: false, bus: true, app: 'weather', outdoor: true, model: 'weather', terms: ['B+', 'B-'], info: 'Outdoor brightness sensor for twilight switching and sun protection.' },
  bi2: { name: 'Binary Input 2-fold (flush-mounted)', order: 'VT-BE2.UP', group: 'Binary inputs', kind: 'sensor', din: false, bus: true, app: 'binary', ch: 2, terms: ['B+', 'B-'], info: 'Fits behind a conventional switch or in a flush box; reads 2 potential-free contacts.' },
  bi4f: { name: 'Binary Input 4-fold (flush-mounted)', order: 'VT-BE4.UP', group: 'Binary inputs', kind: 'sensor', din: false, bus: true, app: 'binary', ch: 4, terms: ['B+', 'B-'], info: 'Flush-mounted binary input for 4 contacts (e.g. window contacts in one room).' },
  bi8: { name: 'Binary Input 8-fold 230 V', order: 'VT-BE8.230', group: 'Binary inputs', kind: 'sensor', din: true, w: 4, bus: true, app: 'binary', ch: 8, terms: ['B+', 'B-'], info: 'DIN rail binary input for 8 signals (230 V or contacts), e.g. alarm and status contacts.' },
  sa2: { name: 'Switch Actuator 2-fold 16 A', order: 'VT-SA2.16', group: 'Switch actuators', kind: 'actuator', din: true, w: 2, bus: true, app: 'switch', ch: 2, terms: ['B+', 'B-', 'L', 'N', ...outs('O', 2)], info: 'Switches 2 independent 230 V loads.' },
  sa3: { name: 'Switch Actuator 3-fold 16 A', order: 'VT-SA3.16', group: 'Switch actuators', kind: 'actuator', din: true, w: 4, bus: true, app: 'switch', ch: 3, terms: ['B+', 'B-', 'L', 'N', ...outs('O', 3)], info: 'Switches 3 independent 230 V loads.' },
  sa4c: { name: 'Switch Actuator 4-fold 20 A C-load', order: 'VT-SA4.20C', group: 'Switch actuators', kind: 'actuator', din: true, w: 4, bus: true, app: 'switch', ch: 4, terms: ['B+', 'B-', 'L', 'N', ...outs('O', 4)], info: 'Relays for high inrush currents (LED drivers, capacitive loads).' },
  sa6: { name: 'Switch Actuator 6-fold 10 A', order: 'VT-SA6.10', group: 'Switch actuators', kind: 'actuator', din: true, w: 6, bus: true, app: 'switch', ch: 6, terms: ['B+', 'B-', 'L', 'N', ...outs('O', 6)], info: 'Switches 6 lighting circuits.' },
  sa8m: { name: 'Switch Actuator 8-fold with manual operation', order: 'VT-SA8.16M', group: 'Switch actuators', kind: 'actuator', din: true, w: 8, bus: true, app: 'switch', ch: 8, terms: ['B+', 'B-', 'L', 'N', ...outs('O', 8)], info: '8 relay outputs with push buttons on the front to switch by hand (commissioning, emergencies).' },
  sa16: { name: 'Switch Actuator 16-fold 16 A', order: 'VT-SA16.16', group: 'Switch actuators', kind: 'actuator', din: true, w: 12, bus: true, app: 'switch', ch: 16, terms: ['B+', 'B-', 'L', 'N', ...outs('O', 16)], info: '16 relay outputs for large distribution boards.' },
  da1: { name: 'Universal Dimming Actuator 1-fold 500 W', order: 'VT-UD1.500', group: 'Dimming & lighting control', kind: 'actuator', din: true, w: 4, bus: true, app: 'dimmer', ch: 1, terms: ['B+', 'B-', 'L', 'N', ...outs('O', 1)], info: 'One powerful dimming channel for a large lighting group.' },
  da3: { name: 'LED Dimming Actuator 3-fold', order: 'VT-LD3.210', group: 'Dimming & lighting control', kind: 'actuator', din: true, w: 4, bus: true, app: 'dimmer', ch: 3, terms: ['B+', 'B-', 'L', 'N', ...outs('O', 3)], info: 'Dims 3 LED circuits with trailing edge.' },
  da6: { name: 'LED Dimming Actuator 6-fold', order: 'VT-LD6.150', group: 'Dimming & lighting control', kind: 'actuator', din: true, w: 8, bus: true, app: 'dimmer', ch: 6, terms: ['B+', 'B-', 'L', 'N', ...outs('O', 6)], info: 'Dims 6 LED circuits.' },
  da8: { name: 'LED Dimming Actuator 8-fold', order: 'VT-LD8.100', group: 'Dimming & lighting control', kind: 'actuator', din: true, w: 12, bus: true, app: 'dimmer', ch: 8, terms: ['B+', 'B-', 'L', 'N', ...outs('O', 8)], info: 'Dims 8 small LED circuits (100 W each).' },
  dali8: { name: 'KNX DALI-2 Gateway (64 ballasts, 8 groups)', order: 'VT-DG64.G8', group: 'Dimming & lighting control', kind: 'actuator', din: true, w: 4, bus: true, app: 'dimmer', ch: 8, dali: true, terms: ['B+', 'B-', 'L', 'N', 'DA+', 'DA-'], info: 'DALI-2 gateway with 8 groups and emergency light monitoring.' },
  daliT: { name: 'KNX DALI-2 Gateway Tunable White', order: 'VT-DG64.TW', group: 'Dimming & lighting control', kind: 'actuator', din: true, w: 4, bus: true, app: 'dimmer', ch: 4, dali: true, terms: ['B+', 'B-', 'L', 'N', 'DA+', 'DA-'], info: 'DALI-2 gateway that also controls the colour temperature (DT8) of tunable white lights.' },
  ba1: { name: 'Blind Actuator 1-fold', order: 'VT-JA1.230', group: 'Blind actuators', kind: 'actuator', din: true, w: 2, bus: true, app: 'blind', ch: 1, terms: ['B+', 'B-', 'L', 'N', ...['U1', 'D1']], info: 'Drives one blind or awning motor.' },
  ba6: { name: 'Blind Actuator 6-fold', order: 'VT-JA6.230', group: 'Blind actuators', kind: 'actuator', din: true, w: 8, bus: true, app: 'blind', ch: 6, terms: ['B+', 'B-', 'L', 'N', ...['U1', 'D1', 'U2', 'D2', 'U3', 'D3', 'U4', 'D4', 'U5', 'D5', 'U6', 'D6']], info: 'Drives 6 blind/shutter motors.' },
  ba8: { name: 'Blind Actuator 8-fold', order: 'VT-JA8.230', group: 'Blind actuators', kind: 'actuator', din: true, w: 12, bus: true, app: 'blind', ch: 8, terms: ['B+', 'B-', 'L', 'N', ...['U1', 'D1', 'U2', 'D2', 'U3', 'D3', 'U4', 'D4', 'U5', 'D5', 'U6', 'D6', 'U7', 'D7', 'U8', 'D8']], info: 'Drives 8 motors – typical for office facades.' },
  ba4c: { name: 'Blind Actuator 4-fold with manual operation', order: 'VT-JA4.M', group: 'Blind actuators', kind: 'actuator', din: true, w: 8, bus: true, app: 'blind', ch: 4, terms: ['B+', 'B-', 'L', 'N', ...['U1', 'D1', 'U2', 'D2', 'U3', 'D3', 'U4', 'D4']], info: '4 channels with front buttons for moving the blinds by hand.' },
  ba2s: { name: 'Shutter Actuator 2-fold Comfort', order: 'VT-JA2.C', group: 'Blind actuators', kind: 'actuator', din: true, w: 4, bus: true, app: 'blind', ch: 2, terms: ['B+', 'B-', 'L', 'N', ...['U1', 'D1', 'U2', 'D2']], info: 'Shutter actuator with automatic travel time detection.' },
  ha2: { name: 'Heating Actuator 2-fold', order: 'VT-HA2.230', group: 'Heating actuators', kind: 'actuator', din: true, w: 2, bus: true, app: 'heating', ch: 2, terms: ['B+', 'B-', 'L', 'N', ...outs('O', 2)], info: 'Controls 2 thermal valve drives.' },
  ha8: { name: 'Heating Actuator 8-fold', order: 'VT-HA8.230', group: 'Heating actuators', kind: 'actuator', din: true, w: 8, bus: true, app: 'heating', ch: 8, terms: ['B+', 'B-', 'L', 'N', ...outs('O', 8)], info: 'Controls 8 valve drives of a floor heating manifold.' },
  ha12: { name: 'Heating Actuator 12-fold', order: 'VT-HA12.230', group: 'Heating actuators', kind: 'actuator', din: true, w: 12, bus: true, app: 'heating', ch: 12, terms: ['B+', 'B-', 'L', 'N', ...outs('O', 12)], info: 'Controls 12 valve drives for large heating circuits.' },
  ha6c: { name: 'Heating Actuator 6-fold with controllers', order: 'VT-HA6.RC', group: 'Heating actuators', kind: 'actuator', din: true, w: 6, bus: true, app: 'heating', ch: 6, terms: ['B+', 'B-', 'L', 'N', ...outs('O', 6)], info: 'Heating actuator with built-in PI controllers per channel.' },
  ha4b: { name: 'Heating Actuator 4-fold 24 V', order: 'VT-HA4.24V', group: 'Heating actuators', kind: 'actuator', din: true, w: 4, bus: true, app: 'heating', ch: 4, terms: ['B+', 'B-', 'L', 'N', ...outs('O', 4)], info: 'Heating actuator for 24 V valve drives (with internal supply).' },
  em3: { name: 'Energy Meter 3-phase 80 A (KNX)', order: 'VT-EZ3.80', group: 'Energy & metering', kind: 'sensor', din: true, w: 4, bus: true, app: 'meter', mains: true, terms: ['B+', 'B-', 'L', 'N'], info: '3-phase MID energy meter for the whole building.' },
  em1s: { name: 'Energy Meter 1-phase 40 A compact', order: 'VT-EZ1.40', group: 'Energy & metering', kind: 'sensor', din: true, w: 1, bus: true, app: 'meter', mains: true, terms: ['B+', 'B-', 'L', 'N'], info: 'Compact meter for single circuits (e.g. a heat pump or a wallbox).' },
  emi: { name: 'Current Detection Module 3-fold', order: 'VT-SM3.01', group: 'Energy & metering', kind: 'sensor', din: true, w: 2, bus: true, app: 'meter', mains: true, terms: ['B+', 'B-', 'L', 'N'], info: 'Measures the current of 3 circuits and reports power values.' },
  emg: { name: 'Energy Gateway (smart meter interface)', order: 'VT-EGW.01', group: 'Energy & metering', kind: 'sensor', din: true, w: 2, bus: true, app: 'meter', mains: true, terms: ['B+', 'B-', 'L', 'N'], info: 'Reads the utility smart meter and sends consumption and feed-in on the bus.' },
  lm2: { name: 'Logic Module Basic', order: 'VT-LM.01', group: 'Logic & controllers', kind: 'system', din: true, w: 2, bus: true, app: 'logic', terms: ['B+', 'B-'], info: 'Logic gates and comparators for simple automation.' },
  srv: { name: 'Visualisation Server (Secure)', order: 'VT-VIS.S1', group: 'Logic & controllers', kind: 'system', din: true, w: 4, bus: true, app: 'logic', terms: ['B+', 'B-'], info: 'Web visualisation, scenes, schedules and remote access for phones and tablets.' },
  clk: { name: 'Astro Time Switch 4-channel', order: 'VT-ZS4.A', group: 'Logic & controllers', kind: 'system', din: true, w: 2, bus: true, app: 'logic', terms: ['B+', 'B-'], info: 'Yearly time switch with sunrise/sunset (astro) times – e.g. outdoor lights and blinds.' },
  scn: { name: 'Scene Module 16 scenes', order: 'VT-SZ16.01', group: 'Logic & controllers', kind: 'system', din: true, w: 2, bus: true, app: 'logic', terms: ['B+', 'B-'], info: 'Stores and recalls up to 16 scenes for lighting, blinds and heating.' },
  /* Loads (non-KNX) */
  lamp: { name: 'Ceiling Lamp 230 V', order: '—', group: 'Loads (non-KNX)', kind: 'load', load: 'lamp', bus: false, terms: ['L', 'N', 'PE'], info: 'A normal 230 V lamp (protection class I). L to an actuator output, N to neutral, PE (green-yellow) to earth.' },
  dlamp: { name: 'Dimmable LED Lamp', order: '—', group: 'Loads (non-KNX)', kind: 'load', load: 'dim', bus: false, terms: ['L', 'N', 'PE'], info: 'A dimmable 230 V LED lamp. Connect L to a dimming actuator output.' },
  dalilamp: { name: 'LED Panel with DALI-2 Driver', order: '—', group: 'Loads (non-KNX)', kind: 'load', load: 'dali', bus: false, terms: ['DA+', 'DA-', 'L', 'N', 'PE'], info: 'Permanent L/N/PE supply; dimmed digitally via the DALI line (DA+/DA−) from a DALI gateway.' },
  motor: { name: 'Blind Motor 230 V', order: '—', group: 'Loads (non-KNX)', kind: 'load', load: 'blind', bus: false, terms: ['U', 'D', 'N', 'PE'], info: 'Tubular motor: U = up winding, D = down winding, N = neutral, PE = earth.' },
  valve: { name: 'Thermal Valve Drive', order: '—', group: 'Loads (non-KNX)', kind: 'load', load: 'valve', bus: false, terms: ['L', 'N'], info: 'Thermoelectric valve on a radiator / floor heating circuit (protection class II – no PE).' },
  wlamp: { name: 'Wall Lamp 230 V', order: '—', group: 'Loads (non-KNX)', kind: 'load', load: 'lamp', bus: false, terms: ['L', 'N', 'PE'], info: 'Wall light (protection class I): L to a switch actuator output, N, PE.' },
  olamp: { name: 'Outdoor Light IP44', order: '—', group: 'Loads (non-KNX)', kind: 'load', load: 'lamp', bus: false, terms: ['L', 'N', 'PE'], info: 'Outdoor wall light – often switched by a motion detector or a time switch.' },
  fan: { name: 'Exhaust Fan 230 V', order: '—', group: 'Loads (non-KNX)', kind: 'load', load: 'lamp', bus: false, terms: ['L', 'N', 'PE'], info: 'Ventilation fan for bathrooms – switched by a switch actuator (e.g. on CO₂ / humidity).' },
  sock: { name: 'Switched Socket Outlet', order: '—', group: 'Loads (non-KNX)', kind: 'load', load: 'lamp', bus: false, terms: ['L', 'N', 'PE'], info: 'Socket outlet switched by an actuator channel (e.g. for a floor lamp).' },
  dstrip: { name: 'Dimmable LED Strip with driver', order: '—', group: 'Loads (non-KNX)', kind: 'load', load: 'dim', bus: false, terms: ['L', 'N', 'PE'], info: 'LED strip with a phase-dimmable 230 V driver – connect L to a dimming actuator output.' },
  dspot: { name: 'Dimmable LED Spot GU10', order: '—', group: 'Loads (non-KNX)', kind: 'load', load: 'dim', bus: false, terms: ['L', 'N', 'PE'], info: 'Recessed dimmable LED spot.' },
  dalidl: { name: 'DALI-2 LED Downlight', order: '—', group: 'Loads (non-KNX)', kind: 'load', load: 'dali', bus: false, terms: ['DA+', 'DA-', 'L', 'N', 'PE'], info: 'Downlight with DALI-2 driver: permanent L/N/PE, dimmed via DA+/DA−.' },
  rmotor: { name: 'Roller Shutter Motor 230 V', order: '—', group: 'Loads (non-KNX)', kind: 'load', load: 'blind', bus: false, terms: ['U', 'D', 'N', 'PE'], info: 'Tubular motor of a roller shutter: U = up, D = down, N, PE.' },
  amotor: { name: 'Awning Motor 230 V', order: '—', group: 'Loads (non-KNX)', kind: 'load', load: 'blind', bus: false, terms: ['U', 'D', 'N', 'PE'], info: 'Awning motor – retracted automatically on wind alarm.' },
  fvalve: { name: 'Floor Heating Valve Drive', order: '—', group: 'Loads (non-KNX)', kind: 'load', load: 'valve', bus: false, terms: ['L', 'N'], info: 'Thermoelectric valve on a floor heating manifold (no PE).' },
};
const isCouplerDev = d => !!CAT[d.cat].coupler || d.cat === 'ipr';
const LOAD_FOR_APP = { switch: 'lamp', dimmer: 'dlamp', blind: 'motor', heating: 'valve' };

/* Communication objects – fixed numbering per application like real devices */
function allObjects(dev) {
  const c = CAT[dev.cat], P = dev.params || {}, out = [];
  const o = (key, num, name, func, dpt, flags, show = true) => out.push({ key, num, name, func, dpt, def: flags, show });
  switch (c.app) {
    case 'button':
      for (let i = 0; i < c.ch; i++) {
        const X = CH[i], f = P[`${X}.func`] || 'switch', b = i * 4;
        o(`${X}.sw`, b, `Channel ${X}`, 'Switching', '1.001', 'CWT', f === 'switch' || f === 'dim');
        o(`${X}.dim`, b + 1, `Channel ${X}`, 'Dimming', '3.007', 'CT', f === 'dim');
        o(`${X}.ud`, b + 2, `Channel ${X}`, 'Blind Up/Down', '1.008', 'CT', f === 'blind');
        o(`${X}.st`, b + 3, `Channel ${X}`, 'Stop/Lamella', '1.007', 'CT', f === 'blind');
      }
      break;
    case 'switch':
      for (let n = 1; n <= c.ch; n++) {
        const b = (n - 1) * 3;
        o(`${n}.sw`, b, `Output ${n}`, 'Switching', '1.001', 'CW');
        o(`${n}.st`, b + 1, `Output ${n}`, 'Status switching', '1.001', 'CRT', (P[`${n}.status`] || 'on') === 'on');
      }
      break;
    case 'dimmer':
      for (let n = 1; n <= c.ch; n++) {
        const b = (n - 1) * 5;
        o(`${n}.sw`, b, `Output ${n}`, 'Switching', '1.001', 'CW');
        o(`${n}.rel`, b + 1, `Output ${n}`, 'Relative dimming', '3.007', 'CW');
        o(`${n}.val`, b + 2, `Output ${n}`, 'Brightness value', '5.001', 'CW');
        o(`${n}.sst`, b + 3, `Output ${n}`, 'Status switching', '1.001', 'CRT');
        o(`${n}.sval`, b + 4, `Output ${n}`, 'Status brightness value', '5.001', 'CRT');
      }
      break;
    case 'blind':
      for (let n = 1; n <= c.ch; n++) {
        const b = (n - 1) * 4;
        o(`${n}.ud`, b, `Channel ${n}`, 'Move Up/Down', '1.008', 'CW');
        o(`${n}.st`, b + 1, `Channel ${n}`, 'Stop/Lamella', '1.007', 'CW');
        o(`${n}.pos`, b + 2, `Channel ${n}`, 'Position', '5.001', 'CW');
        o(`${n}.spos`, b + 3, `Channel ${n}`, 'Status position', '5.001', 'CRT');
      }
      for (let n = 1; n <= c.ch; n++) o(`${n}.wind`, c.ch * 4 + n - 1, `Channel ${n}`, 'Wind alarm (safety)', '1.005', 'CW');
      break;
    case 'binary':
      for (let n = 1; n <= c.ch; n++) o(`${n}.sw`, n - 1, `Input ${n}`, 'Switching', '1.001', 'CWT');
      break;
    case 'weather':
      o('wind', 0, 'Wind speed', 'Measured value', '9.005', 'CRT');
      o('bright', 1, 'Brightness', 'Measured value', '9.004', 'CRT');
      o('temp', 2, 'Outdoor temperature', 'Measured value', '9.001', 'CRT');
      o('rain', 3, 'Rain', 'Alarm', '1.005', 'CRT');
      o('walarm', 4, 'Wind alarm', 'Alarm', '1.005', 'CT');
      break;
    case 'aq':
      o('co2', 0, 'CO₂', 'Measured value', '9.008', 'CRT');
      o('temp', 1, 'Temperature', 'Measured value', '9.001', 'CRT');
      o('hum', 2, 'Humidity', 'Measured value', '9.007', 'CRT');
      o('vent', 3, 'Ventilation', 'Switching (CO₂ threshold)', '1.001', 'CT');
      break;
    case 'logic':
      o('in1', 0, 'Gate 1', 'Input 1', '1.001', 'CW');
      o('in2', 1, 'Gate 1', 'Input 2', '1.001', 'CW');
      o('out', 2, 'Gate 1', 'Output', '1.001', 'CT');
      break;
    case 'meter':
      o('power', 0, 'Meter', 'Active power', '14.056', 'CRT');
      o('energy', 1, 'Meter', 'Active energy', '13.010', 'CRT');
      break;
    case 'heating':
      for (let n = 1; n <= c.ch; n++) o(`${n}.val`, n - 1, `Valve ${n}`, 'Control value', '5.001', 'CW');
      break;
    case 'presence':
      o('out', 0, 'Presence', 'Switching output', '1.001', 'CT');
      o('lux', 1, 'Brightness', 'Measured value', '9.004', 'CRT');
      break;
    case 'rtc':
      o('temp', 0, 'Actual temperature', 'Measured value', '9.001', 'CRT');
      o('sp', 1, 'Setpoint', 'Base setpoint', '9.001', 'CW');
      o('ctrl', 2, 'Heating', 'Control value', '5.001', 'CT');
      break;
  }
  return out;
}
const deviceObjects = dev => allObjects(dev).filter(o => o.show);

function deviceParams(dev) {
  const c = CAT[dev.cat], pages = [];
  const opt = (...a) => a.map(x => ({ v: x[0], l: x[1] }));
  pages.push({ page: 'General', params: [{ key: 'startup', label: 'Behaviour after bus voltage recovery', def: 'none', options: opt(['none', 'No reaction'], ['send', 'Send status objects']) }] });
  if (c.app === 'button') for (let i = 0; i < c.ch; i++) {
    const X = CH[i];
    pages.push({ page: `Channel ${X}`, params: [
      { key: `${X}.func`, label: `Function of channel ${X}`, def: 'switch', options: opt(['switch', 'Switching'], ['dim', 'Dimming'], ['blind', 'Blind'], ['off', 'Disabled']) },
      { key: `${X}.react`, label: 'Reaction on rising edge (switching)', def: 'toggle', options: opt(['toggle', 'TOGGLE'], ['on', 'ON'], ['off', 'OFF']) },
    ] });
  }
  if (c.app === 'switch') for (let n = 1; n <= c.ch; n++) pages.push({ page: `Output ${n}`, params: [
    { key: `${n}.mode`, label: 'Operating mode', def: 'no', options: opt(['no', 'Normally open (NO)'], ['nc', 'Normally closed (NC)']) },
    { key: `${n}.status`, label: 'Status object', def: 'on', options: opt(['on', 'Enabled'], ['off', 'Disabled']) },
    { key: `${n}.stair`, label: 'Staircase lighting function', def: 'off', options: opt(['off', 'Disabled'], ['60', '60 s'], ['180', '180 s']) },
  ] });
  if (c.app === 'dimmer') for (let n = 1; n <= c.ch; n++) pages.push({ page: `Output ${n}`, params: [
    { key: `${n}.onval`, label: 'Switch-on brightness', def: '100', options: opt(['100', '100 %'], ['75', '75 %'], ['50', '50 %'], ['last', 'Last value']) },
    { key: `${n}.min`, label: 'Minimum brightness', def: '5', options: opt(['1', '1 %'], ['5', '5 %'], ['10', '10 %']) },
    { key: `${n}.load`, label: 'Load type', def: 'led', options: opt(['led', 'LED (trailing edge)'], ['ind', 'Inductive (leading edge)']) },
  ] });
  if (c.app === 'blind') for (let n = 1; n <= c.ch; n++) pages.push({ page: `Channel ${n}`, params: [
    { key: `${n}.type`, label: 'Type of hanging', def: 'blind', options: opt(['blind', 'Venetian blind'], ['shutter', 'Roller shutter']) },
    { key: `${n}.time`, label: 'Travel time', def: '30', options: opt(['20', '20 s'], ['30', '30 s'], ['60', '60 s']) },
  ] });
  if (c.app === 'heating') for (let n = 1; n <= c.ch; n++) pages.push({ page: `Valve ${n}`, params: [
    { key: `${n}.vt`, label: 'Valve type', def: 'nc', options: opt(['nc', 'Normally closed'], ['no', 'Normally open']) },
  ] });
  if (c.app === 'presence') pages.push({ page: 'Presence', params: [
    { key: 'mode', label: 'Operating mode', def: 'auto', options: opt(['auto', 'Fully automatic (ON and OFF)'], ['semi', 'Semi automatic (OFF only)']) },
    { key: 'delay', label: 'Switch-off delay', def: '300', options: opt(['60', '1 min'], ['300', '5 min'], ['900', '15 min']) },
  ] });
  if (c.app === 'rtc') pages.push({ page: 'Controller', params: [
    { key: 'base', label: 'Base setpoint', def: '21', options: opt(['19', '19 °C'], ['20', '20 °C'], ['21', '21 °C'], ['22', '22 °C']) },
  ] });
  if (c.app === 'binary') for (let n = 1; n <= c.ch; n++) pages.push({ page: `Input ${n}`, params: [
    { key: `${n}.close`, label: 'Reaction when contact closes', def: 'on', options: opt(['on', 'ON'], ['off', 'OFF'], ['toggle', 'TOGGLE'], ['none', 'No reaction']) },
    { key: `${n}.open`, label: 'Reaction when contact opens', def: 'off', options: opt(['off', 'OFF'], ['on', 'ON'], ['none', 'No reaction']) },
  ] });
  if (c.app === 'weather') pages.push({ page: 'Wind', params: [
    { key: 'thr', label: 'Wind alarm threshold', def: '10', options: opt(['5', '5 m/s'], ['10', '10 m/s'], ['15', '15 m/s']) },
  ] });
  if (c.app === 'aq') pages.push({ page: 'CO₂', params: [
    { key: 'thr', label: 'Ventilation ON above', def: '1000', options: opt(['800', '800 ppm'], ['1000', '1000 ppm'], ['1400', '1400 ppm']) },
  ] });
  if (c.app === 'logic') pages.push({ page: 'Gate 1', params: [
    { key: 'fn', label: 'Logic function', def: 'and', options: opt(['and', 'AND'], ['or', 'OR'], ['xor', 'XOR'], ['not', 'NOT (input 1)']) },
  ] });
  if (c.app === 'meter') pages.push({ page: 'Meter', params: [
    { key: 'cyc', label: 'Send power on change of', def: '10', options: opt(['1', '1 W'], ['10', '10 W'], ['50', '50 W']) },
  ] });
  if (c.coupler) pages.push({ page: 'Routing', params: [
    { key: 'grp', label: 'Group telegrams (main line ⇄ line)', def: 'filter', options: opt(['filter', 'Filter (use filter table)'], ['route', 'Route all'], ['block', 'Block']) },
  ] });
  return pages;
}
const paramVal = (dev, key) => {
  if (dev.params && dev.params[key] !== undefined) return dev.params[key];
  for (const pg of deviceParams(dev)) for (const p of pg.params) if (p.key === key) return p.def;
  return undefined;
};
function fullParams(dev) { const o = {}; for (const pg of deviceParams(dev)) for (const p of pg.params) o[p.key] = paramVal(dev, p.key); return o; }

function flagsOf(dev, key, objs) {
  if (dev.flags && dev.flags[key]) return dev.flags[key];
  const o = (objs || allObjects(dev)).find(x => x.key === key);
  const d = o ? o.def : '';
  return { c: d.includes('C'), r: d.includes('R'), w: d.includes('W'), t: d.includes('T'), u: d.includes('U') };
}

/* -------------------------------- Project -------------------------------- */
function newProject(name = 'New project') {
  const b = U.uid('sp'), f = U.uid('sp');
  return {
    v: 1, name, autoIA: true, connection: null,
    spaces: [
      { id: b, type: 'building', name: 'Building', parent: null },
      { id: f, type: 'floor', name: 'Ground floor', parent: b },
    ],
    areas: [{ a: 1, name: 'Area 1' }],
    lines: [{ a: 1, l: 0, name: 'Main line 1.0' }, { a: 1, l: 1, name: 'Line 1.1' }],
    mains: [], middles: [], gas: [],
    devices: [], wires: [], rt: {},
  };
}
const P = {
  space: (p, id) => p.spaces.find(s => s.id === id),
  dev: (p, id) => p.devices.find(d => d.id === id),
  ga: (p, id) => p.gas.find(g => g.id === id),
  gaByAddr: (p, s) => p.gas.find(g => ADDR.ga(g) === s),
  addSpace(p, type, name, parent) { const s = { id: U.uid('sp'), type, name, parent }; p.spaces.push(s); return s; },
  children: (p, id) => p.spaces.filter(s => s.parent === id),
  roomsOf: p => p.spaces.filter(s => s.type === 'room' || s.type === 'dist' || s.type === 'corridor'),
  nextFreeDevNum(p, line, coupler) {
    if (coupler) return 0;
    const used = new Set(p.devices.filter(d => d.ia && d.ia.startsWith(line + '.')).map(d => +d.ia.split('.')[2]));
    for (let i = 1; i < 256; i++) if (!used.has(i)) return i;
    return null;
  },
  addDevice(p, cat, opt = {}) {
    const c = CAT[cat];
    const d = { id: U.uid('dv'), cat, name: opt.name || c.name, space: opt.space || null, line: null, ia: null,
      params: {}, links: {}, flags: {}, prog: false, loadedIA: null, loadedApp: null, feed: opt.feed || null, desc: opt.desc || '' };
    if (c.bus) {
      const line = opt.line || (p.lines.find(l => l.l > 0) ? `${p.lines.find(l => l.l > 0).a}.${p.lines.find(l => l.l > 0).l}` : '1.1');
      if (opt.ia !== undefined) { d.ia = opt.ia; d.line = opt.ia ? ADDR.parseIA(opt.ia).line : (opt.line || null); }
      else if (p.autoIA) { d.line = line; const n = P.nextFreeDevNum(p, line, c.coupler || cat === 'ipr'); d.ia = n == null ? null : `${line}.${n}`; }
    } else if (c.psu) d.line = opt.line || '1.1';
    p.devices.push(d);
    return d;
  },
  removeDevice(p, id) { p.devices = p.devices.filter(d => d.id !== id); p.wires = p.wires.filter(w => !w.a.startsWith(id + ':') && !w.b.startsWith(id + ':')); delete p.rt[id]; },
  addGA(p, main, middle, sub, name, dpt) {
    if (!p.mains.find(m => m.num === main)) p.mains.push({ num: main, name: `Main group ${main}` });
    if (!p.middles.find(m => m.main === main && m.num === middle)) p.middles.push({ main, num: middle, name: `Middle group ${main}/${middle}` });
    const g = { id: U.uid('ga'), main, middle, sub, name, dpt: dpt || null, desc: '' };
    p.gas.push(g);
    return g;
  },
  link(p, dev, key, ga) { (dev.links[key] = dev.links[key] || []); if (!dev.links[key].includes(ga.id)) dev.links[key].push(ga.id); },
  linkedGAs: (p, dev, key) => (dev.links[key] || []).map(id => P.ga(p, id)).filter(Boolean),
  associations(p, ga) {
    const res = [];
    for (const d of p.devices) for (const o of deviceObjects(d)) {
      const l = d.links[o.key] || [];
      const i = l.indexOf(ga.id);
      if (i >= 0) res.push({ dev: d, obj: o, sending: i === 0 });
    }
    return res;
  },
  /* snapshot of the configuration as it would be downloaded into the device */
  snapshot(p, d) {
    const objs = deviceObjects(d), links = {}, flags = {};
    for (const o of objs) {
      const l = (d.links[o.key] || []).map(id => P.ga(p, id)).filter(Boolean).map(ADDR.ga);
      if (l.length) links[o.key] = l;
      flags[o.key] = flagsOf(d, o.key, objs);
    }
    const snap = { params: fullParams(d), links, flags };
    if (CAT[d.cat].coupler) snap.filter = P.filterTable(p, d.line);
    return snap;
  },
  filterTable(p, line) {
    const s = new Set();
    for (const d of p.devices) if (d.line === line && !CAT[d.cat].coupler) for (const k in d.links) for (const id of d.links[k]) { const g = P.ga(p, id); if (g) s.add(ADDR.ga(g)); }
    return [...s].sort();
  },
  status(p, d) {
    const c = CAT[d.cat];
    if (!c.bus) return null;
    const snap = P.snapshot(p, d), la = d.loadedApp;
    const adr = !!d.ia && d.loadedIA === d.ia;
    const prg = !!la;
    const par = prg && U.eq(la.params, snap.params);
    const grp = prg && U.eq(la.links, snap.links) && U.eq(la.filter || null, snap.filter || null);
    const cfg = prg && U.eq(la.flags, snap.flags);
    return { adr, prg, par, grp, cfg, all: adr && prg && par && grp && cfg };
  },
};

/* --------------------------------- Wiring -------------------------------- */
const WIRE_COLORS = {
  red: { label: 'Red – bus +', css: '#d62828' }, black: { label: 'Black – bus −', css: '#222' },
  brown: { label: 'Brown – phase L', css: '#8b5a2b' }, blue: { label: 'Blue – neutral N', css: '#1e6fd9' },
  grey: { label: 'Grey – switched phase', css: '#8a8f98' },
  yellow: { label: 'Yellow – aux +', css: '#e8c100' }, white: { label: 'White – aux −', css: '#f4f4f4' },
  gy: { label: 'Green-yellow – PE', css: 'repeating-linear-gradient(90deg,#2e9d3a 0 6px,#e8d100 6px 12px)', stroke: '#3aa043' },
};
function analyzeWiring(p) {
  const parent = {};
  const f = x => { if (!(x in parent)) parent[x] = x; while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
  const un = (a, b) => { parent[f(a)] = f(b); };
  for (const w of p.wires) un(w.a, w.b);
  const net = t => f(t);
  const same = (a, b) => net(a) === net(b);
  const res = { dev: {}, errors: [], warnings: [], loadMap: {}, net };
  const SL = 'supply:L', SN = 'supply:N', SPE = 'supply:PE';
  if (same(SL, SN)) res.errors.push('Short circuit between L and N – the circuit breaker trips!');
  if (same(SL, SPE)) res.errors.push('Earth fault: L is connected to PE – the RCD / circuit breaker trips!');
  if (same(SN, SPE)) res.warnings.push('N and PE are connected after the RCD – the residual current device will trip.');
  const psus = p.devices.filter(d => CAT[d.cat].psu);
  const powered = psus.filter(d => same(`${d.id}:L`, SL) && same(`${d.id}:N`, SN));
  for (const d of psus) {
    const ok = powered.includes(d);
    res.dev[d.id] = { mains: ok, bus: ok ? 'ok' : 'none' };
    if (ok && same(`${d.id}:B+`, `${d.id}:B-`)) { res.errors.push(`Bus short circuit on "${d.name}" (B+ connected to B−).`); res.dev[d.id].bus = 'short'; }
  }
  const plusNets = new Set(powered.map(d => net(`${d.id}:B+`))), minusNets = new Set(powered.map(d => net(`${d.id}:B-`)));
  const auxP = new Set(powered.filter(d => CAT[d.cat].auxOut).map(d => net(`${d.id}:A+`))), auxM = new Set(powered.filter(d => CAT[d.cat].auxOut).map(d => net(`${d.id}:A-`)));
  const mainsNets = new Set([net(SL), net(SN), net(SPE)]);
  for (const d of p.devices) {
    const c = CAT[d.cat];
    if (!c.bus) continue;
    const bp = net(`${d.id}:B+`), bm = net(`${d.id}:B-`);
    let bus = 'none';
    if (mainsNets.has(bp) || mainsNets.has(bm)) { bus = 'destroyed'; res.errors.push(`DANGER: 230 V on the bus terminals of "${d.name}"! SELV is violated – the device is destroyed.`); }
    else if (auxP.has(bp) || auxM.has(bm) || auxP.has(bm) || auxM.has(bp)) { bus = 'aux'; res.warnings.push(`"${d.name}": the unchoked AUX voltage is on the bus terminals – no communication possible.`); }
    else if (bp === bm && (plusNets.has(bp))) { bus = 'short'; }
    else if (plusNets.has(bp) && minusNets.has(bm)) bus = 'ok';
    else if (plusNets.has(bm) && minusNets.has(bp)) { bus = 'reverse'; res.warnings.push(`"${d.name}": reverse polarity on the bus – device does not work.`); }
    else if (plusNets.has(bp) || minusNets.has(bm)) bus = 'partial';
    const r = { bus };
    if (bus === 'ok') { const ps = powered.find(s => net(`${s.id}:B+`) === bp); r.psu = ps && ps.id; }
    if (c.kind === 'actuator' || c.mains) r.mains = same(`${d.id}:L`, SL) && same(`${d.id}:N`, SN);
    if (c.aux) {
      const ap = net(`${d.id}:A+`), am = net(`${d.id}:A-`);
      r.aux = auxP.has(ap) && auxM.has(am) ? 'ok' : auxP.has(am) && auxM.has(ap) ? 'reverse' : (plusNets.has(ap) || minusNets.has(am)) ? 'bus' : 'none';
      if (r.aux === 'reverse') res.warnings.push(`"${d.name}": auxiliary voltage connected with reverse polarity.`);
      if (r.aux === 'bus') res.warnings.push(`"${d.name}": the aux input is connected to the bus line instead of the aux output of the power supply.`);
      if (mainsNets.has(ap) || mainsNets.has(am)) { r.aux = 'destroyed'; res.errors.push(`DANGER: 230 V on the aux terminals of "${d.name}"!`); }
    }
    res.dev[d.id] = r;
  }
  for (const n of plusNets) { const ls = [...new Set(powered.filter(s => net(`${s.id}:B+`) === n).map(s => s.line))]; if (ls.length > 1) res.warnings.push(`Lines ${ls.join(' and ')} are connected directly – lines may only be connected through a coupler.`); }
  const busShort = [...plusNets].some(n => minusNets.has(n));
  if (busShort) res.errors.push('Bus short circuit: bus + and bus − are connected together.');
  if ([...auxP].some(n => plusNets.has(n) || minusNets.has(n))) res.errors.push('The aux output of a power supply is connected to the bus line – the choke is bypassed, the bus does not work.');
  // outputs and loads
  const outputs = [];
  const daliNets = [];
  for (const d of p.devices) {
    const c = CAT[d.cat];
    if (c.dali) { daliNets.push({ dev: d, a: net(`${d.id}:DA+`), b: net(`${d.id}:DA-`) }); if (mainsNets.has(net(`${d.id}:DA+`)) || mainsNets.has(net(`${d.id}:DA-`))) res.errors.push(`230 V on the DALI line of "${d.name}"!`); }
    if (c.kind !== 'actuator') continue;
    for (const t of c.terms) if (/^[OUD]\d+$/.test(t)) {
      outputs.push({ dev: d, term: t, ch: +t.slice(1), kind: t[0] });
      if (same(`${d.id}:${t}`, SN)) res.errors.push(`"${d.name}" output ${t} is connected directly to N – short circuit when the relay closes!`);
      if (same(`${d.id}:${t}`, SPE)) res.errors.push(`"${d.name}" output ${t} is connected to PE – earth fault when the relay closes!`);
      if (same(`${d.id}:${t}`, SL)) res.warnings.push(`"${d.name}" output ${t} is connected to the phase L – the load is bypassed.`);
    }
  }
  for (const d of p.devices) {
    const c = CAT[d.cat];
    if (c.kind !== 'load') continue;
    const nOk = same(`${d.id}:N`, SN);
    const info = { nOk, feeds: [], peOk: c.terms.includes('PE') ? same(`${d.id}:PE`, SPE) : true };
    if (c.terms.includes('PE') && same(`${d.id}:PE`, SL)) res.errors.push(`"${d.name}": PE is connected to L – the housing is live! The RCD trips.`);
    if (c.load === 'dali') {
      info.lOk = same(`${d.id}:L`, SL);
      const a = net(`${d.id}:DA+`), b = net(`${d.id}:DA-`);
      const gw = daliNets.find(g => (g.a === a && g.b === b) || (g.a === b && g.b === a));
      if (gw && a !== b) info.dali = gw.dev.id;
      if (mainsNets.has(a) || mainsNets.has(b)) res.errors.push(`"${d.name}": 230 V on the DALI terminals!`);
      res.loadMap[d.id] = info; continue;
    }
    const pins = c.load === 'blind' ? ['U', 'D'] : ['L'];
    for (const pin of pins) {
      const t = `${d.id}:${pin}`;
      if (same(t, SL)) { info.direct = true; res.warnings.push(`"${d.name}" is connected directly to L – it is always on and cannot be controlled.`); }
      const o = outputs.find(o => same(`${o.dev.id}:${o.term}`, t));
      if (o) info.feeds.push({ pin, act: o.dev.id, ch: o.ch, kind: o.kind });
      if (plusNets.has(net(t)) || minusNets.has(net(t))) res.errors.push(`"${d.name}" is connected to the bus line – loads must never be connected to the bus.`);
    }
    res.loadMap[d.id] = info;
  }
  // colour and cable-type rules
  const outNets = new Set(outputs.map(o => net(`${o.dev.id}:${o.term}`)));
  for (const w of p.wires) {
    const n = net(w.a);
    let want = null;
    if (plusNets.has(n)) want = 'red'; else if (minusNets.has(n)) want = 'black';
    else if (auxP.has(n)) want = 'yellow'; else if (auxM.has(n)) want = 'white';
    else if (n === net(SPE)) want = 'gy';
    else if (n === net(SN)) want = 'blue'; else if (n === net(SL)) want = 'brown';
    else if (outNets.has(n)) want = 'grey|brown|black';
    else if (/:B[+-]$/.test(w.a) || /:B[+-]$/.test(w.b)) want = /:B\+$/.test(w.a) || /:B\+$/.test(w.b) ? 'red' : 'black';
    w.bad = false;
    if (want && !want.split('|').includes(w.color)) { w.bad = true; res.warnings.push(`Wire colour: a ${w.color === 'gy' ? 'green-yellow' : w.color} ${w.cable ? 'core' : 'wire'} is used where ${want.replace('gy', 'green-yellow').split('|').join(' or ')} is required.`); }
    if (w.color === 'gy' && want && want !== 'gy') res.errors.push('The green-yellow core may ONLY be used as protective earth (PE).');
    if (w.cable === 'bus' && (mainsNets.has(n) || outNets.has(n))) { w.bad = true; res.errors.push('A KNX bus cable is used for 230 V – not allowed! Use NYM / mains cable for power.'); }
    if (w.cable === 'nym' && (plusNets.has(n) || minusNets.has(n) || auxP.has(n) || auxM.has(n))) { w.bad = true; res.warnings.push('The bus / aux voltage runs through a mains (NYM) cable – use the certified green KNX bus cable.'); }
  }
  res.errors = [...new Set(res.errors)]; res.warnings = [...new Set(res.warnings)];
  return res;
}
/* Correct reference wiring (used by levels that pre-wire, and "show solution") */
function autoWire(p, opts = {}) {
  p.wires = [];
  const add = (a, b, color) => p.wires.push({ id: U.uid('w'), a, b, color });
  const psus = p.devices.filter(d => CAT[d.cat].psu);
  for (const s of psus) { add('supply:L', `${s.id}:L`, 'brown'); add('supply:N', `${s.id}:N`, 'blue'); }
  const groups = {};
  for (const d of p.devices) if (CAT[d.cat].bus) { const k = d.line || '?'; (groups[k] = groups[k] || []).push(d); }
  for (const k in groups) {
    const psu = psus.find(s => s.line === k) || psus[0];
    if (!psu) continue;
    let prev = psu, prevAux = CAT[psu.cat].auxOut ? psu : psus.find(s => CAT[s.cat].auxOut);
    for (const d of groups[k]) {
      add(`${prev.id}:B+`, `${d.id}:B+`, 'red'); add(`${prev.id}:B-`, `${d.id}:B-`, 'black'); prev = d;
      if (CAT[d.cat].aux && prevAux) { add(`${prevAux.id}:A+`, `${d.id}:A+`, 'yellow'); add(`${prevAux.id}:A-`, `${d.id}:A-`, 'white'); prevAux = d; }
    }
  }
  for (const d of p.devices) {
    const c = CAT[d.cat];
    if (c.kind === 'actuator' || c.mains) { add('supply:L', `${d.id}:L`, 'brown'); add('supply:N', `${d.id}:N`, 'blue'); }
  }
  const daliPrev = {};
  for (const d of p.devices) {
    const c = CAT[d.cat];
    if (c.kind !== 'load' || !d.feed) continue;
    const a = P.dev(p, d.feed.act); if (!a) continue;
    if (c.load === 'dali') { const pr = daliPrev[a.id] || a; add(`${pr.id}:DA+`, `${d.id}:DA+`, 'grey'); add(`${pr.id}:DA-`, `${d.id}:DA-`, 'black'); daliPrev[a.id] = d; add('supply:L', `${d.id}:L`, 'brown'); }
    else if (c.load === 'blind') { add(`${a.id}:U${d.feed.ch}`, `${d.id}:U`, 'black'); add(`${a.id}:D${d.feed.ch}`, `${d.id}:D`, 'brown'); }
    else add(`${a.id}:O${d.feed.ch}`, `${d.id}:L`, 'grey');
    add('supply:N', `${d.id}:N`, 'blue');
    if (c.terms.includes('PE')) add('supply:PE', `${d.id}:PE`, 'gy');
  }
}
/* Mark every bus device as completely downloaded */
function programAll(p) {
  for (const d of p.devices) if (CAT[d.cat].bus && d.ia) { d.loadedIA = d.ia; d.loadedApp = P.snapshot(p, d); d.prog = false; }
}

/* ------------------------------ Bus simulator ----------------------------- */
class BusSim {
  /* mode 'real'  : uses what is DOWNLOADED in the devices + the physical wiring (like a real building)
     mode 'config': uses the project configuration directly (used to check design tasks) */
  constructor(p, mode, rt) {
    this.p = p; this.mode = mode; this.rt = rt || p.rt; this.queue = []; this.log = []; this.events = [];
    this.wiring = analyzeWiring(p);
    this._cfg = {};
  }
  state(d) {
    if (!this.rt[d.id]) this.rt[d.id] = { co: {}, out: {}, bri: {}, pos: {}, tgt: {}, last: {} };
    return this.rt[d.id];
  }
  cfg(d) {
    if (d.id in this._cfg) return this._cfg[d.id];
    let c = null;
    if (this.mode === 'config') c = Object.assign({ ia: d.ia }, P.snapshot(this.p, d));
    else if (d.loadedApp) c = Object.assign({ ia: d.loadedIA }, d.loadedApp);
    return (this._cfg[d.id] = c);
  }
  alive(d) {
    if (this.mode === 'config') return true;
    const w = this.wiring.dev[d.id];
    return !!w && w.bus === 'ok' && (!CAT[d.cat].aux || w.aux === 'ok') && !this.wiring.errors.length;
  }
  lineOfCfg(d) { const c = this.cfg(d); const ia = c && ADDR.parseIA(c.ia); return ia ? ia.line : d.line; }
  coupler(line) {
    return this.p.devices.find(d => CAT[d.cat].coupler && d.line === line && this.cfg(d) && this.cfg(d).ia === `${line}.0` && this.alive(d));
  }
  passes(coupler, ga) {
    const c = this.cfg(coupler), m = c.params.grp;
    if (m === 'route') return true; if (m === 'block') return false;
    return (c.filter || []).includes(ga);
  }
  reachable(src, dst, ga) {
    if (this.mode === 'config') return true;
    const a = this.lineOfCfg(src), b = this.lineOfCfg(dst);
    if (a === b) return true;
    const ca = this.coupler(a), cb = this.coupler(b);
    return !!(ca && cb && this.passes(ca, ga) && this.passes(cb, ga));
  }
  /* A device sends the value of one of its objects on its sending group address */
  sendCO(d, key, value) {
    const c = this.cfg(d);
    if (!c || !this.alive(d)) return false;
    const st = this.state(d); st.co[key] = value;
    const ga = c.links[key] && c.links[key][0];
    const fl = c.flags[key];
    if (!ga || !fl || !fl.c || !fl.t) return false;
    const obj = allObjects(d).find(o => o.key === key);
    this.queue.push({ src: d, srcIA: c.ia, ga, value, dpt: obj ? obj.dpt : null, type: 'GroupValueWrite' });
    return true;
  }
  readGA(d, ga) { this.queue.push({ src: d, srcIA: d ? (this.cfg(d) || {}).ia : '1.1.255', ga, value: null, type: 'GroupValueRead' }); }
  writeGA(ga, value, srcIA = '1.1.255') {
    const g = P.gaByAddr(this.p, ga);
    this.queue.push({ src: null, srcIA, ga, value, dpt: g && g.dpt, type: 'GroupValueWrite' });
  }
  run() {
    let guard = 0;
    while (this.queue.length && guard++ < 200) {
      const t = this.queue.shift();
      const g = P.gaByAddr(this.p, t.ga);
      if (!t.dpt && g) t.dpt = g.dpt;
      this.log.push(t);
      for (const d of this.p.devices) {
        if (d === t.src) continue;
        const c = this.cfg(d);
        if (!c || !this.alive(d)) continue;
        if (t.src && !this.reachable(t.src, d, t.ga)) continue;
        for (const key in c.links) {
          if (!c.links[key].includes(t.ga)) continue;
          const fl = c.flags[key];
          if (!fl || !fl.c) continue;
          if (t.type === 'GroupValueRead') {
            if (fl.r && c.links[key][0] === t.ga) {
              const st = this.state(d), obj = allObjects(d).find(o => o.key === key);
              this.queue.push({ src: d, srcIA: c.ia, ga: t.ga, value: st.co[key] ?? 0, dpt: obj && obj.dpt, type: 'GroupValueResponse' });
            }
            continue;
          }
          if (t.type === 'GroupValueResponse' && !fl.u) continue;
          if (t.type === 'GroupValueWrite' && !fl.w) continue;
          this.receive(d, key, t.value);
        }
      }
    }
    return this.log;
  }
  /* ---------------- device applications ---------------- */
  receive(d, key, v) {
    const st = this.state(d), app = CAT[d.cat].app, c = this.cfg(d), par = k => c.params[k];
    const [chs, fn] = key.split('.'); const ch = chs;
    const status = (k, val) => { st.co[k] = val; this.sendCO(d, k, val); };
    st.co[key] = v;
    if (app === 'switch' && fn === 'sw') {
      const stair = par(`${ch}.stair`);
      st.out[ch] = v ? 1 : 0;
      if (stair && stair !== 'off' && v) st.stair = st.stair || {}, (st.stair[ch] = Date.now() + (+stair) * 1000);
      this.events.push({ type: 'out', dev: d.id, ch, v: st.out[ch] });
      status(`${ch}.st`, st.out[ch]);
    }
    if (app === 'dimmer') {
      const min = +par(`${ch}.min`) || 1;
      let b = st.bri[ch] || 0;
      if (fn === 'sw') { if (v) { const on = par(`${ch}.onval`); b = on === 'last' ? (st.last[ch] || 100) : +on; } else { if (b) st.last[ch] = b; b = 0; } }
      if (fn === 'rel') { const s = v & 7; if (s) { const step = 100 / 2 ** (s - 1); b = (v & 8) ? Math.min(100, Math.max(min, b + step)) : Math.max(0, b - step); if (!(v & 8) && b < min) b = 0; } }
      if (fn === 'val') b = v <= 0 ? 0 : Math.max(min, Math.min(100, v));
      if (fn === 'sw' || fn === 'rel' || fn === 'val') {
        st.bri[ch] = Math.round(b); this.events.push({ type: 'out', dev: d.id, ch, v: st.bri[ch] });
        status(`${ch}.sst`, st.bri[ch] > 0 ? 1 : 0); status(`${ch}.sval`, st.bri[ch]);
      }
    }
    if (app === 'blind') {
      st.lock = st.lock || {};
      if (fn === 'wind') { st.lock[ch] = !!v; if (v) st.tgt[ch] = 0; }
      if (st.lock[ch] && fn !== 'wind') { this.events.push({ type: 'locked', dev: d.id, ch }); return; }
      if (fn === 'ud') st.tgt[ch] = v ? 100 : 0;
      if (fn === 'st') st.tgt[ch] = st.pos[ch] || 0;
      if (fn === 'pos') st.tgt[ch] = Math.max(0, Math.min(100, v));
      if (this.mode === 'config') st.pos[ch] = st.tgt[ch];
      this.events.push({ type: 'blind', dev: d.id, ch, v: st.tgt[ch] });
    }
    if (app === 'heating' && fn === 'val') { st.out[ch] = Math.max(0, Math.min(100, v)); this.events.push({ type: 'out', dev: d.id, ch, v: st.out[ch] }); }
    if (app === 'button' && fn === 'sw') { st.co[key] = v; }
    if (app === 'rtc' && key === 'sp') { st.sp = v; this.rtcUpdate(d); }
    if ((app === 'binary') && fn === 'sw') st.co[key] = v;
    if (app === 'logic' && (key === 'in1' || key === 'in2')) {
      const a = !!st.co.in1, b = !!st.co.in2, f = par('fn');
      const out = f === 'or' ? a || b : f === 'xor' ? a !== b : f === 'not' ? !a : a && b;
      if ((st.co.out ? 1 : 0) !== (out ? 1 : 0) || st.co.out == null) this.sendCO(d, 'out', out ? 1 : 0);
    }
  }
  /* binary input contact, weather / air quality measured values */
  contact(d, n, closed) {
    const c = this.cfg(d), st = this.state(d); st.contacts = st.contacts || {}; st.contacts[n] = closed;
    if (!c) return this.run();
    const r = c.params[`${n}.${closed ? 'close' : 'open'}`];
    if (r && r !== 'none') this.sendCO(d, `${n}.sw`, r === 'toggle' ? (st.co[`${n}.sw`] ? 0 : 1) : r === 'on' ? 1 : 0);
    return this.run();
  }
  measure(d, key, v) {
    const c = this.cfg(d), st = this.state(d); st.meas = st.meas || {}; st.meas[key] = v;
    this.sendCO(d, key, v);
    if (c && key === 'wind') { const al = v >= +c.params.thr ? 1 : 0; if (st.co.walarm !== al) this.sendCO(d, 'walarm', al); }
    if (c && key === 'co2') { const on = v >= +c.params.thr ? 1 : 0; if (st.co.vent !== on) this.sendCO(d, 'vent', on); }
    return this.run();
  }
  rtcUpdate(d) {
    const st = this.state(d), c = this.cfg(d);
    if (st.temp == null) st.temp = 19.5;
    if (st.sp == null) st.sp = +(c && c.params.base) || 21;
    const val = Math.max(0, Math.min(100, Math.round((st.sp - st.temp) * 50)));
    this.sendCO(d, 'temp', st.temp);
    this.sendCO(d, 'ctrl', val);
  }
  /* Physical user actions ------------------------------------------------- */
  pressButton(d, X, action) {
    const c = this.cfg(d), st = this.state(d);
    if (!c) return;
    const f = c.params[`${X}.func`];
    if (f === 'switch' || (f === 'dim' && action === 'short')) {
      const r = c.params[`${X}.react`];
      let v = r === 'on' ? 1 : r === 'off' ? 0 : (st.co[`${X}.sw`] ? 0 : 1);
      if (f === 'dim') v = st.co[`${X}.sw`] ? 0 : 1;
      if (action === 'on') v = 1; if (action === 'off') v = 0;
      this.sendCO(d, `${X}.sw`, v);
    } else if (f === 'dim') this.sendCO(d, `${X}.dim`, action === 'up' ? 0x0B : 0x03);
    else if (f === 'blind') { if (action === 'stop') this.sendCO(d, `${X}.st`, 1); else this.sendCO(d, `${X}.ud`, action === 'down' ? 1 : 0); }
    return this.run();
  }
  /* Physical outputs ------------------------------------------------------ */
  loadState(load) {
    const c = CAT[load.cat];
    let feeds;
    if (c.load === 'dali') {
      const gw = load.feed && P.dev(this.p, load.feed.act); if (!gw) return { v: 0 };
      if (this.mode === 'real') { const m = this.wiring.loadMap[load.id], w = this.wiring.dev[gw.id]; if (!m || !m.lOk || !m.nOk || m.dali !== gw.id || !w || !w.mains || this.wiring.errors.length) return { v: 0, nomains: !!(m && m.dali && (!w || !w.mains)) }; }
      const cfg = this.cfg(gw), on = this.alive(gw) && cfg; return { v: on ? (this.state(gw).bri[String(load.feed.ch)] || 0) : 0, dim: true };
    }
    if (this.mode === 'config') feeds = load.feed ? (c.load === 'blind' ? [{ pin: 'U', act: load.feed.act, ch: load.feed.ch, kind: 'U' }] : [{ pin: 'L', act: load.feed.act, ch: load.feed.ch }]) : [];
    else { const m = this.wiring.loadMap[load.id]; if (!m) return { v: 0 }; if (m.direct && c.load !== 'blind') return { v: m.nOk ? 100 : 0, direct: true }; if (!m.nOk && c.load !== 'blind') return { v: 0 }; feeds = m.feeds; }
    if (!feeds.length) return { v: 0 };
    const f = feeds[0], act = P.dev(this.p, f.act); if (!act) return { v: 0 };
    if (this.mode === 'real') { const w = this.wiring.dev[act.id]; if (!w || !w.mains || this.wiring.errors.length) return { v: 0, nomains: true }; }
    const st = this.state(act), cfg = this.cfg(act), app = CAT[act.cat].app, ch = String(f.ch);
    const alive = this.alive(act) && cfg;
    if (app === 'switch') {
      let on = alive ? (st.out[ch] ? 1 : 0) : 0;
      if (cfg && cfg.params[`${ch}.mode`] === 'nc') on = alive ? 1 - on : 1;
      return { v: on ? 100 : 0 };
    }
    if (app === 'dimmer') return { v: alive ? (st.bri[ch] || 0) : 0, dim: true };
    if (app === 'blind') {
      if (this.mode === 'real' && c.load === 'blind') { const m = this.wiring.loadMap[load.id]; const u = m.feeds.find(x => x.pin === 'U'), dd = m.feeds.find(x => x.pin === 'D'); if (!u || !dd || u.ch !== dd.ch || u.kind !== 'U' || dd.kind !== 'D') return { v: st.pos[ch] || 0, swapped: !!(u && dd && u.kind === 'D'), blind: true }; }
      return { v: st.pos[ch] || 0, tgt: st.tgt[ch], blind: true };
    }
    if (app === 'heating') { let v = alive ? (st.out[ch] || 0) : 0; return { v }; }
    return { v: 0 };
  }
}
