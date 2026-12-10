// Build step (after pages.mjs, before seo.mjs) for umairagroup.com: content and cleanup pass over dist/*.html.
// - core service pages: "How we work" steps + FAQ section (+ FAQPage JSON-LD)
// - removes menu/footer links to unfinished noindex pages (/knowledge, /equipment, /company-profile);
//   the pages themselves stay online
// - LocalBusiness nodes: real photo instead of the generic share image
// - one phone number site-wide (PHONE), share image og-image-v2.png with that number
// Content uses only facts already on the site. Run by gallery-loader.mjs (pinned commit + SHA-1 check).
import fs from 'node:fs';
import path from 'node:path';

const ORIGIN = 'https://www.umairagroup.com';
const DIST = path.resolve('dist');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const t = ([en, ms]) => `<span class="en">${esc(en)}</span><span class="bm" lang="ms">${esc(ms)}</span>`;
const p2 = ([en, ms]) => `<p class="en">${esc(en)}</p><p class="bm" lang="ms">${esc(ms)}</p>`;

const ASK = [['Send the equipment details, nameplate photo and fault description by email or WhatsApp.', 'Hantar butiran peralatan, gambar nameplate dan penerangan kerosakan melalui emel atau WhatsApp.']];
const QUOTE = [['We reply with the next steps and a quotation before work starts.', 'Kami membalas dengan langkah seterusnya dan sebut harga sebelum kerja bermula.']];
const WHERE = {
  q: ['Where do you work?', 'Di mana anda bekerja?'],
  a: ['Our teams work from Teluk Intan and Seri Manjung, Perak, and travel to plants, ports and vessels across Malaysia, including Labuan. Work is done on site, on board or in our workshop.',
    'Pasukan kami bekerja dari Teluk Intan dan Seri Manjung, Perak, dan bergerak ke kilang, pelabuhan dan kapal di seluruh Malaysia, termasuk Labuan. Kerja dibuat di tapak, di atas kapal atau di bengkel kami.'],
};
const QUOTEQ = {
  q: ['How do I request a quotation?', 'Bagaimana hendak memohon sebut harga?'],
  a: ['Use the quotation form on the Contact page, email info@umairagroup.com or WhatsApp 019 503 0744 with the equipment details, nameplate photo and fault description.',
    'Gunakan borang sebut harga di halaman Hubungi Kami, emel info@umairagroup.com atau WhatsApp 019 503 0744 dengan butiran peralatan, gambar nameplate dan penerangan kerosakan.'],
};

const SERVICES = {
  '/services/marine-offshore': {
    steps: [...ASK,
      ['Our engineers trace the fault on board, at port or in our workshop, using the vessel’s electrical drawings.', 'Jurutera kami mengesan kerosakan di atas kapal, di pelabuhan atau di bengkel kami berpandukan lukisan elektrik kapal.'],
      ['Faulty control cards and modules go to UG Electronic for component-level repair.', 'Kad dan modul kawalan yang rosak dihantar ke UG Electronic untuk pembaikan tahap komponen.'],
      ['Systems are tested and commissioned, with HAT/SAT support after retrofit work.', 'Sistem diuji dan ditauliahkan, dengan sokongan HAT/SAT selepas kerja retrofit.']],
    faq: [WHERE,
      { q: ['Which marine systems do you work on?', 'Sistem marin apa yang anda kendalikan?'],
        a: ['Marine automation, power management systems, AVR and generator control, steering gear, CPP and propulsion control, alarm and monitoring systems, and marine boiler burner management systems.',
          'Automasi marin, power management system, kawalan AVR dan generator, steering gear, kawalan CPP dan propulsi, sistem alarm dan pemantauan, serta sistem pengurusan burner dandang marin.'] },
      { q: ['Can obsolete control systems be upgraded?', 'Bolehkah sistem kawalan lama dinaik taraf?'],
        a: ['Yes. We retrofit obsolete marine controls, including steering gear, PLC and control panels, alarm monitoring and thrusters, and support harbour and sea acceptance tests.',
          'Ya. Kami membuat retrofit sistem kawalan marin yang lama, termasuk steering gear, PLC dan panel kawalan, pemantauan alarm dan thruster, serta menyokong ujian penerimaan di pelabuhan dan di laut.'] },
      QUOTEQ],
  },
  '/services/plc-automation': {
    steps: [...ASK,
      ['Where the PLC can still communicate, we back up the program before any work.', 'Jika PLC masih boleh berkomunikasi, kami sandarkan program sebelum sebarang kerja.'],
      ['We check power, field wiring, I/O and communication against the electrical drawings to find the root cause.', 'Kami semak bekalan kuasa, pendawaian medan, I/O dan komunikasi berpandukan lukisan elektrik untuk mencari punca sebenar.'],
      ['Faulty PLC, HMI and drive boards are repaired at component level by UG Electronic and tested before reinstallation.', 'Papan PLC, HMI dan drive yang rosak dibaiki pada tahap komponen oleh UG Electronic dan diuji sebelum dipasang semula.']],
    faq: [
      { q: ['Which PLC brands do you support?', 'Jenama PLC apa yang anda sokong?'],
        a: ['We work on Siemens, Omron, Mitsubishi Electric and Schneider Electric PLCs, ABB, Lenze and Beckhoff drives and controllers, and HMI and operator panels.',
          'Kami mengendalikan PLC Siemens, Omron, Mitsubishi Electric dan Schneider Electric, drive dan pengawal ABB, Lenze dan Beckhoff, serta HMI dan panel operator.'] },
      { q: ['Can you set up PLC communication?', 'Bolehkah anda membuat tetapan komunikasi PLC?'],
        a: ['Yes. We configure PLC communication over serial, Modbus and Ethernet, and diagnose communication with HMIs, drives and field devices.',
          'Ya. Kami membuat konfigurasi komunikasi PLC melalui serial, Modbus dan Ethernet, serta mendiagnos komunikasi dengan HMI, drive dan peranti medan.'] },
      WHERE, QUOTEQ],
  },
  '/services/motor-alternator-rewinding': {
    steps: [...ASK,
      ['Winding data is recorded before the machine is stripped down.', 'Data belitan direkod sebelum mesin dibuka.'],
      ['The machine is rewound in our Perak workshop, or coils are prepared in the workshop for on-site installation when the machine cannot be moved.', 'Mesin di-rewind di bengkel kami di Perak, atau coil disediakan di bengkel untuk dipasang di tapak apabila mesin tidak boleh dialihkan.'],
      ['After varnish and bake, the machine is electrically tested before it returns to service.', 'Selepas varnish dan pembakaran (bake), mesin diuji secara elektrik sebelum digunakan semula.']],
    faq: [
      { q: ['Can you rewind on site or on board?', 'Bolehkah rewinding dibuat di tapak atau di atas kapal?'],
        a: ['Yes, when the machine cannot be moved. Coils are prepared in our workshop and installed on site, including on board vessels.',
          'Ya, apabila mesin tidak boleh dialihkan. Coil disediakan di bengkel kami dan dipasang di tapak, termasuk di atas kapal.'] },
      { q: ['What machines do you rewind?', 'Mesin apa yang anda rewind?'],
        a: ['LV induction motors, marine thruster motors, genset alternators, pump, fan and compressor motors, and hydraulic pump motors for steering gear. Transformer rewinding is available on enquiry.',
          'Motor aruhan voltan rendah (LV), motor thruster marin, alternator genset, motor pam, kipas dan kompresor, serta motor pam hidraulik untuk steering gear. Rewinding transformer boleh dibuat atas permintaan.'] },
      WHERE, QUOTEQ],
  },
  '/services/condition-monitoring': {
    steps: [...ASK,
      ['We agree the scope: a route-based periodic survey or a one-off investigation.', 'Kami persetujui skop: tinjauan berkala ikut laluan (route) atau siasatan sekali sahaja.'],
      ['Measurements are taken on site: vibration, thermal imaging, alignment and electrical checks as required. Vibration severity is assessed with reference to ISO 10816 guidance.', 'Pengukuran dibuat di tapak: getaran, pengimejan terma, penjajaran dan semakan elektrik mengikut keperluan. Tahap keterukan getaran dinilai merujuk panduan ISO 10816.'],
      ['You receive a written report with findings and recommended actions. Follow-up repair is available through our rewinding and E&I teams.', 'Anda menerima laporan bertulis dengan penemuan dan cadangan tindakan. Pembaikan susulan boleh dibuat melalui pasukan rewinding dan E&I kami.']],
    faq: [
      { q: ['What equipment can be monitored?', 'Peralatan apa yang boleh dipantau?'],
        a: ['Electric motors and generators, pumps, fans and compressors, gearboxes and couplings, and switchboards and distribution panels.',
          'Motor elektrik dan generator, pam, kipas dan kompresor, kotak gear dan coupling, serta switchboard dan panel agihan.'] },
      { q: ['Do I receive a report?', 'Adakah saya menerima laporan?'],
        a: ['Yes. Each survey or investigation ends with a written report of findings and recommended actions.',
          'Ya. Setiap tinjauan atau siasatan diakhiri dengan laporan bertulis tentang penemuan dan cadangan tindakan.'] },
      WHERE, QUOTEQ],
  },
  '/services/electrical-instrumentation': {
    steps: [...ASK,
      ['Our E&I team traces the fault from schematics and wiring diagrams.', 'Pasukan E&I kami mengesan kerosakan berpandukan skematik dan rajah pendawaian.'],
      ['Circuits and instruments are tested, including insulation resistance, continuity and verification of pressure and temperature instruments.', 'Litar dan instrumen diuji, termasuk rintangan penebatan, keterusan dan pengesahan instrumen tekanan dan suhu.'],
      ['Alarms, shutdowns and interlocks are verified before handover.', 'Alarm, shutdown dan interlock disahkan sebelum serahan.']],
    faq: [
      { q: ['Do you do instrument loop checks?', 'Adakah anda membuat loop check instrumen?'],
        a: ['Yes. We carry out instrument loop checks and sensor and transmitter testing, and support commissioning and handover.',
          'Ya. Kami membuat semakan gelung instrumen (loop check) serta ujian sensor dan transmitter, dan menyokong pentauliahan serta serahan.'] },
      { q: ['Can you modify or rewire control panels?', 'Bolehkah anda mengubah suai atau mendawai semula panel kawalan?'],
        a: ['Yes. Control panel modification and rewiring are part of our E&I scope, together with motor control circuits and starters.',
          'Ya. Pengubahsuaian dan pendawaian semula panel kawalan termasuk dalam skop E&I kami, bersama litar kawalan motor dan starter.'] },
      WHERE, QUOTEQ],
  },
};

const HIDE = ['/knowledge', '/equipment', '/company-profile'];

// One phone number for everything (calls, WhatsApp, structured data) — Rizal, 2026-12-10
const PHONE = { display: '019 503 0744', tel: '+60195030744', wa: '60195030744', ld: '+60-19-503-0744' };
const PHONE_BLOCKS = [
  // footer: "Office" + "Technical" lines become one line
  ['<li><span class="en">Office</span><span class="bm" lang="ms">Pejabat</span>: <a href="tel:+6056214591">05 621 4591</a></li><li><span class="en">Technical</span><span class="bm" lang="ms">Teknikal</span>: <a href="tel:+60194303737">019 430 3737</a>',
    `<li><span class="en">Phone &amp; WhatsApp</span><span class="bm" lang="ms">Telefon &amp; WhatsApp</span>: <a href="tel:${PHONE.tel}">${PHONE.display}</a>`],
  // contact cards: drop the separate office line under the main number
  ['<p><span class="en">Office</span><span class="bm" lang="ms">Pejabat</span>: <a href="tel:+6056214591">05 621 4591</a><br>', '<p>'],
  // "Office 05 621 4591" call buttons
  ['<span class="en">Office</span><span class="bm" lang="ms">Pejabat</span> 05 621 4591', `<span class="en">Call</span><span class="bm" lang="ms">Telefon</span> ${PHONE.display}`],
];
const PHONE_SWAPS = [
  ['tel:+6056214591', `tel:${PHONE.tel}`], ['tel:+60194303737', `tel:${PHONE.tel}`],
  ['wa.me/60194303737', `wa.me/${PHONE.wa}`],
  ['+60-5-621-4591', PHONE.ld], ['+60-19-430-3737', PHONE.ld],
  ['05 621 4591', PHONE.display], ['019 430 3737', PHONE.display],
];
const OLD_PHONE = /621[ -]?4591|430[ -]?3737|4303737/;

// share image with the new number (new file name so social sites fetch it again)
const OG_SRC = path.resolve('og-image-v2.png');
if (!fs.existsSync(OG_SRC)) throw new Error('extras: og-image-v2.png missing');
fs.copyFileSync(OG_SRC, path.join(DIST, 'og-image-v2.png'));
const BIZ_IMG = `${ORIGIN}/img/gallery/ug-engineering-team-inspecting-control-cabinet.webp`;

function walk(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p)); else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}
if (!fs.existsSync(path.join(DIST, 'img/gallery/ug-engineering-team-inspecting-control-cabinet.webp'))) throw new Error('extras: business image missing');

const done = new Set();
let menu = 0;
for (const file of walk(DIST)) {
  let html = fs.readFileSync(file, 'utf8');
  const can = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
  const page = can ? can.replace(ORIGIN, '').replace(/\/$/, '') || '/' : null;
  const before = html;

  // menu + footer: drop <li> items linking to unfinished pages (not on those pages themselves)
  for (const h of HIDE) html = html.replace(new RegExp(`<li><a href="${h}"(?: aria-current="page")?>[\\s\\S]*?<\\/a><\\/li>`, 'g'), '');
  if (html !== before) menu++;

  // service content
  const s = page && SERVICES[page];
  if (s && !html.includes('id="faq"')) {
    const steps = `<div class="block" id="how-we-work"><h2>${t(['How we work', 'Cara kami bekerja'])}</h2><ol class="ticks">${[...s.steps, ...QUOTE].map((x) => `<li>${t(x)}</li>`).join('')}</ol></div>`;
    const faq = `<div class="block" id="faq"><h2>${t(['Frequently asked questions', 'Soalan lazim'])}</h2>${s.faq.map((f) => `<details style="margin:10px 0"><summary><strong>${t(f.q)}</strong></summary>${p2(f.a)}</details>`).join('')}</div>`;
    const m0 = html.indexOf('<main'), m1 = html.indexOf('</main>');
    const cta = html.lastIndexOf('<div class="cta-band">', m1);
    if (cta < m0) throw new Error(`extras: no CTA band on ${page}`);
    html = html.slice(0, cta) + steps + '\n' + faq + '\n' + html.slice(cta);
    html = html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/, (m, body) => {
      const data = JSON.parse(body);
      data['@graph'].push({ '@type': 'FAQPage', mainEntity: s.faq.map((f) => ({ '@type': 'Question', name: f.q[0], acceptedAnswer: { '@type': 'Answer', text: f.a[0] } })) });
      return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
    });
    done.add(page);
  }

  // phone numbers + share image
  for (const [a, b] of PHONE_BLOCKS) html = html.split(a).join(b);
  for (const [a, b] of PHONE_SWAPS) html = html.split(a).join(b);
  if (OLD_PHONE.test(html)) throw new Error(`extras: old phone number left on ${page || file}`);
  html = html.split(`${ORIGIN}/og-image.png`).join(`${ORIGIN}/og-image-v2.png`);

  // LocalBusiness image
  html = html.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g, (all, a, body, c) => {
    let data; try { data = JSON.parse(body); } catch { return all; }
    const nodes = data['@graph'] || [data];
    let ch = false;
    for (const n of nodes) if (n && n['@type'] === 'LocalBusiness' && (n.image === `${ORIGIN}/og-image.png` || n.image === `${ORIGIN}/og-image-v2.png`)) { n.image = BIZ_IMG; ch = true; }
    return ch ? a + JSON.stringify(data).replace(/</g, '\\u003c') + c : all;
  });

  if (html !== before) fs.writeFileSync(file, html);
}
const miss = Object.keys(SERVICES).filter((p) => !done.has(p));
if (miss.length) throw new Error(`extras: service content not applied: ${miss.join(', ')}`);
console.log(`extras: FAQ + steps on ${done.size} service pages; placeholder links removed on ${menu} pages`);
