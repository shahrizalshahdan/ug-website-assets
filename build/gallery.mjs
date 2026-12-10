// Post-build step: adds the bilingual Photo Gallery to the built site in ./dist
// Runs after build.mjs + enhance.mjs (see vercel.json buildCommand), before pages.mjs and seo.mjs.
// Metadata source: gallery/gallery.json  ·  Images: gallery/img/*.webp (downloaded, SHA-1 checked)
// - copies images to dist/img/gallery/ (stable, crawlable public URLs)
// - writes the /gallery page from the built /projects page (same head, nav, footer, branding),
//   photos grouped by service, with service + category filters and a lightbox
// - adds a "Photos from our work" block to each matching service page
// - adds "Photo Gallery" to the Resources menu and footer on every page
// - adds /gallery and the service-page photos to sitemap.xml as image entries
// Real photographs only. Titles, alt text and captions come from gallery.json as supplied;
// nothing here adds project names, locations, dates or repair outcomes.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';

const DIST = path.resolve('dist');
const SITE = 'https://www.umairagroup.com';
const IMG_URL = '/img/gallery/';
const SRC_IMG = path.resolve('gallery/img');
const TODAY = new Date().toISOString().slice(0, 10);
// merge by id / filename: the first entry wins, later duplicates are skipped
const items = [];
{
  const seen = new Set();
  for (const it of JSON.parse(fs.readFileSync('gallery/gallery.json', 'utf8'))) {
    if (seen.has(it.id) || seen.has(it.filename)) { console.warn(`gallery: duplicate skipped: ${it.id}`); continue; }
    seen.add(it.id); seen.add(it.filename); items.push(it);
  }
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const t = (en, bm) => (en === bm ? esc(en) : `<span class="en">${esc(en)}</span><span class="bm" lang="ms">${esc(bm)}</span>`);
const slugify = (s) => s.toLowerCase().replace(/&/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Service groups (site division order). Each photo category belongs to one service;
// "page" is the service page that gets a photo block (null = no page of its own).
const SERVICES = [
  { slug: 'marine-offshore', en: 'Marine & Offshore Engineering', bm: 'Kejuruteraan Marin & Luar Pesisir', href: '/services/marine-offshore', page: '/services/marine-offshore',
    cats: [['Marine Automation', 'Automasi Marin'], ['Boiler Automation', 'Automasi Boiler'], ['Engine Diagnostics', 'Diagnostik Enjin'], ['Marine Engineering', 'Kejuruteraan Marin']] },
  { slug: 'plc-automation', en: 'Industrial Automation & PLC Systems', bm: 'Automasi Industri & Sistem PLC', href: '/services/plc-automation', page: '/services/plc-automation',
    cats: [['PLC & Automation', 'PLC & Automasi'], ['Industrial Automation', 'Automasi Industri']] },
  { slug: 'electrical-instrumentation', en: 'Electrical & Instrumentation', bm: 'Elektrik & Instrumentasi', href: '/services/electrical-instrumentation', page: '/services/electrical-instrumentation',
    cats: [['Instrumentation', 'Instrumentasi'], ['Electrical & Instrumentation', 'Elektrik & Instrumentasi']] },
  { slug: 'motor-rewinding-rotating-equipment', en: 'Motor Rewinding & Rotating Equipment', bm: 'Rewinding Motor & Peralatan Berputar', href: '/services/motor-alternator-rewinding', page: '/services/motor-alternator-rewinding',
    cats: [['Motor Rewinding', 'Rewinding Motor'], ['Rotating Equipment', 'Peralatan Berputar']] },
  { slug: 'condition-monitoring', en: 'Condition Monitoring & Reliability', bm: 'Pemantauan Keadaan & Kebolehpercayaan', href: '/services/condition-monitoring', page: '/services/condition-monitoring',
    cats: [['Condition Monitoring', 'Pemantauan Keadaan']] },
  { slug: 'electronic-repair', en: 'Electronic Repair Services', bm: 'Servis Pembaikan Elektronik', href: '/electronic-repair', page: '/electronic-repair',
    cats: [['Electronic Repair', 'Pembaikan Elektronik']] },
  { slug: 'technical-training', en: 'Technical Training', bm: 'Latihan Teknikal', href: '/training', page: '/training',
    cats: [['Technical Training', 'Latihan Teknikal']] },
];
const CAT = {};
for (const s of SERVICES) for (const [key, bm] of s.cats) CAT[key] = { key, bm, slug: slugify(key), svc: s };
for (const it of items) {
  if (!CAT[it.category]) throw new Error(`gallery: category "${it.category}" (${it.id}) is not mapped to a service in gallery.mjs`);
  it.svc = CAT[it.category].svc;
}

// ---------- 1. images ----------
// Downloaded from github.com/shahrizalshahdan/ug-website-assets (pinned commit), SHA-1 checked,
// same pattern as fetch-assets.mjs. The build fails if any file is missing or changed.
const COMMIT = '1eff5a41f14268c194e60795ed5fa8656fd883ff';
const BASE = `https://raw.githubusercontent.com/shahrizalshahdan/ug-website-assets/${COMMIT}/img/gallery/`;
const FILES = {
  "alfons-haar-fuel-system-pressure-instrumentation-480w.webp": "7f92a40328abce3d11609fac095cfa1e0bec1cb4",
  "alfons-haar-fuel-system-pressure-instrumentation-960w.webp": "cc29463e5fafd72aebfeeb950a4235249dc43886",
  "alfons-haar-fuel-system-pressure-instrumentation.webp": "eb0d7ad98843c5bcbc048aacf2bbab1c11d90147",
  "automotive-ecu-repair-practical-training-480w.webp": "66cbdf0ab9bce0023d9bf30f37cf5e25c79d9be2",
  "automotive-ecu-repair-practical-training-960w.webp": "99d78aadd4b654d8dca85f63fa6ba8ce04d6716b",
  "automotive-ecu-repair-practical-training.webp": "73e3a38b3c7c02f96d884a1ccd21b9a7283d7621",
  "converteam-advanced-micro-controller-automation-panel-480w.webp": "ade5d4e785ac52f58ca8cf7e42ad4933d8ca7fcc",
  "converteam-advanced-micro-controller-automation-panel-960w.webp": "b1cdd14a39ae83ede8ed17ed54b50a825b84463c",
  "converteam-advanced-micro-controller-automation-panel.webp": "425218327bfb326370e1935c7a6ae3a607bb9e7c",
  "diesel-engine-fuel-injection-governor-480w.webp": "34956ecfbba15ac1eb3a928bdae84a4b650a9df1",
  "diesel-engine-fuel-injection-governor-960w.webp": "2ac526635060b348a401506197120eafee28162b",
  "diesel-engine-fuel-injection-governor.webp": "e1fc74e169f248af099b1ef5269e569e27f3a2ba",
  "ecu-electronic-module-workshop-diagnostics-480w.webp": "13f587083c6ec92b938e55363d939472ac0f4389",
  "ecu-electronic-module-workshop-diagnostics-960w.webp": "f9f796a3e5fa1443264ff57de17d416b3621ae00",
  "ecu-electronic-module-workshop-diagnostics.webp": "9dd85535113f0af4a88f9eab4ce9f861037a4ee4",
  "electronic-control-pcb-component-inspection-480w.webp": "127b908f177fd806d360bf7f76a4621f960f8f82",
  "electronic-control-pcb-component-inspection-960w.webp": "503d3c99715f1e186195113b0d0d27f935bf6514",
  "electronic-control-pcb-component-inspection.webp": "cf29ab8b4293ac992bb234ce7fae9733514590cc",
  "electronic-display-hmi-bench-inspection-480w.webp": "477ed3a35c0b0859b0be47b718d4bbaf54128372",
  "electronic-display-hmi-bench-inspection-960w.webp": "f2e67bdca61faf2044b7f80eeddd5dd7349f80e6",
  "electronic-display-hmi-bench-inspection.webp": "549ada7e8a4fabeb29cefbc80de1da7a45fe3944",
  "electronic-pcb-functional-bench-testing-480w.webp": "3dd545ce52fcc1d81bdfb789ea36a510ddbce42b",
  "electronic-pcb-functional-bench-testing-960w.webp": "060e43243542efae21ff5edc713bd53152a4b8c7",
  "electronic-pcb-functional-bench-testing.webp": "3311bddbcac7fc243823b6bb0ab05a44f70ebf79",
  "engine-ecu-connector-inspection-480w.webp": "ec22f98a255f700cd1d3fcc29bde295944cc8dff",
  "engine-ecu-connector-inspection-960w.webp": "a99bf07d251e5c93c0e0a7670578cfec457c63b5",
  "engine-ecu-connector-inspection.webp": "4586d5a3a571da33ce046eb7640b363c4dba5907",
  "engine-speed-relay-control-module-480w.webp": "fd95ac405f46c7bd0b42a29996ef101afb6be6cb",
  "engine-speed-relay-control-module-960w.webp": "67f584f4f663eafd5cda66845e5a810111f5d0c4",
  "engine-speed-relay-control-module.webp": "8e7bb0d250fa78b7cd87ccce81b4ea9225713bdf",
  "man-alphatronic-2000-marine-propulsion-control-480w.webp": "25ae01e7ae2133b8617ecb7bea93c7f8b102839c",
  "man-alphatronic-2000-marine-propulsion-control-960w.webp": "2cd19006e8bf2584054167d7e0a18bba80a99d08",
  "man-alphatronic-2000-marine-propulsion-control.webp": "ad0d9f373c44658724e86af4d03c7159c526457c",
  "mitsubishi-melsec-fx3ga-60mt-plc-480w.webp": "486577814717d2c4f7f6253227974fe314466773",
  "mitsubishi-melsec-fx3ga-60mt-plc-960w.webp": "1c2e9d2fe3e308ce2233423f99425dfc198de255",
  "mitsubishi-melsec-fx3ga-60mt-plc.webp": "f557462f95c696d9f2e15aab8820edeabe94f97a",
  "neptronic-tt380-actuator-electronic-board-480w.webp": "fe364bc03a0ff7d9e4bf439fdf4d3b623a8cbb34",
  "neptronic-tt380-actuator-electronic-board-960w.webp": "0b77f3ef75f29c7413e01a9d4487c61e457030ae",
  "neptronic-tt380-actuator-electronic-board.webp": "fae1c2c9c1a9b712050f1eb882cc48fc036ea8fa",
  "neptronic-tt380-actuator-pcb-capacitor-bank-480w.webp": "767b5f856d4b2bde3b66b3ea495526a6bb3a2e06",
  "neptronic-tt380-actuator-pcb-capacitor-bank-960w.webp": "f9b2f565213c2a2fd6b22424adb54d1d6b3299f4",
  "neptronic-tt380-actuator-pcb-capacitor-bank.webp": "ac05daf3e9a1e2a41b1183882b815d1b433ee050",
  "omicron-electrical-analyzer-testing-480w.webp": "20344310630e96410ab3effb7b6998d7f6ae00c3",
  "omicron-electrical-analyzer-testing-960w.webp": "87b75e9b55522ae7031b93cec4986441e70ce4c3",
  "omicron-electrical-analyzer-testing.webp": "1793104615b89f952e85b01564fbd5bad4f1b4b5",
  "port-crane-industrial-control-cabinet-480w.webp": "fabac21e185044af3fc2668ff43d1683ab598f7c",
  "port-crane-industrial-control-cabinet.webp": "c4c68decc3aacf34b88c9f9edd894d471f6123d9",
  "siemens-industrial-drive-control-panel-480w.webp": "8a54a543d21a17c2dc881e7fff7ff26f5b2f3bde",
  "siemens-industrial-drive-control-panel.webp": "20accca34c1c5ec8ae837e8d064c6b6626c0fb59",
  "siemens-plc-industrial-automation-panel-480w.webp": "b53fec5d700de71962547fb996b10fff3c33f378",
  "siemens-plc-industrial-automation-panel.webp": "a6d6387e66e7a85f63ad3dde00fb8ac2a1184ee7",
  "steyr-marine-diesel-engine-480w.webp": "f1b998fc9b29c9e988eaaa242c98b1ee60a9275a",
  "steyr-marine-diesel-engine-960w.webp": "a8271c11de23353b4d9f9dd209e524e3b57dbad1",
  "steyr-marine-diesel-engine.webp": "821ddb905efbebc0b8511562dd63106ad716f985",
  "steyr-marine-engine-valvetrain-timing-belt-480w.webp": "7aa9fd7ccc35890cb36f5e83e6f961a2da9db021",
  "steyr-marine-engine-valvetrain-timing-belt-960w.webp": "9ca96cdf1e40bb72dbdc08898e5ed154980849fe",
  "steyr-marine-engine-valvetrain-timing-belt.webp": "0e13b3e03cfb354cd3c6ec77247f904f3f0c353f",
  "ug-boiler-burner-lance-inspection-480w.webp": "8a331f5d77ac4b2716bb90583de6e9d663f340df",
  "ug-boiler-burner-lance-inspection-960w.webp": "b191d8fee667b6ec0abe1fdd11e7684d736431bc",
  "ug-boiler-burner-lance-inspection.webp": "38f00ea87b13fc5c9d84ff5da3bcb797ef1a5fae",
  "ug-bridge-control-console-technical-inspection-480w.webp": "e3476cfb30525e3b8f957726332225eb7dab2aee",
  "ug-bridge-control-console-technical-inspection-960w.webp": "06846feefadc5492977d3f473380bfa2b9d38c39",
  "ug-bridge-control-console-technical-inspection.webp": "beeaadbc340b48e0ec7798e253e371d121cba91d",
  "ug-control-cabinet-diagnostic-equipment-480w.webp": "bded390fcc74c03cbac68fb6f164d5b6725373af",
  "ug-control-cabinet-diagnostic-equipment-960w.webp": "a59ae8e82be2e2a2c8f5394bcd3edc186c561a6a",
  "ug-control-cabinet-diagnostic-equipment.webp": "167e7511541f0e00cb8b320fd414f432a68cb23d",
  "ug-daihatsu-mdp-rev-engine-speed-switches-480w.webp": "580e6631cf0d542a3976e4ad718628bfe99cb499",
  "ug-daihatsu-mdp-rev-engine-speed-switches-960w.webp": "62f222c5749166af168887efe68fad73a11f02e5",
  "ug-daihatsu-mdp-rev-engine-speed-switches.webp": "4a50f803d5614a2d52dfb9dafa53945670ace9d7",
  "ug-deutz-and-wachendorff-monitoring-panel-480w.webp": "620227af805ff06281c6930cd19045750a89620f",
  "ug-deutz-and-wachendorff-monitoring-panel-960w.webp": "11b38768f254998f568e6b8923d8474f451c4a4a",
  "ug-deutz-and-wachendorff-monitoring-panel.webp": "6758abd5a94d2c8cfdae3e526e42e80903196f21",
  "ug-deutz-diesel-engine-inspection-480w.webp": "79a55e7421b3e10a9f1e5f470eb25947cf5a9bf9",
  "ug-deutz-diesel-engine-inspection-960w.webp": "d9bfdc750606341ea1e4b7a2b7d969490b14f3ad",
  "ug-deutz-diesel-engine-inspection.webp": "81f370e313e273047307d0d2b850da253389a495",
  "ug-digital-alarm-and-monitoring-panel-480w.webp": "52cb2f62f018679e67f6be5bc78012e26ff39668",
  "ug-digital-alarm-and-monitoring-panel-960w.webp": "70d7fc31c7e06f5de76ba82ae6af03380a5086ab",
  "ug-digital-alarm-and-monitoring-panel.webp": "ba8a3bcc9cd881aefc4e074aade43c67d46afe07",
  "ug-digital-control-and-monitoring-module-480w.webp": "8aaa92f3c9e1bf9b3462abcf480fc0e6394d7320",
  "ug-digital-control-and-monitoring-module-960w.webp": "311360a64fcec0cb6c927dfba3b9f2610f39548d",
  "ug-digital-control-and-monitoring-module.webp": "58263a5e002f3298f92da8012fce362a886b7d15",
  "ug-digital-machinery-monitoring-controller-480w.webp": "8445da794efa8bcb839961f69953c8b866c8a8c6",
  "ug-digital-machinery-monitoring-controller-960w.webp": "971b40b71721e6e3fdbda969575105312a60fed0",
  "ug-digital-machinery-monitoring-controller.webp": "2ef9b5ab0a7e932903a096a8d597edb5628a8fa8",
  "ug-dstj3000-24-vdc-4-20-ma-transmitter-480w.webp": "7fc8f86fc0a393a3c00373d36e9ffd64a49802e6",
  "ug-dstj3000-24-vdc-4-20-ma-transmitter-960w.webp": "de73c2515d9c4c4763ee2f5e30fc80f785fc2863",
  "ug-dstj3000-24-vdc-4-20-ma-transmitter.webp": "09a1e403e5cbf377448602d792b8ec6ef71f5225",
  "ug-electric-motor-stator-coil-work-480w.webp": "3f9a357c8a8bea5871ddf54d41b248527a2eba81",
  "ug-electric-motor-stator-coil-work-960w.webp": "f7e14d196105d4e744fec9bde7f8727463b65abc",
  "ug-electric-motor-stator-coil-work.webp": "62c24a924378784868f32640af331208c20631ef",
  "ug-electric-motor-stator-winding-inspection-480w.webp": "13e9d7ba22dcd6d9ab22338bb256ed1fd40884ef",
  "ug-electric-motor-stator-winding-inspection-960w.webp": "124c32722da987b15830877d6bf398dc65db8522",
  "ug-electric-motor-stator-winding-inspection.webp": "375477dab6cf5d8fe61bd3e77d40fdbbfdf85ade",
  "ug-electrical-control-cabinet-technical-inspection-480w.webp": "58dd43ecaee61872c4bc90db393083ca1a384552",
  "ug-electrical-control-cabinet-technical-inspection-960w.webp": "12533bbb20101273e4e8a5514b92defb35e3f0dd",
  "ug-electrical-control-cabinet-technical-inspection.webp": "161ca9314ab16d3896d57b0e304e4ea3f6638c4d",
  "ug-electrical-switchboard-inspection-480w.webp": "d36eefd50a4cc2ae83084c12929017e3adcf906a",
  "ug-electrical-switchboard-inspection-960w.webp": "f85a27a05e2562bc87c1ba46f50d715285f18076",
  "ug-electrical-switchboard-inspection.webp": "0f604acd7ee36e7358f98bf7f147da30f925aea3",
  "ug-electronic-circuit-board-inspection-in-control-cabinet-480w.webp": "63bec6a7721f7695fde79de6f8c6d48c0ea86d31",
  "ug-electronic-circuit-board-inspection-in-control-cabinet-960w.webp": "728064284ac5ec0458674b9b189b210c1619008e",
  "ug-electronic-circuit-board-inspection-in-control-cabinet.webp": "e25671b94a8b59f5cbf36fb315dfd7f59bce7e70",
  "ug-electronic-control-module-circuit-board-480w.webp": "36732985dbd0cdd88b13a65577d0411b3412e52e",
  "ug-electronic-control-module-circuit-board-960w.webp": "f99e3ba652e4066f1755847a85048dfb5ce11444",
  "ug-electronic-control-module-circuit-board.webp": "9ee8234023b6a96ad9d707e22ed7fd172ec843d3",
  "ug-engine-electrical-diagnostic-setup-480w.webp": "d3a2e55b184a08119bc7868cd64268c2c38fb7f0",
  "ug-engine-electrical-diagnostic-setup-960w.webp": "d963da3e7262648bd132a415bf4fff50a8b674bd",
  "ug-engine-electrical-diagnostic-setup.webp": "db1c80d1bf743d2895aa4bb8f8564633b2e93ed0",
  "ug-engine-room-electrical-troubleshooting-480w.webp": "ad9762c2287e2cb88a4cf9dceeaa4edb1989d384",
  "ug-engine-room-electrical-troubleshooting-960w.webp": "f8ccee198978e77ea8996c9ceefa3209f63a2ad6",
  "ug-engine-room-electrical-troubleshooting.webp": "6e071f4d6080b74fd00527852bc3f2f1bd694b6b",
  "ug-engineering-team-inspecting-control-cabinet-480w.webp": "8f8c8faf87d2b3925bdd678d7deecfa93be48694",
  "ug-engineering-team-inspecting-control-cabinet-960w.webp": "db0de3c3abd8be925022ae16955fb0be4b69f19b",
  "ug-engineering-team-inspecting-control-cabinet.webp": "7ee828e2df4585164a349ea97f84c49631966952",
  "ug-field-engineering-team-at-machinery-site-480w.webp": "a1a0a02b0fd50e80aa87ca372d891e8b008d92d6",
  "ug-field-engineering-team-at-machinery-site-960w.webp": "694c7bbab87b8b0e0307051aa7f9760185cb2274",
  "ug-field-engineering-team-at-machinery-site.webp": "054fddf3bd72bd4f6ebf0031d510c13fd125d1c7",
  "ug-helmholz-can-300-pro-communication-module-480w.webp": "a9092a2f0369bbbed6d999392cfcc54bfc4350ad",
  "ug-helmholz-can-300-pro-communication-module-960w.webp": "2be182e2ffb6339fb3d4f82138ebb519320b3b2f",
  "ug-helmholz-can-300-pro-communication-module.webp": "bb821425c9a441e4fb87917a23c96be0d9bc2db4",
  "ug-hrp-au-12m-alarm-annunciator-480w.webp": "50b10cccaaa83cd03b64a1bba53e89ce8774aeb3",
  "ug-hrp-au-12m-alarm-annunciator-960w.webp": "f13b8dfae99bfd6901d37fc7d52d56ffb5b74adf",
  "ug-hrp-au-12m-alarm-annunciator.webp": "28bebce385080e0aafff6c22e3f6ba7e83b0e515",
  "ug-industrial-field-instrument-inspection-480w.webp": "128da094268b6decaa25a564cc5558dbc08d9254",
  "ug-industrial-field-instrument-inspection-960w.webp": "2d29c5d169f685ae99edffe7880379cf73b03ca6",
  "ug-industrial-field-instrument-inspection.webp": "91335b64f47765bf3fe89006853748ecc2d62641",
  "ug-industrial-rotating-machinery-installation-480w.webp": "48498ea524005497f3100d25bb12f27a3b798e4a",
  "ug-industrial-rotating-machinery-installation-960w.webp": "8ca19c71dd5c93a3ba6e762407e2169152b30a39",
  "ug-industrial-rotating-machinery-installation.webp": "0ae68746ae01ec12f406f1aeff12d1e7af7b05d1",
  "ug-laptop-based-measurement-data-analysis-480w.webp": "b435e0efc8f939e3e16cbd1621443e663fe5c925",
  "ug-laptop-based-measurement-data-analysis-960w.webp": "ee819fffc83d68e4bd58e91e2cd3a3738c3aae74",
  "ug-laptop-based-measurement-data-analysis.webp": "ecaf90178b99c73295a2a51cd40f194ef598374f",
  "ug-large-rotating-machine-technical-inspection-480w.webp": "87c8d094db734ccd2acc4ddd26a61d8ac7008686",
  "ug-large-rotating-machine-technical-inspection-960w.webp": "c3ece22a6b254b84249615abe57ba739b228b74b",
  "ug-large-rotating-machine-technical-inspection.webp": "79a1bd3e7b5f43944f89b76058adbe66b57d812b",
  "ug-machinery-measurement-waveform-analysis-480w.webp": "46542dfa4218b78a9843dec7e5b56654f7c33af9",
  "ug-machinery-measurement-waveform-analysis-960w.webp": "5bf01f7c15ad8eebcba979f51cba09a363abc8e7",
  "ug-machinery-measurement-waveform-analysis.webp": "670dc6f780b0925b5cbbf3ae3439b6400569bf2b",
  "ug-marine-boiler-burner-management-panel-480w.webp": "19ec73ec3540cd901ac3bfbc074e8bc0c7db8e9d",
  "ug-marine-boiler-burner-management-panel-960w.webp": "7de183d36232b674740da9c317d3d61b17f372f4",
  "ug-marine-boiler-burner-management-panel.webp": "639286865d588ffa64d01d775a72f5cf3e9f9490",
  "ug-marine-diesel-engine-inspection-480w.webp": "ba65442056632f7d6f32f71a7f2a2bf4fa781fb5",
  "ug-marine-diesel-engine-inspection-960w.webp": "c0ca6650e4a4611ed569a6d51dc4ec51765e31b8",
  "ug-marine-diesel-engine-inspection.webp": "b948a4979a51c970ab65dc7ad6e549393e5bca1d",
  "ug-marine-engine-room-machinery-480w.webp": "a72d6fcf04e73255ea607e95d01863178e60ecc3",
  "ug-marine-engine-room-machinery-960w.webp": "da641015bf585915563ab718c2969a5e2df279a6",
  "ug-marine-engine-room-machinery.webp": "e72aadb276c69f9a326d5fa41e2ba4a84b09ad76",
  "ug-marine-engine-technical-assessment-480w.webp": "af09e1db2e59dec75876fb90f593b5ce9e432321",
  "ug-marine-engine-technical-assessment-960w.webp": "65fb1c389dbf3973fbbe0e920c521a110b381cdd",
  "ug-marine-engine-technical-assessment.webp": "4c7307562eb3882a60a062f0d7c2f7a1ba2608d0",
  "ug-marine-fire-alarm-panel-loop-fault-display-480w.webp": "f5fc064c2a294084997f5571c5c41d22df6eca8b",
  "ug-marine-fire-alarm-panel-loop-fault-display-960w.webp": "7512050d080b0b60394da983c6510cbce9c8d3af",
  "ug-marine-fire-alarm-panel-loop-fault-display.webp": "11e635d5d675ce40d86530b6932e91fc1c21c1ef",
  "ug-mitsubishi-marine-boiler-control-panel-480w.webp": "6e4c6f29363befc33c2d52b2074687817bfd5ef7",
  "ug-mitsubishi-marine-boiler-control-panel-960w.webp": "845fdac8296a1052eba3fe2210f68fab9f4c5e8e",
  "ug-mitsubishi-marine-boiler-control-panel.webp": "591dc545d2211684aebfddd985578bb8d734aaa6",
  "ug-modular-electronic-control-equipment-480w.webp": "af728097e3ad01b457e1a08f7e79216569a3e801",
  "ug-modular-electronic-control-equipment-960w.webp": "db0a2f2e41a03a10095e270b57a8da912e70ba95",
  "ug-modular-electronic-control-equipment.webp": "b34cd85f106be55fabc45551b021135da84c7505",
  "ug-omron-cs-series-plc-and-communication-modules-480w.webp": "cd81063a38f9aab9ca341d6573bcd7ad38faa224",
  "ug-omron-cs-series-plc-and-communication-modules-960w.webp": "327a2ff11e9725e6a1a7ab658717269cd98b03a5",
  "ug-omron-cs-series-plc-and-communication-modules.webp": "55b8280ba00f0561143265f7d67802c683949b38",
  "ug-omron-pro27-plc-programming-console-480w.webp": "fcaf668eb4e9ab774bc250fcba091440c47abab9",
  "ug-omron-pro27-plc-programming-console-960w.webp": "8bf1492df66b2af3c9242e90c0c5b33c7283026e",
  "ug-omron-pro27-plc-programming-console.webp": "ee4b8fd5580c4d3c46fe4041f1f325a9efae511a",
  "ug-onboard-boiler-control-cabinet-inspection-480w.webp": "3e7954ff8e3a13600b89e83aafbd0ef03bea9dbf",
  "ug-onboard-boiler-control-cabinet-inspection-960w.webp": "70b764c1486b96845b642a880b02185c32c228b0",
  "ug-onboard-boiler-control-cabinet-inspection.webp": "82152f62c466164a8ed7ff550e71fdcb0f5b38af",
  "ug-onboard-engine-diagnostic-equipment-480w.webp": "63b82631988366869fed654fd89299dd71a69d91",
  "ug-onboard-engine-diagnostic-equipment-960w.webp": "84768f7e2aa0e6cd149bc76df846a1ecb5d83ec0",
  "ug-onboard-engine-diagnostic-equipment.webp": "fc81f61d82288c5ff45c44b1284dd1292b41d54a",
  "ug-onboard-instrumentation-inspection-480w.webp": "fde2f8a98c8a188ad3814b4820aa215048fe9093",
  "ug-onboard-instrumentation-inspection-960w.webp": "0113f3df8b23d4c352be5c2cac5563893204468f",
  "ug-onboard-instrumentation-inspection.webp": "232ea039df7b5812792320fa0002d2b71ac2fa41",
  "ug-onboard-machinery-inspection-by-technician-480w.webp": "ddc06d2ecb098095296d4a86181643afd303d89d",
  "ug-onboard-machinery-inspection-by-technician-960w.webp": "69030fedec2f5ceeb0a167d8bd06a937b6b26d1d",
  "ug-onboard-machinery-inspection-by-technician.webp": "d4d5b6e4f3386bf460b7a6949cc244a2c498f0a1",
  "ug-onboard-machinery-technical-inspection-480w.webp": "b71877259c9c349bfcd6f05a2c80827f87ae26d9",
  "ug-onboard-machinery-technical-inspection-960w.webp": "1f3a846d1083ce09b7c8a9147a009f4e062c794b",
  "ug-onboard-machinery-technical-inspection.webp": "a2bd98bf021c4e499ae2e05cc190840f78939c8d",
  "ug-oscilloscope-signal-waveform-measurement-480w.webp": "8cba92e14e90b81540b826c8e70f15df8bd395fe",
  "ug-oscilloscope-signal-waveform-measurement-960w.webp": "e98ca28752ae3af20a44d215d4436cbc28dba043",
  "ug-oscilloscope-signal-waveform-measurement.webp": "0585c00620e08df79e82ecbe0b3a632b421a6cb1",
  "ug-siemens-compressor-control-panel-480w.webp": "98e5b6a0aaa3748fb9e7ef4fd3f0750ce4b24334",
  "ug-siemens-compressor-control-panel-960w.webp": "5520706666824cbc7569672bace33df8ecd949bc",
  "ug-siemens-compressor-control-panel.webp": "2894f292f3b8b7d7ba18d1bdf4dd3a13937792db",
  "ug-siemens-simatic-touch-hmi-480w.webp": "2b18ebcdfd3c4142999694a8b7433221b3b69dfc",
  "ug-siemens-simatic-touch-hmi-960w.webp": "3114d2781f79867157749d2e05831398826e6f7e",
  "ug-siemens-simatic-touch-hmi.webp": "51cf31a242998076b149916c4b876fafb4994a53",
  "ug-thermal-imaging-of-machinery-480w.webp": "10c01cb451bb7665cc7cee5d1eba4d6e8ec993dc",
  "ug-thermal-imaging-of-machinery-960w.webp": "b9beec8f0a64ffad468386de024a1dff75408683",
  "ug-thermal-imaging-of-machinery.webp": "afa2ee9a07870ddd3e81b4511cc4d0c067542aff",
  "ug-vessel-bridge-control-consoles-480w.webp": "fe3891ed49b61d2e3039381bd81f59fb4e70cb55",
  "ug-vessel-bridge-control-consoles-960w.webp": "2de6488ea600deb21e6b84d4dc73f8df3a238cf1",
  "ug-vessel-bridge-control-consoles.webp": "2b12f4f6e026b6a47d6878ac2363e09f7a4aef5a",
  "ug-woodward-engine-governor-control-unit-480w.webp": "6788f2382d070621143499479244c621d2ee85ab",
  "ug-woodward-engine-governor-control-unit-960w.webp": "2386338c026fb8197bf2ffd4689c28145e4fb931",
  "ug-woodward-engine-governor-control-unit.webp": "f19fcd13ea7953d3549937da8e0e009449380ef2"
};
fs.mkdirSync(SRC_IMG, { recursive: true });
const queue = Object.entries(FILES).filter(([name, sha]) => {
  const p = path.join(SRC_IMG, name);
  return !(fs.existsSync(p) && createHash('sha1').update(fs.readFileSync(p)).digest('hex') === sha);
});
async function fetchOne([name, sha]) {
  let buf;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(BASE + name);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      buf = Buffer.from(await res.arrayBuffer());
      break;
    } catch (e) {
      if (attempt === 3) throw new Error(`gallery: ${name}: ${e.message}`);
      await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
  }
  const got = createHash('sha1').update(buf).digest('hex');
  if (got !== sha) throw new Error(`gallery: ${name}: SHA-1 mismatch (${got})`);
  fs.writeFileSync(path.join(SRC_IMG, name), buf);
}
for (let i = 0; i < queue.length; i += 8) await Promise.all(queue.slice(i, i + 8).map(fetchOne));
const OUT_IMG = path.join(DIST, 'img', 'gallery');
fs.mkdirSync(OUT_IMG, { recursive: true });
for (const f of Object.keys(FILES)) fs.copyFileSync(path.join(SRC_IMG, f), path.join(OUT_IMG, f));
for (const it of items) {
  if (!fs.existsSync(path.join(SRC_IMG, it.filename))) throw new Error(`gallery: missing image ${it.filename}`);
  const base = it.filename.replace(/\.webp$/, '');
  it.variants = [480, 960].filter((w) => w < it.width && fs.existsSync(path.join(SRC_IMG, `${base}-${w}w.webp`)))
    .map((w) => ({ url: `${IMG_URL}${base}-${w}w.webp`, w }));
  it.variants.push({ url: IMG_URL + it.filename, w: it.width });
  it.url = IMG_URL + it.filename;
  it.mid = (it.variants.find((v) => v.w === 960) || it.variants[it.variants.length - 1]).url;
  it.srcset = it.variants.map((v) => `${v.url} ${v.w}w`).join(', ');
}

// ---------- helpers for built pages ----------
function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}
function pageFile(name) {
  const a = path.join(DIST, `${name}.html`), b = path.join(DIST, name, 'index.html');
  if (fs.existsSync(a)) return { file: a, out: path.join(DIST, 'gallery.html') };
  if (fs.existsSync(b)) return { file: b, out: path.join(DIST, 'gallery', 'index.html') };
  throw new Error(`gallery: cannot find built page "${name}"`);
}
const NAV_LI = '<li><a href="/gallery"><span class="en">Photo Gallery</span><span class="bm" lang="ms">Galeri Foto</span></a></li>';
function addMenuLinks(html) {
  if (html.includes('href="/gallery"')) return html;
  // after every "Projects & Case Studies" list item (Resources menu + footer)
  return html.replace(/(<li><a href="\/projects"(?: aria-current="page")?>[\s\S]*?<\/a><\/li>)/g, `$1${NAV_LI}`);
}
// switches alt text to Bahasa Malaysia (data-alt-ms) when the BM language is on
const ALT_JS = `<script>(function(){var h=document.documentElement;function a(){var m=h.classList.contains('ms');document.querySelectorAll('img[data-alt-ms]').forEach(function(i){if(!i.dataset.altEn)i.dataset.altEn=i.alt;i.alt=m?i.dataset.altMs:i.dataset.altEn})}new MutationObserver(a).observe(h,{attributes:true,attributeFilter:['class']});a()})();</script>`;

// ---------- 2. gallery page ----------
const tpl = pageFile('projects');
let html = addMenuLinks(fs.readFileSync(tpl.file, 'utf8'));

const TITLE = 'Photo Gallery | Umaira Group Engineering';
const DESC = 'Real photos: marine automation, boiler and engine diagnostics, PLC panels, instrumentation, motor rewinding and electronic repair. Umaira Group, Malaysia.';
const URL = `${SITE}/gallery`;
const OG = items.find((it) => it.id === 'ug-woodward-engine-governor-control-unit') || items[0];
const setMeta = (h, attr, name, val) => h.replace(new RegExp(`(<meta ${attr}="${name}" content=")[^"]*(")`), `$1${esc(val)}$2`);
html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(TITLE)}</title>`);
html = setMeta(html, 'name', 'description', DESC);
html = setMeta(html, 'property', 'og:title', TITLE);
html = setMeta(html, 'property', 'og:description', DESC);
html = setMeta(html, 'property', 'og:url', URL);
html = setMeta(html, 'property', 'og:image', SITE + OG.url);
html = setMeta(html, 'property', 'og:image:width', String(OG.width));
html = setMeta(html, 'property', 'og:image:height', String(OG.height));
html = setMeta(html, 'property', 'og:image:alt', OG.en.alt);
html = setMeta(html, 'name', 'twitter:title', TITLE);
html = setMeta(html, 'name', 'twitter:description', DESC);
html = setMeta(html, 'name', 'twitter:image', SITE + OG.url);
html = html.replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${URL}$2`);
// current page in the menu
html = html.replace('<a href="/projects" aria-current="page">', '<a href="/projects">')
  .replace('<a href="/gallery">', '<a href="/gallery" aria-current="page">');

// structured data: breadcrumb + ImageGallery (Google image metadata: creator, credit, copyright, licence page)
const imageObject = (it, orgId, pageUrl) => ({
  '@type': 'ImageObject', contentUrl: SITE + it.url, url: pageUrl, thumbnailUrl: SITE + it.variants[0].url,
  name: it.en.title, caption: it.en.caption, description: it.en.alt, width: it.width, height: it.height,
  encodingFormat: 'image/webp', inLanguage: 'en', keywords: it.category,
  about: { '@type': 'Service', name: it.svc.en, url: SITE + it.svc.href },
  ...(orgId ? { creator: { '@id': orgId }, copyrightHolder: { '@id': orgId } } : {}),
  creditText: 'Umaira Group', copyrightNotice: '© Umaira Syahmi Resources Group Sdn Bhd', acquireLicensePage: `${SITE}/contact`,
});
function addJsonLd(h, fn) {
  return h.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/, (m, json) => {
    let data;
    try { data = JSON.parse(json); } catch { return m; }
    const graph = Array.isArray(data['@graph']) ? data['@graph'] : [data];
    const orgId = (graph.find((g) => g['@type'] === 'Organization') || {})['@id'];
    const next = fn(graph, orgId);
    const out = Array.isArray(data['@graph']) ? { ...data, '@graph': next } : { '@context': 'https://schema.org', '@graph': next };
    return `<script type="application/ld+json">${JSON.stringify(out).replace(/</g, '\\u003c')}</script>`;
  });
}
html = addJsonLd(html, (graph, orgId) => {
  const crumbs = { '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
    { '@type': 'ListItem', position: 2, name: 'Photo Gallery', item: URL } ] };
  const gallery = {
    '@type': 'ImageGallery', '@id': `${URL}#gallery`, url: URL, name: 'Photo Gallery', description: DESC, inLanguage: ['en', 'ms'],
    ...(orgId ? { publisher: { '@id': orgId } } : {}),
    image: items.map((it) => imageObject(it, orgId, `${URL}#${it.id}`)),
  };
  return graph.filter((g) => g['@type'] !== 'BreadcrumbList').concat(crumbs, gallery);
});

// main content
const SIZES = '(max-width:380px) calc(100vw - 36px), (max-width:640px) calc(50vw - 24px), (max-width:980px) 30vw, 280px';
let n = 0;
const figure = (it) => {
  const i = n++;
  const eager = i < 4;
  const c = CAT[it.category];
  return `<figure class="gitem" id="${esc(it.id)}"><a class="gl" href="${esc(it.url)}" data-w="${it.width}" data-h="${it.height}">`
    + `<img src="${esc(it.mid)}" srcset="${esc(it.srcset)}" sizes="${SIZES}" width="${it.width}" height="${it.height}" alt="${esc(it.en.alt)}" data-alt-ms="${esc(it.ms.alt)}"`
    + (eager ? (i === 0 ? ' fetchpriority="high"' : '') : ' loading="lazy"') + ' decoding="async">'
    + `<span class="vh"><span class="en">Open larger image</span><span class="bm" lang="ms">Buka imej lebih besar</span></span></a>`
    + `<figcaption><span class="gtag">${t(c.key, c.bm)}</span><b class="gt">${t(it.en.title, it.ms.title)}</b><span class="gc">${t(it.en.caption, it.ms.caption)}</span></figcaption></figure>`;
};
const usedSvc = SERVICES.filter((s) => items.some((it) => it.svc === s));
const catsOf = (s) => s.cats.map(([k]) => CAT[k]).filter((c) => items.some((it) => it.category === c.key));
const countSvc = (s) => items.filter((it) => it.svc === s).length;
const countCat = (c) => items.filter((it) => it.category === c.key).length;
const filters = [`<button type="button" data-svc="all" aria-pressed="true">${t('All', 'Semua')} <span class="cnt">${items.length}</span></button>`]
  .concat(usedSvc.map((s) => `<button type="button" data-svc="${s.slug}" aria-pressed="false">${t(s.en, s.bm)} <span class="cnt">${countSvc(s)}</span></button>`))
  .join('');
const subs = usedSvc.filter((s) => catsOf(s).length > 1).map((s) =>
  `<button type="button" data-svc="${s.slug}" data-cat="" aria-pressed="true" hidden>${t('All in this service', 'Semua dalam servis ini')}</button>`
  + catsOf(s).map((c) => `<button type="button" data-svc="${s.slug}" data-cat="${c.slug}" aria-pressed="false" hidden>${t(c.key, c.bm)} <span class="cnt">${countCat(c)}</span></button>`).join('')).join('');
const svcLink = (s) => `<a class="more gsvc" href="${s.href}">${t('Related service:', 'Servis berkaitan:')} ${t(s.en, s.bm)} →</a>`;
const sections = usedSvc.map((s) => {
  const cats = catsOf(s);
  const blocks = cats.map((c) => `<div class="gcat" id="cat-${c.slug}" data-cat="${c.slug}">`
    + (cats.length > 1 ? `<h3>${t(c.key, c.bm)} <span class="cnt">${countCat(c)}</span></h3>` : '')
    + `<div class="ggrid">${items.filter((it) => it.category === c.key).map(figure).join('')}</div></div>`).join('');
  return `<section class="gsec" id="${s.slug}" data-svc="${s.slug}" aria-labelledby="h-${s.slug}"><div class="ghead"><h2 id="h-${s.slug}">${t(s.en, s.bm)}</h2>${svcLink(s)}</div>${blocks}</section>`;
}).join('\n');

const MAIN = `<main id="main">
<section class="hero page-hero"><div class="wrap"><nav class="crumb" aria-label="Breadcrumb"><a href="/">${t('Home', 'Utama')}</a> › <span aria-current="page">${t('Photo Gallery', 'Galeri Foto')}</span></nav><div class="kicker" style="margin-top:14px">${t('Resources', 'Sumber')}</div><h1>${t('Photo Gallery', 'Galeri Foto')}</h1><p class="lead">${t('Real photographs of equipment our teams work on, grouped by service: marine and offshore systems, industrial automation and PLC, electrical and instrumentation, motor rewinding and rotating equipment, condition monitoring, electronic repair and technical training. Client and site names are withheld.', 'Gambar sebenar peralatan yang dikendalikan oleh pasukan kami, disusun mengikut servis: sistem marin dan luar pesisir, automasi industri dan PLC, elektrik dan instrumentasi, rewinding motor dan peralatan berputar, pemantauan keadaan, pembaikan elektronik serta latihan teknikal. Nama pelanggan dan lokasi tidak didedahkan.')}</p></div></section>
<section class="sec"><div class="wrap">
<div class="gfilter" role="group" aria-label="Filter photos by service / Tapis foto mengikut servis">${filters}</div>
<div class="gfilter gsub" role="group" aria-label="Filter photos by category / Tapis foto mengikut kategori" hidden>${subs}</div>
<p class="gstatus note" role="status" aria-live="polite"></p>
${sections}
<div style="margin-top:40px"><div class="cta-band"><div><h2>${t('Need support for similar equipment?', 'Perlukan sokongan untuk peralatan seperti ini?')}</h2><p>${t('Tell us about the equipment and the fault. We reply with the next steps and a quotation.', 'Beritahu kami tentang peralatan dan kerosakan. Kami akan membalas dengan langkah seterusnya dan sebut harga.')}</p></div><div class="btns"><a class="btn" href="/contact#quote">${t('Request a quotation', 'Mohon sebut harga')}</a><a class="btn line" href="/projects">${t('Projects & case studies', 'Projek & kajian kes')}</a></div></div></div>
</div></section>
<dialog class="lb" id="lb" aria-labelledby="lb-t">
<div class="lb-in"><div class="lb-fig"><img id="lb-img" alt="" decoding="async"></div>
<div class="lb-bar"><div class="lb-txt"><b id="lb-t"></b><span id="lb-c"></span><a id="lb-s" class="lb-svc" href="/gallery"></a><small id="lb-n"></small></div>
<div class="lb-btns"><button type="button" class="lb-prev"><span aria-hidden="true">‹</span><span class="vh">${t('Previous photo', 'Foto sebelumnya')}</span></button><button type="button" class="lb-next"><span aria-hidden="true">›</span><span class="vh">${t('Next photo', 'Foto seterusnya')}</span></button><button type="button" class="lb-close"><span aria-hidden="true">✕</span><span class="vh">${t('Close', 'Tutup')}</span></button></div></div></div>
</dialog>
</main>`;
html = html.replace(/<main id="main">[\s\S]*?<\/main>/, MAIN);

const CSS = `<style>
.vh{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.gfilter{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px}
.gfilter button{border:1px solid var(--line);background:#fff;border-radius:20px;padding:8px 16px;min-height:42px;font:600 14px/1.2 inherit;font-family:inherit;color:var(--navy);cursor:pointer}
.gfilter button:hover{border-color:var(--navy)}
.gfilter button[aria-pressed=true]{background:var(--navy);border-color:var(--navy);color:#fff}
.gfilter button[hidden],.gfilter[hidden]{display:none}
.gsub{padding:10px 0 0;border-top:1px dashed var(--line)}
.gsub button{min-height:36px;padding:6px 13px;font-size:13px}
.gsub button[aria-pressed=true]{background:var(--red,#db1b2a);border-color:var(--red,#db1b2a)}
.gfilter .cnt,.gcat h3 .cnt{display:inline-block;margin-left:4px;font-size:12px;opacity:.75}
.gstatus{margin:6px 0 26px;min-height:1.4em}
.gsec{margin-bottom:48px}.gsec[hidden],.gcat[hidden]{display:none}
.gcat{margin-bottom:26px}
.gcat h3{font-size:17px;margin:0 0 12px;color:var(--navy)}
.ghead{display:flex;justify-content:space-between;align-items:baseline;gap:6px 20px;flex-wrap:wrap;padding-bottom:10px;border-bottom:2px solid var(--line);margin-bottom:20px}
.gsec h2{font-size:clamp(21px,2.2vw,26px);margin:0}
.gsvc{font-size:14.5px}
.lb-svc{color:#ffb3b8;font-weight:700;text-decoration:none;justify-self:start;padding:2px 0}.lb-svc:hover{text-decoration:underline}
.ggrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:22px;align-items:start}
.gitem{margin:0;background:#fff;border:1px solid var(--line);border-radius:6px;overflow:hidden;display:flex;flex-direction:column;scroll-margin-top:90px}
.gitem:target{outline:3px solid var(--red,#db1b2a);outline-offset:2px}
.gl{display:block;position:relative;aspect-ratio:3/4;background:var(--navy-d);cursor:zoom-in}
.gl img{width:100%;height:100%;object-fit:contain;display:block;transition:transform .25s}
.gl:hover img{transform:scale(1.02)}
.gitem figcaption{padding:14px 16px 16px;margin:0;font-size:14px;color:var(--muted);display:grid;gap:4px}
.gitem .gtag{font-size:11.5px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--red,#db1b2a)}
.gitem .gt{color:var(--navy);font-size:15.5px;line-height:1.3}
.lb{border:0;padding:0;background:#0b1622;color:#e6edf4;border-radius:8px;width:min(96vw,1100px);max-width:96vw;max-height:96vh;overflow:hidden}
.lb::backdrop{background:#000000d9}
.lb-in{display:flex;flex-direction:column;max-height:96vh}
.lb-fig{flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center;background:#050c14}
.lb-fig img{max-width:100%;max-height:calc(96vh - 120px);width:auto;height:auto;object-fit:contain;display:block}
.lb-bar{display:flex;gap:16px;align-items:center;justify-content:space-between;padding:12px 16px;flex-wrap:wrap}
.lb-txt{display:grid;gap:2px;font-size:14px;flex:1 1 300px}
.lb-txt b{color:#fff;font-size:16px}.lb-txt small{color:#9fb0c2}
.lb-btns{display:flex;gap:8px}
.lb-btns button{width:46px;height:46px;border-radius:50%;border:1px solid #ffffff40;background:#ffffff14;color:#fff;font-size:24px;line-height:1;cursor:pointer}
.lb-btns button:hover{background:#ffffff2e}
@media(max-width:640px){.gfilter{flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch;padding-bottom:6px}.gfilter button{flex:0 0 auto;white-space:nowrap}.ggrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.gitem figcaption{padding:10px 10px 12px;font-size:13px}.gitem .gt{font-size:14px}.gitem .gc{display:none}}
@media(max-width:380px){.ggrid{grid-template-columns:1fr}.gitem .gc{display:block}}
@media(prefers-reduced-motion:reduce){.gl img{transition:none}}
</style>`;

const JS = `<script>
(function(){
var d=document,h=d.documentElement,links=[].slice.call(d.querySelectorAll('.gl')),top=[].slice.call(d.querySelectorAll('.gfilter:not(.gsub) button')),sub=[].slice.call(d.querySelectorAll('.gsub button')),subRow=d.querySelector('.gsub'),secs=[].slice.call(d.querySelectorAll('.gsec')),cats=[].slice.call(d.querySelectorAll('.gcat')),st=d.querySelector('.gstatus');
function ms(){return h.classList.contains('ms')}
function visible(){return links.filter(function(a){return !a.closest('.gsec').hidden&&!a.closest('.gcat').hidden})}
function status(){var n=visible().length;if(st)st.textContent=ms()?('Memaparkan '+n+' foto'):('Showing '+n+' photo'+(n===1?'':'s'))}
function alts(){var m=ms();d.querySelectorAll('img[data-alt-ms]').forEach(function(i){if(!i.dataset.altEn)i.dataset.altEn=i.alt;i.alt=m?i.dataset.altMs:i.dataset.altEn});status()}
function filter(svc,cat,push){cat=cat||'';
 top.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.svc===svc?'true':'false')});
 var any=false;sub.forEach(function(b){var on=svc!=='all'&&b.dataset.svc===svc;b.hidden=!on;if(on)any=true;b.setAttribute('aria-pressed',b.dataset.cat===cat?'true':'false')});subRow.hidden=!any;
 secs.forEach(function(s){s.hidden=!(svc==='all'||s.dataset.svc===svc)});
 cats.forEach(function(c){c.hidden=!!cat&&c.dataset.cat!==cat});status();
 if(push){try{history.replaceState(null,'',location.pathname+location.search+(svc==='all'?'':'#'+(cat||svc)))}catch(e){}}}
top.forEach(function(b){b.addEventListener('click',function(){filter(b.dataset.svc,'',true)})});
sub.forEach(function(b){b.addEventListener('click',function(){filter(b.dataset.svc,b.dataset.cat,true)})});
var hc=location.hash.slice(1),hs;
if(hc&&top.some(function(b){return b.dataset.svc===hc}))filter(hc,'',false);
else if(hc&&(hs=d.getElementById('cat-'+hc)))filter(hs.closest('.gsec').dataset.svc,hc,false);
else status();
new MutationObserver(alts).observe(h,{attributes:true,attributeFilter:['class']});alts();
var dlg=d.getElementById('lb');if(!dlg||typeof dlg.showModal!=='function')return;
var img=d.getElementById('lb-img'),lt=d.getElementById('lb-t'),lc=d.getElementById('lb-c'),ln=d.getElementById('lb-n'),ls=d.getElementById('lb-s'),cur=null,last=null;
function show(a){cur=a;var t=a.querySelector('img'),f=a.parentNode.querySelector('figcaption'),v=visible(),i=v.indexOf(a);
 img.removeAttribute('src');img.width=+a.dataset.w;img.height=+a.dataset.h;img.src=a.getAttribute('href');img.alt=t.alt;
 lt.innerHTML=f.querySelector('.gt').innerHTML;lc.innerHTML=f.querySelector('.gc').innerHTML;var s=a.closest('.gsec').querySelector('.gsvc');ls.hidden=!s;if(s){ls.href=s.getAttribute('href');ls.innerHTML=s.innerHTML}ln.textContent=(i+1)+' / '+v.length;
 var one=v.length<2;dlg.querySelector('.lb-prev').hidden=one;dlg.querySelector('.lb-next').hidden=one}
function step(k){var v=visible(),i=v.indexOf(cur);show(v[(i+k+v.length)%v.length])}
links.forEach(function(a){a.addEventListener('click',function(e){if(e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;e.preventDefault();last=a;show(a);dlg.showModal();dlg.querySelector('.lb-close').focus()})});
dlg.querySelector('.lb-prev').addEventListener('click',function(){step(-1)});
dlg.querySelector('.lb-next').addEventListener('click',function(){step(1)});
dlg.querySelector('.lb-close').addEventListener('click',function(){dlg.close()});
dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
dlg.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}else if(e.key==='ArrowRight'){e.preventDefault();step(1)}});
dlg.addEventListener('close',function(){img.removeAttribute('src');if(last)last.focus()});
})();
</script>`;
html = html.replace('</head>', `${CSS}\n</head>`).replace('</body>', `${JS}\n</body>`);
fs.mkdirSync(path.dirname(tpl.out), { recursive: true });
fs.writeFileSync(tpl.out, html);

// ---------- 3. menu + footer link on every page ----------
let touched = 0;
for (const f of walk(DIST)) {
  if (f === tpl.out) continue;
  const s = fs.readFileSync(f, 'utf8'), u = addMenuLinks(s);
  if (u !== s) { fs.writeFileSync(f, u); touched++; }
}

// ---------- 4. photo block on each service page ----------
const byPath = {};
for (const f of walk(DIST)) {
  const m = fs.readFileSync(f, 'utf8').match(/<link rel="canonical" href="([^"]+)"/);
  if (m) byPath[m[1].replace(SITE, '').replace(/\/$/, '') || '/'] = f;
}
// up to 6 photos per service: newest batch first, taking categories in turn for variety
function pick(s, max = 6) {
  const lists = catsOf(s).map((c) => items.filter((it) => it.category === c.key).sort((a, b) => (b.batch || 0) - (a.batch || 0)));
  const out = [];
  for (let i = 0; out.length < max && lists.some((l) => l.length > i); i++) for (const l of lists) if (l[i] && out.length < max) out.push(l[i]);
  return out;
}
const STRIP_SIZES = '(max-width:640px) calc(50vw - 30px), (max-width:980px) 30vw, 220px';
const STRIP_CSS = `<style>
.gstrip .gs-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:14px 0 12px;padding:0;list-style:none}
.gstrip figure{margin:0;border:1px solid var(--line);border-radius:6px;overflow:hidden;background:#fff}
.gstrip figure a{display:block;text-decoration:none;color:inherit}
.gstrip .gs-img{display:block;aspect-ratio:4/3;background:var(--navy-d,#0b1622)}
.gstrip img{width:100%;height:100%;object-fit:cover;display:block}
.gstrip figcaption{padding:8px 10px;font-size:13px;line-height:1.3;color:var(--navy);font-weight:600}
@media(max-width:640px){.gstrip .gs-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
</style>`;
const sitemapImages = {};
let strips = 0;
for (const s of SERVICES) {
  if (!s.page) continue;
  const file = byPath[s.page];
  if (!file) { console.warn(`gallery: service page ${s.page} not found, no photo block`); continue; }
  const photos = pick(s);
  if (!photos.length) continue;
  let page = fs.readFileSync(file, 'utf8');
  if (page.includes('class="block gstrip"')) continue;
  const block = `<div class="block gstrip" id="photos"><h2>${t('Photos from our work', 'Foto daripada kerja kami')}</h2>`
    + `<p class="note">${t('Real photographs of equipment our teams work on. Client and site names are withheld.', 'Gambar sebenar peralatan yang dikendalikan oleh pasukan kami. Nama pelanggan dan lokasi tidak didedahkan.')}</p>`
    + `<div class="gs-grid">${photos.map((it) => `<figure><a href="/gallery#${esc(it.id)}"><span class="gs-img"><img src="${esc(it.variants[0].url)}" srcset="${esc(it.srcset)}" sizes="${STRIP_SIZES}" width="${it.width}" height="${it.height}" alt="${esc(it.en.alt)}" data-alt-ms="${esc(it.ms.alt)}" loading="lazy" decoding="async"></span><figcaption>${t(it.en.title, it.ms.title)}</figcaption></a></figure>`).join('')}</div>`
    + `<a class="more" href="/gallery#${s.slug}">${t(`View all ${countSvc(s)} photos in the gallery`, `Lihat semua ${countSvc(s)} foto dalam galeri`)} →</a></div>`;
  const mStart = page.indexOf('<main'), mEnd = page.indexOf('</main>');
  if (mStart < 0 || mEnd < 0) { console.warn(`gallery: no <main> in ${s.page}`); continue; }
  const cta = page.lastIndexOf('<div class="cta-band">', mEnd);
  if (cta > mStart) page = page.slice(0, cta) + block + '\n' + page.slice(cta);
  else page = page.slice(0, mEnd) + `<section class="sec"><div class="wrap">${block}</div></section>\n` + page.slice(mEnd);
  page = page.replace('</head>', `${STRIP_CSS}\n</head>`);
  if (!page.includes('i.dataset.altMs')) page = page.replace('</body>', `${ALT_JS}\n</body>`);
  page = addJsonLd(page, (graph, orgId) => graph.concat(photos.map((it) => imageObject(it, orgId, `${SITE}${s.page}`))));
  fs.writeFileSync(file, page);
  sitemapImages[`${SITE}${s.page}`] = photos;
  strips++;
}

// ---------- 5. sitemap ----------
const sm = path.join(DIST, 'sitemap.xml');
if (fs.existsSync(sm)) {
  let x = fs.readFileSync(sm, 'utf8');
  if (!x.includes('xmlns:image')) x = x.replace('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"');
  const imgTags = (list) => list.map((it) => `    <image:image><image:loc>${SITE}${it.url}</image:loc></image:image>`).join('\n');
  // gallery page: replace any older entry
  x = x.replace(new RegExp(`\\s*<url><loc>${URL}</loc>[\\s\\S]*?</url>`), '');
  const entry = `  <url><loc>${URL}</loc><lastmod>${TODAY}</lastmod>\n${imgTags(items)}\n  </url>`;
  const anchor = x.indexOf(`<loc>${SITE}/projects</loc>`);
  if (anchor > -1) { const end = x.indexOf('</url>', anchor) + '</url>'.length; x = x.slice(0, end) + '\n' + entry + x.slice(end); }
  else x = x.replace('</urlset>', `${entry}\n</urlset>`);
  // service pages: add their photo-block images
  for (const [loc, list] of Object.entries(sitemapImages)) {
    const re = new RegExp(`(<url><loc>${loc.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</loc>)<lastmod>[^<]*</lastmod>(?:\\s*<image:image>[\\s\\S]*?</image:image>)*\\s*</url>`);
    x = x.replace(re, `$1<lastmod>${TODAY}</lastmod>\n${imgTags(list)}\n  </url>`);
  }
  fs.writeFileSync(sm, x);
} else console.warn('gallery: dist/sitemap.xml not found');

console.log(`gallery: ${items.length} photos in ${usedSvc.length} services → ${path.relative(DIST, tpl.out)}; photo block on ${strips} service pages; menu link added to ${touched} pages`);
