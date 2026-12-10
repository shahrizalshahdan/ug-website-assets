// Build step 5 for umairagroup.com: SEO metadata pass over dist/*.html.
// Run by the website's gallery-loader.mjs after gallery.mjs, pages.mjs and extras.mjs (pinned commit + SHA-1 check).
// - shortens <title> (<= 60 chars) and meta descriptions (<= 155 chars), incl. og:/twitter: copies and JSON-LD
// - unifies the brand in titles to "Umaira Group"
// - gives alt text to images that had alt=""
// - adds hasMap to the two LocalBusiness nodes in JSON-LD
// To change wording: edit the maps below, commit, then update COMMIT and the SHA-1 of seo.mjs in gallery-loader.mjs.
import fs from 'node:fs';
import path from 'node:path';

const ORIGIN = 'https://www.umairagroup.com';
const DIST = path.resolve('dist');

// canonical path -> new title (only pages whose title was too long or off-brand)
const TITLES = {
  '/': 'Umaira Group | Engineering & MRO, Repair & Training Malaysia',
  '/electronic-repair': 'ECU, PCB, PLC & VFD Repair Malaysia | Umaira Group',
  '/automotive': 'Car Workshop Teluk Intan & Seri Manjung | Umaira Group',
  '/contact': 'Contact & Request a Quotation | Umaira Group, Perak',
  '/training': 'Technical Training: ECU, CAN Bus & PLC | Umaira Group',
  '/services/condition-monitoring': 'Vibration & Condition Monitoring Malaysia | Umaira Group',
  '/services/marine-offshore': 'Marine & Offshore Engineering Malaysia | Umaira Group',
  '/services/motor-alternator-rewinding': 'Motor & Alternator Rewinding Perak | Umaira Group',
};

// canonical path -> new meta description (<= 155 chars)
const DESCS = {
  '/': 'Umaira Group: engineering & MRO for marine, offshore and industry, electronic repair, automotive workshops and technical training in Perak, Malaysia.',
  '/services': 'Engineering & MRO: marine & offshore, PLC automation, motor & alternator rewinding, condition monitoring, E&I, testing and commissioning, on-site support.',
  '/services/marine-offshore': 'Marine automation, power management, AVR and generator control, steering gear, CPP propulsion control and alarm systems. Troubleshooting and commissioning.',
  '/services/plc-automation': 'PLC troubleshooting, configuration and communication setup, HMI and VFD setup, and control panel fault finding for plants and vessels in Malaysia.',
  '/services/motor-alternator-rewinding': 'Motor and alternator rewinding, stator repair, insulation testing and on-site rewinding for marine, industrial and genset machines in Perak, Malaysia.',
  '/services/condition-monitoring': 'Vibration analysis, thermal imaging, shaft alignment, bearing monitoring, electrical condition assessment and power quality monitoring in Malaysia.',
  '/services/electrical-instrumentation': 'E&I troubleshooting, motor control circuit fault finding, sensor and transmitter testing and instrument loop checks for plants and vessels in Malaysia.',
  '/electronic-repair': 'Component-level repair of car ECU and TCM, marine modules, industrial PCB, PLC, HMI, VFD, AVR and power supply boards. Send your board online.',
  '/automotive': 'Umaira Garage, Teluk Intan & Seri Manjung: car servicing and repair, electrical diagnostics, air-conditioning, hybrid and EV service. Book on WhatsApp.',
  '/about': 'Umaira Syahmi Resources Group Sdn Bhd: Engineering & MRO, electronic repair, Umaira Garage and technical training. HQ Teluk Intan, branch Seri Manjung.',
  '/training': 'Hands-on training in automotive and industrial electronic repair, ECU diagnostics, oscilloscope, CAN bus and PLC. Levels 1-3 and corporate, Teluk Intan.',
  '/tools': 'Free online tools from UG: repair request form, ECU crank and cam simulator, VE airflow calculator, car aircond gas and oil data, Technician Tools Hub.',
  '/gallery': 'Real photos: marine automation, boiler and engine diagnostics, PLC panels, instrumentation, motor rewinding and electronic repair. Umaira Group, Malaysia.',
  '/contact': 'Request a quotation from Umaira Group: HQ Teluk Intan, branch Seri Manjung, Perak. Office 05 621 4591, technical 019 430 3737, info@umairagroup.com.',
};

// image src -> alt text, applied only where alt=""
const ALTS = {
  '/img/ai-marine-engineering.webp': 'Marine and industrial electrical engineering work by Umaira Group (AI-generated illustration)',
  '/ug-mark-white.png': 'Umaira Group (UG) logo',
};

// visible map links: search URL -> Google Business Profile
const MAPLINKS = { 'https://www.google.com/maps/search/?api=1&query=13A+Lorong+Sejati+Sejati+Waterfront+36000+Teluk+Intan+Perak': 'https://maps.google.com/?cid=3284600189347158987', 'https://www.google.com/maps/search/?api=1&query=Fasa+1C2+32040+Seri+Manjung+Perak': 'https://maps.google.com/?cid=3693958984301823068' };

// LocalBusiness @id -> extra properties
const LOCAL = {
  // from the Google Business Profile Rizal shared (2026-12-10)
  [`${ORIGIN}/#teluk-intan`]: {
    hasMap: 'https://maps.google.com/?cid=3284600189347158987',
    geo: { '@type': 'GeoCoordinates', latitude: 4.0156587, longitude: 101.0437604 },
    openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '09:30', closes: '18:00' }],
  },
  // Google Business Profile shared by Rizal (2026-12-10); its listed hours look wrong (Fri/Sat overnight), so no hours here
  [`${ORIGIN}/#seri-manjung`]: {
    hasMap: 'https://maps.google.com/?cid=3693958984301823068',
    geo: { '@type': 'GeoCoordinates', latitude: 4.1996572, longitude: 100.6692763 },
  },
};

for (const [k, v] of Object.entries(TITLES)) if (v.length > 60) throw new Error(`seo: title too long for ${k} (${v.length})`);
for (const [k, v] of Object.entries(DESCS)) if (v.length > 155) throw new Error(`seo: description too long for ${k} (${v.length})`);

const escHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const unHtml = (s) => String(s).replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const escJson = (s) => JSON.stringify(s).slice(1, -1);
const escJsonLd = (s) => escJson(s).replace(/</g, '\\u003c');

function replaceEverywhere(html, oldText, newText) {
  let n = 0;
  const forms = [
    [escHtml(oldText), escHtml(newText)],
    [oldText.replace(/&/g, '&amp;'), newText.replace(/&/g, '&amp;')],
    [escJson(oldText), escJson(newText)],
    [escJsonLd(oldText), escJsonLd(newText)],
  ];
  const seen = new Set();
  for (const [a, b] of forms) {
    if (seen.has(a) || a === b) continue;
    seen.add(a);
    const parts = html.split(a);
    n += parts.length - 1;
    html = parts.join(b);
  }
  return [html, n];
}

function walk(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

const done = { titles: new Set(), descs: new Set() };
let alts = 0, maps = 0, mapLinks = 0;

for (const file of walk(DIST)) {
  let html = fs.readFileSync(file, 'utf8');
  const can = html.match(/<link rel="canonical" href="([^"]+)"/);
  const page = can ? unHtml(can[1]).replace(ORIGIN, '').replace(/\/$/, '') || '/' : null;

  if (page && TITLES[page]) {
    const m = html.match(/<title>([^<]*)<\/title>/);
    if (m) {
      const [h, n] = replaceEverywhere(html, unHtml(m[1]), TITLES[page]);
      if (n || unHtml(m[1]) === TITLES[page]) { html = h; done.titles.add(page); }
    }
  }
  if (page && DESCS[page]) {
    const m = html.match(/<meta name="description" content="([^"]*)"/);
    if (m) {
      const [h, n] = replaceEverywhere(html, unHtml(m[1]), DESCS[page]);
      if (n || unHtml(m[1]) === DESCS[page]) { html = h; done.descs.add(page); }
    }
  }

  html = html.replace(/<img\b[^>]*>/g, (tag) => {
    if (!/\balt=""/.test(tag)) return tag;
    const src = (tag.match(/\bsrc="([^"]+)"/) || [])[1];
    if (!src || !ALTS[src]) return tag;
    alts++;
    return tag.replace(/\balt=""/, `alt="${escHtml(ALTS[src])}"`);
  }).replace(/<img\b(?![^>]*\balt=)[^>]*>/g, (tag) => {
    const src = (tag.match(/\bsrc="([^"]+)"/) || [])[1];
    if (!src || !ALTS[src]) return tag;
    alts++;
    return tag.replace(/^<img\b/, `<img alt="${escHtml(ALTS[src])}"`);
  });

  html = html.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g, (all, a, body, c) => {
    let data;
    try { data = JSON.parse(body); } catch { return all; }
    const nodes = Array.isArray(data) ? data : data['@graph'] || [data];
    let changed = false;
    for (const node of nodes) {
      const extra = node && LOCAL[node['@id']];
      if (extra) { Object.assign(node, extra); changed = true; maps++; }
    }
    return changed ? a + JSON.stringify(data).replace(/</g, '\\u003c') + c : all;
  });

  for (const [a, b] of Object.entries(MAPLINKS)) {
    const parts = html.split(`href="${escHtml(a)}"`);
    if (parts.length > 1) { mapLinks += parts.length - 1; html = parts.join(`href="${escHtml(b)}"`); }
  }

  fs.writeFileSync(file, html);
}

const missT = Object.keys(TITLES).filter((p) => !done.titles.has(p));
const missD = Object.keys(DESCS).filter((p) => !done.descs.has(p));
if (missT.length || missD.length) throw new Error(`seo: not applied — titles: ${missT.join(', ') || '-'}; descriptions: ${missD.join(', ') || '-'}`);
console.log(`seo: ${done.titles.size} titles, ${done.descs.size} descriptions, ${alts} alt texts, ${maps} hasMap, ${mapLinks} map links`);
