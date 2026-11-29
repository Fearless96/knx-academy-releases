/* =====================================================================
   KNX Academy – Handbook lessons and procedural theory questions
   ===================================================================== */
'use strict';

const LESSONS = [
  { id: 'intro', title: '1. What is KNX?', body: `
<p><b>KNX</b> is the worldwide standard for home and building control (EN 50090, ISO/IEC 14543-3). Instead of wiring every switch directly to its lamp, all devices are connected to one shared <b>bus cable</b> and exchange small messages called <b>telegrams</b>.</p>
<ul>
<li><b>Sensors</b> detect something and send telegrams: push buttons, presence detectors, thermostats, weather stations.</li>
<li><b>Actuators</b> receive telegrams and do something: switch actuators, dimmers, blind actuators, heating actuators.</li>
<li><b>System devices</b> keep the bus running: power supply, line couplers, IP routers, interfaces.</li>
</ul>
<p>There is no central controller – every KNX device has its own microprocessor. This is called a <b>decentralised</b> system: if one device fails, the rest keeps working.</p>
<p>Everything is configured with one manufacturer-independent tool. In this trainer you use a workspace that looks and works like that engineering tool: <b>Buildings</b>, <b>Topology</b> and <b>Group Addresses</b> views, a <b>Catalog</b>, <b>Properties</b>, <b>Parameters</b>, <b>Group Objects</b> and the <b>Group Monitor</b>.</p>` },
  { id: 'cable', title: '2. Bus cable and power supply', body: `
<p>KNX TP (twisted pair) uses a green-sheathed cable such as <b>YCYM 2×2×0.8</b> or <b>J-Y(St)Y 2×2×0.8</b> (test voltage 4 kV).</p>
<table class="lt"><tr><th>Core</th><th>Use</th></tr><tr><td><span class="sw red"></span> Red</td><td>Bus <b>+</b></td></tr><tr><td><span class="sw black"></span> Black</td><td>Bus <b>−</b></td></tr><tr><td><span class="sw yellow"></span> Yellow / <span class="sw white"></span> White</td><td>Spare pair (not used for the bus)</td></tr></table>
<p>The <b>power supply (PSU)</b> creates about <b>29 V DC</b> (bus voltage range 21–30 V) as <b>SELV</b> (safety extra-low voltage). The PSU contains a <b>choke</b> so that the data signal is not short-circuited by the supply. The PSU is fed with 230 V (L and N) and is <i>not</i> a bus participant – it has no individual address.</p>
<p>Limits for one line segment:</p>
<ul><li>max. <b>1000 m</b> total cable length</li><li>max. <b>350 m</b> between power supply and a device</li><li>max. <b>700 m</b> between two devices</li><li>max. <b>64 devices</b> per segment (640 mA PSU)</li><li>two PSUs in one segment at least <b>200 m</b> apart</li></ul>
<p class="warn">Never connect 230 V to the bus. Keep mains and bus cores separated in boxes and cabinets (at least 4 mm air gap / insulation).</p>` },
  { id: 'wiring', title: '3. Connecting the cables', body: `
<p>Each KNX device has a red/black <b>bus connection terminal</b>. You can loop the bus from device to device (daisy chain) or branch it – KNX allows <b>free topology</b> (line, star, tree) but <b>no rings</b> are needed and the bus must never be closed in a loop on purpose.</p>
<ol><li>Connect the PSU to the mains: <b>L (brown)</b> and <b>N (blue)</b>.</li>
<li>Run the bus: <b>red</b> core from PSU <b>B+</b> to every device <b>B+</b>, <b>black</b> core from PSU <b>B−</b> to every device <b>B−</b>.</li>
<li>Actuators also need mains: <b>L</b> and <b>N</b>.</li>
<li>Loads (lamps, motors) connect to the actuator <b>outputs</b> (switched phase, often grey/black), and their N to the neutral bar.</li></ol>
<p>In the <b>Cabinet</b> tab: choose a wire colour, click a terminal, then click the second terminal. A connected terminal is filled with the wire colour and gets a green ✓ (or the number of wires). To remove a wire, click it and choose <b>✕ Remove</b> (or press Delete, or double-click it) – or click a terminal to see its wires, each with a ✕. <b>Undo</b> brings a removed wire back. The status badge on every device tells you if it has bus voltage.</p>
<p><b>Reverse polarity</b> does not destroy a KNX device, but it will not work. <b>230 V on the bus</b> destroys devices and is dangerous!</p>` },
  { id: 'topology', title: '4. Topology and individual addresses', body: `
<p>Every bus device gets a unique <b>individual address (IA)</b> written as <b>Area.Line.Device</b>, for example <b>1.1.5</b>.</p>
<table class="lt"><tr><th>Part</th><th>Range</th><th>Meaning</th></tr><tr><td>Area</td><td>0–15</td><td>Area 0 = backbone line</td></tr><tr><td>Line</td><td>0–15</td><td>Line 0 = main line of the area</td></tr><tr><td>Device</td><td>0–255</td><td>0 is reserved for the coupler</td></tr></table>
<ul><li>A <b>line coupler</b> of line 1.2 gets <b>1.2.0</b>.</li><li>An <b>area coupler</b> of area 2 gets <b>2.0.0</b>.</li><li>Normal devices start at device number <b>1</b>.</li><li>Every IA must be unique in the installation.</li></ul>
<p>The IA is only used for <b>programming and diagnostics</b>. The actual functions (switching, dimming…) use <b>group addresses</b>.</p>
<p>In the <b>Topology</b> view you create areas and lines and give devices their address in <b>Properties</b>.</p>` },
  { id: 'ga', title: '5. Group addresses', body: `
<p>A <b>group address (GA)</b> connects functions. A sensor sends a telegram to a GA, and every actuator object linked to that GA reacts. Think of it as a "radio channel".</p>
<p>The common <b>3-level</b> structure is <b>Main / Middle / Sub</b>:</p>
<table class="lt"><tr><th>Level</th><th>Range</th><th>Typical use</th></tr><tr><td>Main group</td><td>0–31</td><td>Function (1 = Lighting, 2 = Blinds, 3 = Heating) or floor</td></tr><tr><td>Middle group</td><td>0–7</td><td>Floor / room / sub-function</td></tr><tr><td>Group address</td><td>0–255</td><td>Single function, e.g. "Kitchen light on/off"</td></tr></table>
<p>Other notations: <b>2-level</b> Main/Sub (sub 0–2047, sub = middle×256 + sub) and <b>free</b> (0–65535 = main×2048 + middle×256 + sub). 0/0/0 is reserved (broadcast).</p>
<p>A GA should have a <b>datapoint type (DPT)</b>. Only objects with a matching size can be linked.</p>` },
  { id: 'dpt', title: '6. Datapoint types (DPT)', body: `
<table class="lt"><tr><th>DPT</th><th>Size</th><th>Use</th><th>Values</th></tr>
<tr><td>1.001</td><td>1 bit</td><td>Switch</td><td>0 = Off, 1 = On</td></tr>
<tr><td>1.008</td><td>1 bit</td><td>Up/Down (blinds)</td><td>0 = Up, 1 = Down</td></tr>
<tr><td>1.007</td><td>1 bit</td><td>Step (stop / lamella)</td><td>0 = Decrease, 1 = Increase</td></tr>
<tr><td>3.007</td><td>4 bit</td><td>Relative dimming</td><td>bit 3 = direction, bits 0–2 = step ($0B = +25 %)</td></tr>
<tr><td>5.001</td><td>1 byte</td><td>Percentage</td><td>0..100 % = $00..$FF</td></tr>
<tr><td>9.001</td><td>2 byte</td><td>Temperature</td><td>KNX float, °C</td></tr>
<tr><td>9.004</td><td>2 byte</td><td>Brightness</td><td>KNX float, lux</td></tr></table>
<p>The engineering tool refuses to link objects of a different <b>size</b> (e.g. a 1-bit object to a 1-byte GA).</p>` },
  { id: 'objects', title: '7. Group objects and flags', body: `
<p>Each device application has <b>group objects</b> (communication objects) with a fixed number, name, function, length and DPT. Which objects exist depends on the <b>parameters</b> (e.g. a push button channel set to "Blind" shows Up/Down and Stop objects).</p>
<p>Every object has <b>flags</b>:</p>
<table class="lt"><tr><th>Flag</th><th>Meaning</th></tr><tr><td><b>C</b> Communication</td><td>Object is connected to the bus at all</td></tr><tr><td><b>R</b> Read</td><td>Object answers read requests</td></tr><tr><td><b>W</b> Write</td><td>Object value can be changed by telegrams (actuator input!)</td></tr><tr><td><b>T</b> Transmit</td><td>Object sends a telegram when its value changes (sensor / status)</td></tr><tr><td><b>U</b> Update</td><td>Read responses update the object value</td></tr></table>
<p>An object can have <b>several</b> group addresses, but only the <b>first one (S = sending)</b> is used to send. It listens to all of them. A group address can be linked to <b>many</b> objects.</p>
<p><b>Status feedback:</b> link the actuator's <i>Status</i> object (sends, T) to a status GA, and link the push button switching object to that same GA as a listening address. Then a TOGGLE push button always knows the real state.</p>` },
  { id: 'program', title: '8. Programming (commissioning)', body: `
<p>A brand-new device has address 15.15.255 and no application. Commissioning steps:</p>
<ol><li>Select a <b>bus connection</b> (USB or IP interface).</li>
<li><b>Download → Individual address</b>. The tool waits until you press the <b>programming button</b> on the physical device – the red <b>programming LED</b> lights up. Only <b>one</b> device may be in programming mode.</li>
<li>After the IA is written the LED goes off.</li>
<li><b>Download → Application program</b> (full download): application, parameters, group address table, association table and flags.</li>
<li>After later changes a <b>partial download</b> is enough. The columns <b>Adr Prg Par Grp Cfg</b> show what is still pending.</li></ol>
<p>Line couplers get a <b>filter table</b> – after adding links in a line you must also re-program its coupler, otherwise telegrams are blocked!</p>
<p>Use the <b>Group Monitor</b> to watch telegrams on the bus and test.</p>` },
  { id: 'telegram', title: '9. Telegrams and the Group Monitor', body: `
<p>A KNX TP telegram contains: control field (priority), <b>source address</b> (IA of the sender), <b>destination address</b> (a GA), routing counter (hop count, normally <b>6</b>), length, <b>APCI</b> (service) and data, plus a checksum. Transmission speed is <b>9600 bit/s</b>; collisions are avoided with <b>CSMA/CA</b>.</p>
<ul><li><b>GroupValueWrite</b> – "set this value"</li><li><b>GroupValueRead</b> – "what is the value?"</li><li><b>GroupValueResponse</b> – answer to a read (only from objects with the R flag)</li></ul>
<p>The receiver sends an <b>ACK</b>. In the group monitor each row shows time, source, destination, type, DPT and the decoded value – the best tool for troubleshooting.</p>` },
  { id: 'couplers', title: '10. Lines, couplers and filter tables', body: `
<p>One line holds up to 64 devices per segment (up to 256 with line repeaters). Bigger installations use more lines (max 15 per area) connected by <b>line couplers</b> to the <b>main line</b>, and up to 15 areas connected by <b>area couplers</b> (or IP routers) to the <b>backbone</b>.</p>
<p>Couplers isolate the lines electrically (every line needs its own PSU) and <b>filter</b> group telegrams: only group addresses in the <b>filter table</b> pass. The filter table is calculated by the tool from the links in that line and downloaded into the coupler.</p>
<p>Telegrams between line 1.1 and 1.2 pass coupler 1.1.0 (to the main line) and coupler 1.2.0 (into the line).</p>` },
  { id: 'trouble', title: '11. Troubleshooting checklist', body: `
<ol><li><b>Bus voltage</b> present? (PSU fed with 230 V, polarity, cable interrupted?)</li>
<li>Device <b>programmed</b>? Any pending Adr/Prg/Par/Grp/Cfg?</li>
<li>Correct <b>group address</b> on sensor (sending) and actuator?</li>
<li>Matching <b>DPT</b>?</li>
<li><b>Flags</b>: sensor C+T, actuator C+W.</li>
<li><b>Parameters</b> (channel function, NO/NC, …)?</li>
<li><b>Load wiring</b>: lamp on the right output, N connected, actuator has mains?</li>
<li>Across lines: <b>coupler filter tables</b> up to date?</li></ol>
<p>Watch the Group Monitor: if the telegram appears, the sensor side works and the problem is at the receiver.</p>` },
  { id: 'design', title: '12. Good project structure', body: `
<ul><li>Create the <b>building structure</b> first (building, floors, rooms, distribution board). <b>Add Floor / Add Room</b> can create many parts at once: set <i>Number to add</i>, use {n} for numbering (e.g. "Room {f}{n:00}" gives 101, 102, 201 …), add the same rooms to several floors, or create floors together with their rooms and distribution boards.</li><li>Plan the <b>topology</b> (areas, lines, PSU per line, reserve for 20 % expansion).</li><li>Use a clear <b>group address scheme</b>, e.g. Main = function, Middle = floor, Sub = consecutive.</li><li>Name everything clearly: "GF Kitchen ceiling light switching".</li><li>Use <b>separate GAs</b> for commands and for status feedback.</li><li>Document and export the project – the customer needs it.</li></ul>` },
  { id: 'modern', title: '13. Modern KNX components', body: `
<p>The catalog contains at least one product of every component category:</p>
<table class="lt"><tr><th>Category</th><th>Examples</th></tr>
<tr><td>System devices</td><td>Power supplies 640 / 1280 mA (with aux output and diagnostics), line coupler, <b>IP Router Secure</b>, <b>IP Interface Secure</b></td></tr>
<tr><td>Push buttons & panels</td><td>2/4-fold push buttons, glass push button 6-fold RGB, 7" touch panel</td></tr>
<tr><td>Presence & motion</td><td>Ceiling presence detector, outdoor motion detector</td></tr>
<tr><td>Climate & air quality</td><td>Room temperature controller, CO₂/temperature/humidity sensor</td></tr>
<tr><td>Weather</td><td>Weather station GPS (wind, rain, brightness, temperature)</td></tr>
<tr><td>Binary inputs</td><td>4-fold binary input for potential-free contacts</td></tr>
<tr><td>Actuators</td><td>Switch (4/8/12-fold with current detection), dimming (2/4-fold), <b>DALI-2 gateway</b>, blind (2/4-fold), heating (4/6-fold)</td></tr>
<tr><td>Energy & metering</td><td>Energy meter: power DPT 14.056 (4-byte float), energy DPT 13.010</td></tr>
<tr><td>Logic & controllers</td><td>Logic &amp; time module (AND, OR, XOR, NOT)</td></tr></table>
<p><b>KNX Data Secure</b> encrypts and authenticates telegrams between devices; <b>KNXnet/IP Secure</b> protects the IP side (routers and interfaces). Secure devices need their FDSK (factory device setup key) from the label during commissioning.</p>
<p><b>DALI-2</b> lighting: the gateway drives up to 64 DALI drivers over a 2-wire, polarity-independent DALI line. The lamps get <i>permanent</i> L/N; dimming is digital.</p>
<p><b>Aux voltage</b>: weather stations and touch panels need more power than the bus offers. A power supply with aux output provides unchoked 30 V DC on A+/A−, usually run on the <b>yellow (+) / white (−)</b> pair of the bus cable. Never connect the aux output to the bus line – it bypasses the choke.</p>` },
  { id: 'install', title: '14. On site: cabinets, cables and PE', body: `
<p>Typical order of work for an installer:</p>
<ol><li>Read the customer order and pick the material from the van.</li><li>Mount the <b>distribution board</b> (enough rows: 12 modules per row, plan 20 % reserve).</li><li>Mount the <b>DIN rails</b> and snap the devices on.</li><li>Mount the field devices: push buttons and thermostats at about 1.05–1.5 m, detectors and lamps on the ceiling, motors in the window head.</li><li>Pull the cables: <b>green KNX bus cable</b> (red/black bus, yellow/white spare or aux) to every bus device, <b>NYM-J 3×1.5</b> (brown L, blue N, green-yellow PE) to lamps, <b>NYM-J 5×1.5</b> for blind motors (black/brown up/down, blue N, green-yellow PE).</li><li>Connect the cores at both ends.</li><li>Measure: 29 V DC on the bus, 230 V on the loads, PE continuity.</li><li>Test the functions and hand over to the customer.</li></ol>
<p class="warn">The <b>green-yellow</b> core is only ever used as protective earth (PE). A KNX bus cable must never carry 230 V.</p>` },
];

/* ------------------------- Procedural theory questions -------------------- */
const QUIZ = (() => {
  const mk = (q, right, wrong, explain, lesson) => ({ q, right, wrong, explain, lesson });
  const ia = r => `${U.int(r, 1, 15)}.${U.int(r, 1, 15)}.${U.int(r, 1, 250)}`;
  const g3 = r => ({ main: U.int(r, 0, 31), middle: U.int(r, 0, 7), sub: U.int(r, 0, 255) });
  const T = {
    basics: [
      r => mk('What is the function of the yellow/white pair in the bus cable?', 'Spare pair (e.g. a second line) – not used for the bus', ['Bus +/−', 'Earth', '230 V neutral'], 'Red/black is the bus; yellow/white is spare.', 'cable'),
      r => mk('A lamp is connected directly to L instead of to the actuator output. Result?', 'The lamp is always on and cannot be switched', ['The lamp dims to half brightness', 'The bus voltage breaks down', 'It still works normally via the actuator'], 'The actuator relay is bypassed.', 'wiring'),
      r => mk('Which core colour is used for bus <b>+</b> in a KNX TP cable?', 'Red', ['Black', 'Yellow', 'Brown'], 'Red = bus +, black = bus −. Yellow/white is the spare pair.', 'cable'),
      r => mk('Which core colour is used for bus <b>−</b>?', 'Black', ['Red', 'Blue', 'White'], 'Red = bus +, black = bus −.', 'cable'),
      r => mk('What is the nominal KNX TP bus voltage?', '29 V DC (SELV)', ['230 V AC', '12 V DC', '48 V DC'], 'The PSU delivers ~29 V DC; devices work between 21 and 30 V.', 'cable'),
      r => mk('What is the maximum total cable length of one line segment?', '1000 m', ['350 m', '700 m', '2000 m'], 'Limits: 1000 m total, 350 m PSU→device, 700 m device→device.', 'cable'),
      r => mk('What is the maximum distance between the power supply and a bus device?', '350 m', ['700 m', '1000 m', '100 m'], 'PSU → device max 350 m.', 'cable'),
      r => mk('What is the maximum distance between two bus devices?', '700 m', ['350 m', '1000 m', '200 m'], 'Device → device max 700 m.', 'cable'),
      r => mk('How many devices can be connected to one line segment (640 mA PSU)?', '64', ['16', '256', '1024'], 'Up to 64 per segment; with line repeaters up to 256 per line.', 'cable'),
      r => mk('Which cable is a typical KNX TP bus cable?', 'YCYM 2×2×0.8', ['NYM-J 3×1.5', 'CAT5e UTP', 'H07V-K 1.5'], 'YCYM 2×2×0.8 or J-Y(St)Y 2×2×0.8, green sheath.', 'cable'),
      r => { const d = U.pick(r, [['Push button', 'Sensor'], ['Presence detector', 'Sensor'], ['Room temperature controller', 'Sensor'], ['Switch actuator', 'Actuator'], ['Blind actuator', 'Actuator'], ['Dimming actuator', 'Actuator'], ['Line coupler', 'System device'], ['Power supply', 'System device']]);
        return mk(`What kind of KNX device is a <b>${d[0]}</b>?`, d[1], ['Sensor', 'Actuator', 'System device', 'Load'].filter(x => x !== d[1]), 'Sensors send, actuators receive and act, system devices run the bus.', 'intro'); },
      r => mk('Why does a KNX power supply contain a choke?', 'So the supply does not short the data signal', ['To filter harmonics coming from the mains', 'To limit the current of the lamps in the room', 'To turn the 230 V AC into 29 V DC'], 'The choke decouples the DC supply from the AC data signal.', 'cable'),
      r => mk('What happens when you reverse the bus polarity on a device?', 'The device does not work, but no damage', ['Nothing – polarity does not matter', 'The whole line short-circuits', 'The device is destroyed at once'], 'KNX devices are protected against reverse polarity, but they will not function.', 'wiring'),
      r => mk('Which device needs a 230 V connection in addition to the bus?', U.pick(r, ['Switch actuator', 'Dimming actuator', 'Blind actuator']), ['Push button', 'Presence detector', 'Room temperature controller'], 'Actuators switch 230 V loads; wall sensors are powered by the bus only.', 'wiring'),
      r => mk('What is the transmission rate of KNX TP?', '9600 bit/s', ['115200 bit/s', '10 Mbit/s', '1200 bit/s'], 'KNX TP1 transmits at 9600 bit/s.', 'telegram'),
      r => mk('KNX is standardised as…', 'ISO/IEC 14543-3 / EN 50090', ['IEEE 802.3', 'IEC 61131-3', 'DIN VDE 0100-410 only'], 'KNX is an international standard ISO/IEC 14543-3 and EN 50090.', 'intro'),
      r => mk('What does SELV mean for the bus line?', 'Safety extra-low voltage – safely separated from mains', ['Single Ended Low Voltage', 'Switched electrical line voltage', 'It is a cable type'], 'The bus is SELV: keep it separated from 230 V.', 'cable'),
      r => mk('Two power supplies in one line segment must be at least … apart.', '200 m', ['10 m', '50 m', '700 m'], 'Two PSUs in one segment: min. 200 m cable between them.', 'cable'),
    ],
    addressing: [
      r => { const a = U.int(r, 1, 15), l = U.int(r, 1, 15), n = U.int(r, 2, 60); return mk(`Line ${a}.${l} already has devices ${a}.${l}.1 to ${a}.${l}.${n}. Which address can a new push button get?`, `${a}.${l}.${n + U.int(r, 1, 20)}`, [`${a}.${l}.${U.int(r, 1, n)}`, `${a}.${l}.0`, `${a}.${l}.${U.int(r, 256, 300)}`], 'Use a free device number 1–255; 0 is for the coupler.', 'topology'); },
      r => { const a = U.int(r, 1, 15), b = U.pick(r, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].filter(x => x !== a)), l = U.int(r, 1, 15), dd = U.int(r, 1, 200); return mk(`Are <b>${a}.${l}.${dd}</b> and <b>${b}.${l}.${dd}</b> in the same line?`, `No – they are in different areas (${a} and ${b})`, ['Yes, the line number is the same', 'Yes, the device number is the same', 'Only if they have the same group address'], 'A line is identified by area AND line number.', 'topology'); },
      r => { const a = U.int(r, 1, 15), l = U.int(r, 1, 15); return mk(`Which address belongs on the <b>main line</b> of area ${a}?`, `${a}.0.${U.int(r, 1, 50)}`, [`${a}.${l}.${U.int(r, 1, 50)}`, `0.${a}.${U.int(r, 1, 50)}`, `${a}.${l}.0`], 'Line 0 of an area is its main line.', 'couplers'); },
      r => mk('An IP router is used as <b>area coupler</b> for area 3. Which address does it get?', '3.0.0', ['3.1.0', '0.0.3', '3.0.1'], 'Area couplers (or IP routers in that role) get x.0.0.', 'couplers'),
      r => { const a = ia(r), [x, y] = a.split('.'); return mk(`Device <b>${a}</b> is located in which line?`, `Line ${x}.${y}`, [`Line ${y}.${x}`, `Line ${x}.0`, `Line 0.${y}`], 'Area.Line.Device – the first two numbers are the line.', 'topology'); },
      r => { const a = ia(r), [x] = a.split('.'); return mk(`Device <b>${a}</b> is located in which area?`, `Area ${x}`, U.shuffle(r, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(n => n != x)).slice(0, 3).map(n => `Area ${n}`), 'The first number is the area.', 'topology'); },
      r => { const x = U.int(r, 1, 15), y = U.int(r, 1, 15); return mk(`What is the individual address of the <b>line coupler</b> of line ${x}.${y}?`, `${x}.${y}.0`, [`${x}.0.${y}`, `${x}.${y}.1`, `0.${x}.${y}`], 'Couplers always get device number 0.', 'topology'); },
      r => { const x = U.int(r, 1, 15); return mk(`What is the individual address of the <b>area coupler</b> of area ${x}?`, `${x}.0.0`, [`0.0.${x}`, `${x}.1.0`, `${x}.0.1`], 'Area couplers: x.0.0 (on the backbone).', 'topology'); },
      r => { const ok = `${U.int(r, 1, 15)}.${U.int(r, 1, 15)}.${U.int(r, 1, 255)}`; return mk('Which individual address is <b>valid</b>?', ok, [`${U.int(r, 16, 20)}.1.${U.int(r, 1, 20)}`, `1.${U.int(r, 16, 31)}.3`, `1.1.${U.int(r, 256, 400)}`], 'Area 0–15, line 0–15, device 0–255.', 'topology'); },
      r => mk('What is the maximum number of lines per area (excluding the main line)?', '15', ['7', '16', '255'], 'Lines 1–15 plus main line 0.', 'couplers'),
      r => mk('What is the individual address used for?', 'Programming and diagnostics (unique device identification)', ['Dimming the lamps of a room', 'Switching lamps on and off', 'Sending temperature values'], 'Functions use group addresses; the IA identifies the device.', 'topology'),
      r => mk('Which device number is reserved for couplers?', '0', ['1', '255', '254'], 'x.y.0 is the coupler.', 'topology'),
      r => mk('What address does a device have when it comes out of the box?', '15.15.255', ['0.0.0', '1.1.1', '1.1.255'], 'Factory default IA is 15.15.255.', 'program'),
      r => { const n = U.int(r, 2, 15); return mk(`Can two devices both have the address 1.${n}.7 in one installation?`, 'No – individual addresses must be unique', ['Yes, if they are in different rooms', 'Yes, if they are different manufacturers', 'Yes, always'], 'Each IA must be unique.', 'topology'); },
      r => mk('Area 0 is…', 'the backbone line', ['not allowed', 'reserved for sensors', 'the first normal area'], 'Area 0 / line 0 = backbone connecting area couplers.', 'couplers'),
    ],
    ga: [
      r => mk('What is the range of the <b>main group</b> in a 3-level group address?', '0–31', ['0–15', '0–7', '0–255'], 'Main 0–31 (5 bits), middle 0–7 (3 bits), sub 0–255 (8 bits).', 'ga'),
      r => mk('What is the range of the <b>middle group</b>?', '0–7', ['0–15', '0–31', '0–255'], 'Middle group has 3 bits: 0–7.', 'ga'),
      r => mk('What is the range of the <b>sub group</b> (3-level)?', '0–255', ['0–127', '0–2047', '0–7'], 'Sub group has 8 bits: 0–255.', 'ga'),
      r => { const g = g3(r); return mk(`Convert 3-level <b>${ADDR.ga(g)}</b> to 2-level notation.`, ADDR.to2(g), [`${g.main}/${g.middle + g.sub}`, `${g.main}/${g.middle * 100 + g.sub}`, `${g.middle}/${g.main * 256 + g.sub}`], '2-level sub = middle × 256 + sub.', 'ga'); },
      r => { const g = g3(r); return mk(`Convert <b>${ADDR.ga(g)}</b> to the free (1-level) notation.`, String(ADDR.toFree(g)), [String(g.main * 256 + g.middle * 8 + g.sub), String(g.main * 2048 + g.sub), String(ADDR.toFree(g) + 256)], 'Free = main × 2048 + middle × 256 + sub.', 'ga'); },
      r => { const g = g3(r); return mk(`Convert 2-level <b>${ADDR.to2(g)}</b> to 3-level notation.`, ADDR.ga(g), [`${g.main}/${g.sub}/${g.middle}`, `${g.main}/${(g.middle + 1) % 8}/${g.sub}`, `${g.middle}/${g.main % 8}/${g.sub}`], 'middle = sub ÷ 256, sub = remainder.', 'ga'); },
      r => mk('Which group address is <b>invalid</b> (3-level)?', U.pick(r, [`${U.int(r, 1, 31)}/${U.int(r, 8, 9)}/${U.int(r, 1, 20)}`, `${U.int(r, 32, 40)}/1/${U.int(r, 1, 20)}`, `1/2/${U.int(r, 256, 300)}`]), [`${U.int(r, 1, 31)}/${U.int(r, 0, 7)}/${U.int(r, 1, 255)}`, `${U.int(r, 1, 31)}/${U.int(r, 0, 7)}/${U.int(r, 1, 255)}`, '0/0/1'], 'Main 0–31, middle 0–7, sub 0–255.', 'ga'),
      r => mk('How many objects can be linked to one group address?', 'Many – any number of objects', ['Exactly one', 'Exactly two (sensor + actuator)', 'Maximum 4'], 'A GA can have many associations (e.g. central OFF).', 'objects'),
      r => mk('An object has 3 group addresses linked. Which one does it use to <b>send</b>?', 'The first one (sending address)', ['All three', 'The last one', 'A random one'], 'Only the first (S) address is used for sending; it listens to all.', 'objects'),
      r => mk('Which group address is reserved and must not be used?', '0/0/0', ['1/0/0', '0/0/1', '31/7/255'], '0/0/0 is the broadcast address.', 'ga'),
      r => mk('What do group addresses connect?', 'Group objects of sensors and actuators', ['The power supply to the bus line', 'Devices to their own lines and areas', 'Areas to the backbone of the building'], 'GAs are logical connections of functions.', 'ga'),
    ],
    dpt: [
      r => { const x = U.pick(r, [['Switching a lamp on/off', '1.001'], ['Moving a blind up/down', '1.008'], ['Stopping a blind / lamella', '1.007'], ['Relative dimming (brighter/darker)', '3.007'], ['Setting a brightness of 60 %', '5.001'], ['Sending a room temperature', '9.001'], ['Sending a brightness in lux', '9.004'], ['Heating valve position', '5.001']]);
        return mk(`Which DPT is used for: <b>${x[0]}</b>?`, `DPT ${x[1]}`, U.shuffle(r, ['1.001', '1.008', '1.007', '3.007', '5.001', '9.001', '9.004'].filter(d => d !== x[1] && !(x[1] === '5.001' && d === '5.001'))).slice(0, 3).map(d => 'DPT ' + d), DPT.label(x[1]) + ' – ' + DPT[x[1]].len + '.', 'dpt'); },
      r => { const d = U.pick(r, ['1.001', '3.007', '5.001', '9.001']); return mk(`What is the size of <b>DPT ${d}</b>?`, DPT[d].len, ['1 bit', '4 bit', '1 byte', '2 bytes'].filter(x => x !== DPT[d].len), 'DPT 1 = 1 bit, DPT 3 = 4 bit, DPT 5 = 1 byte, DPT 9 = 2 bytes.', 'dpt'); },
      r => { const v = U.pick(r, [0, 10, 20, 25, 40, 50, 60, 75, 80, 100]); const e = DPT.encode('5.001', v); return mk(`A brightness value of <b>${v} %</b> (DPT 5.001) is sent. Which raw value appears?`, e, [U.hex(v), U.hex(Math.min(255, Math.round(v * 2.55) + 13)), U.hex(255 - Math.round(v * 2.55))].filter(x => x !== e), '0–100 % is scaled to 0–255: raw = % × 255 / 100.', 'dpt'); },
      r => mk('DPT 1.008 Up/Down: what does the value <b>1</b> mean?', 'Down', ['Up', 'Stop', 'On'], '1.008: 0 = Up, 1 = Down.', 'dpt'),
      r => mk('DPT 1.001: what does the value <b>0</b> mean?', 'Off', ['On', 'Up', 'Toggle'], '1.001 switch: 0 = Off, 1 = On.', 'dpt'),
      r => mk('Can you link a 1-bit switching object to a 1-byte group address?', 'No – the object size must match the GA', ['Yes, always', 'Yes, but only with the T flag', 'Only on line couplers'], 'Objects of different length cannot be linked.', 'dpt'),
      r => mk('A 3.007 telegram with value <b>$0B</b> means…', 'Increase by 25 %', ['Decrease by 25 %', 'Set 11 %', 'Stop dimming'], 'bit 3 = 1 → increase; step code 3 → 100/2² = 25 %.', 'dpt'),
      r => mk('A 3.007 telegram with value <b>$08</b> means…', 'Stop dimming', ['Set the brightness to 8 %', 'Increase brightness by 100 %', 'Decrease brightness by 50 %'], 'Step code 0 = break (stop dimming).', 'dpt'),
    ],
    flags: [
      r => mk('Which flags does a typical <b>actuator switching input</b> object have?', 'C W', ['C T', 'C R T', 'C U'], 'Inputs are written by telegrams: Communication + Write.', 'objects'),
      r => mk('Which flags does a push button <b>switching</b> object need to send AND receive status feedback?', 'C W T', ['C R', 'C T only', 'C U only'], 'T to send, W to receive the status value.', 'objects'),
      r => mk('A visualisation reads 1/1/5 but gets no answer. What is missing?', 'An object with R as sender on 1/1/5', ['A W flag on the actuator input on 1/1/5', 'A second power supply in the line', 'The U flag on the visualisation object'], 'Only an object with R whose sending address is 1/1/5 answers.', 'objects'),
      r => mk('An actuator object is linked to the right GA but does not react. Which flag is probably missing?', 'W (Write)', ['T (Transmit)', 'R (Read)', 'U (Update)'], 'Receiving a write requires C + W.', 'objects'),
      r => mk('A push button object is linked but nothing appears on the bus. Which flag is probably missing?', 'T (Transmit)', ['W (Write)', 'R (Read)', 'U (Update)'], 'Sending requires C + T.', 'objects'),
      r => mk('Which flag allows an object to answer a <b>GroupValueRead</b>?', 'R (Read)', ['W (Write)', 'T (Transmit)', 'U (Update)'], 'Only the object with R (on the sending address) answers.', 'objects'),
      r => mk('What does the C flag do?', 'Connects the object to the bus at all', ['Copies the value to a second object', 'Makes the object send cyclically', 'Clears the value after every telegram'], 'Without C the object neither sends nor receives.', 'objects'),
      r => mk('Which object typically has the flags C R T?', 'An actuator status object', ['An actuator switching input', 'A push button dimming object', 'None'], 'Status objects send (T) and can be read (R).', 'objects'),
      r => mk('What is the purpose of a status object?', 'Reporting the real state of an output', ['Measuring the bus voltage at the device', 'Switching the actuator from a sensor', 'Programming the device after a change'], 'Status feedback keeps toggle buttons and displays in sync.', 'objects'),
      r => mk('What does the U flag do?', 'Takes over values from GroupValueResponses', ['Unlocks the parameters of the device', 'Uploads the application to the PC', 'Sends updates of the value cyclically'], 'U = the object value is updated by responses.', 'objects'),
      r => mk('Why do you link a push button switching object to the actuator status GA (as second address)?', 'So the toggle knows the current state', ['To switch two lamps at the same time', 'To make the telegrams faster', 'Because it is required for programming'], 'Status feedback updates the button object (W flag).', 'objects'),
    ],
    program: [
      r => mk('The programming LED does not light when you press the button. Most likely cause?', 'No bus voltage at the device', ['The W flag of the object is missing', 'The group address is wrong', 'The datapoint type is wrong'], 'Programming mode needs bus voltage.', 'program'),
      r => mk('After changing only a parameter, which column shows a pending download?', 'Par', ['Adr', 'Grp', 'Cfg'], 'Par = parameters.', 'program'),
      r => mk('After changing a flag, which column shows a pending download?', 'Cfg', ['Adr', 'Par', 'Prg'], 'Cfg = configuration (flags).', 'program'),
      r => mk('What do you download <b>first</b> into a new device?', 'The individual address', ['The application program', 'The group addresses', 'The filter table'], 'The IA must be set first; the application is then downloaded to that address.', 'program'),
      r => mk('What indicates that a device is in programming mode?', 'The red programming LED is on', ['All outputs of the device switch on', 'Nothing – you cannot see it', 'The device beeps until it is done'], 'Press the programming button: the LED lights red.', 'program'),
      r => mk('You start an IA download but two devices are in programming mode. What happens?', 'ETS stops: only one device may be in it', ['The address is split between both devices', 'Both devices get the same address', 'The first device that answers gets it'], 'Exactly one device must be in programming mode.', 'program'),
      r => mk('You changed a group address link on a programmed device. What must you do?', 'Partial download to that device', ['Replace the device with a new one', 'Download only the individual address again', 'Nothing – the device updates itself'], 'The Grp column shows pending – download the application again.', 'program'),
      r => mk('What do you need to download to devices from the PC?', 'A bus connection (USB or IP interface)', ['Only a network cable', 'A 230 V connection', 'Nothing'], 'Select a USB or IP interface as the bus connection.', 'program'),
      r => mk('Which download also programs the filter table of a line coupler?', 'Application download of the coupler', ['Downloading the push buttons of the line', 'None – it is always automatic', 'The IA download of an actuator'], 'Re-program couplers after adding links in their line.', 'couplers'),
      r => mk('The Adr column shows a pending mark. What is missing?', 'The individual address is not downloaded', ['The flags of the objects are not downloaded', 'The application program is not downloaded', 'The parameters of the device are not downloaded'], 'Adr = address, Prg = application, Par = parameters, Grp = group links, Cfg = configuration/flags.', 'program'),
      r => mk('What is a good order for commissioning?', 'Wiring → bus test → IA → application', ['Test → IA → wiring → application', 'Application → IA → wiring → test', 'IA → wiring → application → test'], 'Physical first, then addresses, then applications, then test.', 'program'),
    ],
    telegram: [
      r => { const s = `${U.int(r, 1, 15)}.${U.int(r, 1, 15)}.${U.int(r, 1, 200)}`, g = `${U.int(r, 1, 31)}/${U.int(r, 0, 7)}/${U.int(r, 1, 200)}`; return mk(`Monitor: <b>${s} → ${g} GroupValueRead</b> followed by a GroupValueResponse $01. What happened?`, 'A device asked and the owner answered 1', ['The lamp was switched on by the device', 'The device was programmed with a new value', 'Two telegrams collided on the bus'], 'Read asks, Response answers – nothing is switched.', 'telegram'); },
      r => { const v = U.pick(r, [10, 30, 60, 90]); return mk(`A dimmer status shows <b>${DPT.encode('5.001', v)}</b> (DPT 5.001). Brightness?`, `about ${v} %`, [`${Math.min(100, v + 20)} %`, `${parseInt(DPT.encode('5.001', v).slice(1), 16)} %`, 'Off'], 'raw × 100 / 255.', 'dpt'); },
      r => { const s = ia(r), g = g3(r); return mk(`Group monitor: <b>${s} → ${ADDR.ga(g)} GroupValueWrite $01</b>. What is the source?`, `Device ${s}`, [`Group ${ADDR.ga(g)}`, 'The power supply', 'The interface'], 'The source is always an individual address.', 'telegram'); },
      r => { const s = ia(r), g = g3(r); return mk(`Group monitor: <b>${s} → ${ADDR.ga(g)} GroupValueWrite $00</b> (DPT 1.001). What was sent?`, 'Off', ['On', 'Up', '100 %'], '$00 with DPT 1.001 = Off.', 'telegram'); },
      r => mk('Which telegram type asks for the current value of a group address?', 'GroupValueRead', ['GroupValueWrite', 'GroupValueResponse', 'IndividualAddressWrite'], 'Read asks, Response answers.', 'telegram'),
      r => mk('What is the normal routing counter (hop count) of a new telegram?', '6', ['0', '7', '15'], 'Each coupler decreases it; 7 means "never decrease".', 'telegram'),
      r => mk('Which access method does KNX TP use?', 'CSMA/CA', ['Token ring', 'CSMA/CD', 'Master/slave polling'], 'Carrier sense multiple access with collision avoidance (priority bits).', 'telegram'),
      r => mk('A push button telegram appears in the monitor but the lamp stays off. Where is the fault?', 'At the receiving side (actuator / load)', ['At the push button', 'At the power supply', 'In the bus cable to the push button'], 'The telegram is on the bus, so the sender works.', 'trouble'),
      r => mk('Nothing appears in the monitor when you press a button. What do you check first?', 'Bus voltage and programming of the button', ['The lamp and its cable in the room', 'The status object of the actuator', 'The motor of the blind and its cable'], 'If no telegram is sent, start at the sender.', 'trouble'),
      r => { const v = U.pick(r, [20, 21, 22.5, 19.5, 23]); return mk(`A DPT 9.001 telegram arrives with value <b>${DPT.encode('9.001', v)}</b>. This is a…`, 'Temperature (2-byte float)', ['Switching command', 'Percentage', 'Dimming step'], '9.001 uses the KNX 2-byte float format.', 'dpt'); },
    ],
    modern: [
      r => mk('Which device needs an <b>auxiliary voltage</b> in addition to the bus?', U.pick(r, ['Weather station', '7" touch panel']), ['Push button 2-fold', 'Switch actuator', 'Line coupler'], 'Weather stations and touch panels use the aux output (A+/A−) of a power supply.', 'modern'),
      r => mk('Which cores of the bus cable usually carry the aux voltage?', 'Yellow and white', ['Brown and blue', 'Red and black', 'Green-yellow and black'], 'The spare pair of the KNX cable is used for 24–30 V aux.', 'modern'),
      r => mk('What does <b>KNX Data Secure</b> do?', 'Encrypts and authenticates telegrams', ['Doubles the transmission speed of the bus', 'Replaces the bus power supply in the line', 'Converts KNX telegrams into DALI commands'], 'Secure devices need their FDSK during commissioning.', 'modern'),
      r => mk('A DALI-2 gateway controls up to how many DALI drivers per line?', '64', ['16', '255', '1024'], 'DALI: 64 short addresses, 16 groups.', 'modern'),
      r => mk('Is the DALI line polarity-dependent?', 'No – DA+ and DA− can be swapped', ['Yes, like the KNX bus', 'Only for groups 1–4', 'Only with LED drivers'], 'DALI is polarity-independent.', 'modern'),
      r => mk('How are DALI lamps supplied with 230 V?', 'Permanent L and N – switching is done digitally', ['Via the dimmer output', 'Via the DALI line', 'They need no 230 V'], 'The driver has permanent power and receives DALI commands.', 'modern'),
      r => mk('Which DPT does an energy meter use for <b>active power</b>?', 'DPT 14.056 (4-byte float, W)', ['DPT 5.001', 'DPT 9.001', 'DPT 1.001'], 'Power: 14.056; energy: 13.010 (Wh).', 'modern'),
      r => mk('Which DPT is used for a CO₂ concentration?', 'DPT 9.008 (ppm)', ['DPT 9.001', 'DPT 5.001', 'DPT 1.008'], 'Air quality: 9.008 ppm, humidity 9.007 %.', 'modern'),
      r => mk('A weather station sends a <b>wind alarm</b>. Which DPT?', 'DPT 1.005 (alarm)', ['DPT 9.005', 'DPT 3.007', 'DPT 5.001'], 'The alarm is 1 bit; the wind speed itself is 9.005 m/s.', 'modern'),
      r => mk('What is a binary input used for?', 'Putting contacts like window contacts on the bus', ['Switching 230 V lamps directly', 'Programming the devices in a line', 'Measuring the bus voltage of a line'], 'It turns contacts into telegrams.', 'modern'),
      r => mk('Which colour is the protective earth (PE) core?', 'Green-yellow', ['Black-brown', 'Light blue', 'Grey-black'], 'Green-yellow is ONLY used for PE.', 'install'),
      r => mk('Which cable do you use to connect a blind motor to the actuator?', 'NYM-J 5×1.5 (up, down, N, PE)', ['KNX bus cable', 'NYM-J 3×1.5 without PE', 'CAT6'], 'Two switched phases (up/down), N and PE.', 'install'),
      r => mk('How many modules (TE) fit on one row of a typical distribution board?', '12', ['4', '24', '64'], 'One DIN rail row: 12 modules of 18 mm.', 'install'),
    ],
    topology: [
      r => { const a = U.int(r, 1, 15), b = U.pick(r, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].filter(x => x !== a)); return mk(`A telegram goes from line ${a}.2 to line ${b}.4. Which couplers must pass it?`, `${a}.2.0, ${a}.0.0, ${b}.0.0 and ${b}.4.0`, [`Only ${a}.2.0 and ${b}.4.0`, `Only ${a}.0.0`, 'None – group telegrams are global'], 'Up through line and area coupler to the backbone, then down again.', 'couplers'); },
      r => mk('Two lines are connected directly with a bus cable (no coupler). Problem?', 'Two PSUs feed one bus; lines are not separated', ['Only the colours of the cores are wrong', 'Nothing – lines may be joined like this', 'The datapoint types of the objects change'], 'Lines may only be connected through couplers.', 'couplers'),
      r => mk('Why does every line need its own power supply?', 'Couplers galvanically separate the lines', ['It does not – one PSU is enough for all', 'For the 230 V loads of that line', 'To make the telegrams travel faster'], 'A line coupler isolates line and main line.', 'couplers'),
      r => mk('A sensor in line 1.1 switches an actuator in line 1.2. Which devices must let the telegram pass?', 'Line couplers 1.1.0 and 1.2.0', ['The area coupler 1.0.0 only', 'Only the line coupler 1.2.0', 'Only the line coupler 1.1.0'], 'From line 1.1 up to the main line and down into line 1.2.', 'couplers'),
      r => mk('What is a filter table?', 'The GAs a coupler lets pass', ['A list of all individual addresses', 'The parameter list of a dimmer', 'A report of the cable test'], 'Generated by the tool from the links of the line.', 'couplers'),
      r => mk('You add a link from a sensor in line 1.3 to a GA used in line 1.1, but it does not work. Probably…', 'The couplers were not re-programmed', ['The power supply of line 1.3 is too small', 'The group address is too long for line 1.1', 'Area 1 already has too many lines in it'], 'Download the couplers after changes.', 'couplers'),
      r => mk('Which device can replace a line coupler and also connects to Ethernet?', 'IP router', ['USB interface', 'Power supply', 'Binary input'], 'IP routers can work as line/area couplers via KNXnet/IP.', 'couplers'),
      r => mk('How many devices are possible per line with line repeaters?', 'up to 256 (4 segments × 64)', ['64', '1024', '15'], '4 segments of 64 devices.', 'couplers'),
      r => mk('What is a good reserve to plan for future expansion per line?', 'About 20 %', ['0 %', '90 %', 'None, always fill to 64'], 'Plan reserve for extensions.', 'design'),
    ],
  };
  /* the large multiple-choice bank (questions.js) */
  if (typeof QBANK !== 'undefined') for (const tp in QBANK) T[tp] = (T[tp] || []).concat(QBANK[tp].map(x => () => mk(x[0], x[1], x[2], x[3], x[4])));
  const recent = [];
  function question(topic, r) {
    const gens = T[topic] || T.basics, tp = T[topic] ? topic : 'basics';
    // least-recently-used: never seen first, then the ones seen longest ago
    const last = i => recent.lastIndexOf(tp + ':' + i);
    const order = gens.map((_, i) => i).sort((a, b) => last(a) - last(b) || r() - 0.5);
    const pool = order.slice(0, Math.max(1, Math.ceil(gens.length / 3)));
    const idx = U.pick(r, pool);
    const x = gens[idx](r);
    let wrong = [...new Set(x.wrong.filter(w => w !== x.right))].slice(0, 3);
    while (wrong.length < 3) wrong.push(['None of these', 'It depends on the manufacturer', 'Not defined'][wrong.length]);
    /* don't give the answer away: options are shown without trailing extras ("2 bytes (16-bit float)" -> "2 bytes",
       "X – because …" -> "X"); the full answer is shown after answering */
    const core = o => { const t = String(o).replace(/\s+[–—]\s+.*$/, '').replace(/\s*\([^()]*\)\s*$/, '').trim(); return t || String(o); };
    let right = x.right;
    if (core(right) !== right && wrong.every(w => core(w) === w) && !wrong.includes(core(right))) right = core(right);   // only the right answer had extras
    const choices = U.shuffle(r, [right, ...wrong]);
    return { q: x.q, choices, answer: choices.indexOf(right), full: right !== x.right ? x.right : '', explain: x.explain, lesson: x.lesson, key: tp + ':' + idx };
  }
  /* every question of the bank once, with a fixed example (for the handbook); varying = the numbers change in tests */
  function templates() {
    const out = [];
    for (const tp in T) T[tp].forEach((g, idx) => {
      const a = g(U.rng(1000 + idx)), b = g(U.rng(777777 + idx * 31));
      out.push({ key: tp + ':' + idx, topic: tp, lesson: a.lesson || 'intro', q: a.q, right: a.right, explain: a.explain, varying: a.q !== b.q || a.right !== b.right });
    });
    return out;
  }
  return { question, recent, templates, topics: Object.keys(T), count: tp => tp ? (T[tp] || []).length : Object.values(T).reduce((a, g) => a + g.length, 0) };
})();
