// Post-build step for umairagroup.com: replaces dist/training.html and dist/ms/training.html
// with the UG Technical Training 2027 page. It reuses the site's own header and footer from the
// pages that build.mjs already generated, so branding and navigation stay identical.
// Run after build.mjs / enhance.mjs / gallery-loader.mjs:  node training/build-training.mjs
import fs from 'node:fs';
import path from 'node:path';
import { ADMIN, CENTRE, COURSES, SESSIONS, TRAINERS, PHOTOS, HOTELS, MY_STATES } from './data.mjs';

const DIST = path.resolve('dist');
const HERE = path.dirname(new URL(import.meta.url).pathname);
const SITE = 'https://www.umairagroup.com';
const COUNTRIES = JSON.parse(fs.readFileSync(path.join(HERE, 'countries.json'), 'utf8'));

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const MON = { en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], ms: ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'] };
const rm = (n) => 'RM' + Number(n).toLocaleString('en-MY');
const courseById = Object.fromEntries(COURSES.map((c) => [c.id, c]));
const waSvg = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z"/></svg>';

function page(lang) {
  const L = (p) => esc(Array.isArray(p) ? (lang === 'en' ? p[0] : p[1]) : p);
  const Lraw = (p) => (lang === 'en' ? p[0] : p[1]);
  const fmtRange = (a, b) => {
    const [y1, m1, d1] = a.split('-').map(Number), [, m2, d2] = b.split('-').map(Number);
    const M = MON[lang];
    if (a === b) return `${d1} ${M[m1 - 1]} ${y1}`;
    return m1 === m2 ? `${d1}–${d2} ${M[m1 - 1]} ${y1}` : `${d1} ${M[m1 - 1]} – ${d2} ${M[m2 - 1]} ${y1}`;
  };
  const days = (n) => (lang === 'en' ? `${n} Day${n > 1 ? 's' : ''}` : `${n} Hari`);
  const waLink = (msg) => `https://wa.me/${ADMIN.wa}?text=${encodeURIComponent(msg)}`;
  const regBtn = (course, session, cls = 'btn') => `<a class="${cls}" href="#register" data-course="${course}"${session ? ` data-session="${session}"` : ''}>${L(['Register Now', 'Daftar Sekarang'])}</a>`;
  const sessionsOf = (cid) => SESSIONS.filter((s) => s.course === cid);
  const stBadge = (sid) => `<span class="st soon" data-st="${sid}">${L(['Checking…', 'Menyemak…'])}</span>`;

  // 1. HERO
  const hero = `<section class="hero page-hero tr-hero" id="top"><div class="wrap">
<nav class="crumb" aria-label="Breadcrumb"><a href="${lang === 'ms' ? '/ms' : '/'}">${L(['Home', 'Utama'])}</a> › <span aria-current="page">${L(['Technical Training 2027', 'Latihan Teknikal 2027'])}</span></nav>
<div class="kicker" style="margin-top:14px">UG Training · 2027</div>
<h1>${L(['UG Technical Training 2027', 'Latihan Teknikal UG 2027'])}</h1>
<p class="lead">${L(['Hands-on automotive electronics courses in Teluk Intan, Perak: ECU repair, CAN Bus, oscilloscope and electrical troubleshooting. Small classes of at most 8 participants.', 'Kursus amali elektronik automotif di Teluk Intan, Perak: pembaikan ECU, CAN Bus, oscilloscope dan troubleshooting elektrik. Kelas kecil, maksimum 8 peserta.'])}</p>
<ul class="facts"><li>${L(['Max 8 participants', 'Maks 8 peserta'])}</li><li>9:30 AM – 5:00 PM</li><li>${L(['Lunch included', 'Makan tengah hari disediakan'])}</li><li>${L(['Certificate of Completion', 'Sijil Tamat Kursus'])}</li><li>${L(['HRDF claimable, subject to eligibility', 'Boleh tuntut HRDF, tertakluk kelayakan'])}</li></ul>
<div class="btns"><a class="btn" href="#register">${L(['Register Now', 'Daftar Sekarang'])}</a><a class="btn ghost" href="#calendar">${L(['View 2027 calendar', 'Lihat kalendar 2027'])}</a><a class="btn ghost" href="${waLink(lang === 'en' ? 'Hi UG, I would like to ask about Technical Training 2027' : 'Hi UG, saya ingin bertanya tentang Latihan Teknikal 2027')}">WhatsApp</a></div>
</div></section>`;

  const nav = `<nav class="tr-nav" aria-label="${L(['Training page sections', 'Bahagian halaman latihan'])}"><ul>
${[['courses', ['Courses & Fees', 'Kursus & Yuran']], ['gifts', ['Free Gifts', 'Hadiah Percuma']], ['calendar', ['Calendar 2027', 'Kalendar 2027']], ['seats', ['Seats', 'Tempat']], ['register', ['Register', 'Daftar']], ['terms', ['Terms', 'Terma']], ['trainers', ['Trainers', 'Jurulatih']], ['location', ['Location', 'Lokasi']], ['hotels', ['Hotels', 'Hotel']], ['faq', ['FAQ', 'Soalan Lazim']], ['contact', ['Contact', 'Hubungi']]]
    .map(([id, t]) => `<li><a href="#${id}"${id === 'register' ? ' class="reg"' : ''}>${L(t)}</a></li>`).join('')}
</ul></nav>`;

  // 2. HIGHLIGHTS
  const highlights = `<section class="sec tight" id="highlights"><div class="wrap">
<ul class="hl">
<li><b>${L(['Hands-on', 'Amali'])}</b><span>${L(['Practical training on real ECUs, boards and test equipment', 'Latihan amali pada ECU, papan dan peralatan ujian sebenar'])}</span></li>
<li><b>${L(['Max 8', 'Maks 8'])}</b><span>${L(['Strictly 8 participants per session, minimum 4 to run', 'Tepat 8 peserta setiap sesi, minimum 4 untuk berjalan'])}</span></li>
<li><b>${L(['All-inclusive day', 'Pakej harian'])}</b><span>${L(['Lunch, tools and equipment provided; certificate on completion', 'Makan tengah hari, alatan dan peralatan disediakan; sijil selepas tamat'])}</span></li>
<li><b>${L(['Bahasa Melayu', 'Bahasa Melayu'])}</b><span>${L(['Taught in Bahasa Melayu with English technical terms', 'Diajar dalam Bahasa Melayu dengan istilah teknikal Inggeris'])}</span></li>
</ul></div></section>`;

  // 3. HRDF
  const hrdf = `<section class="sec white" id="hrdf"><div class="wrap svc-grid">
<div><div class="kicker red">HRD Corp / HRDF</div><h2>${L(['HRD Corp (HRDF) Claimable Training', 'Latihan Boleh Tuntut HRD Corp (HRDF)'])}</h2>
<p>${L(['Eligible employers may apply for training grants through HRD Corp, subject to applicable eligibility requirements and approval.', 'Majikan yang layak boleh memohon geran latihan melalui HRD Corp, tertakluk kepada syarat kelayakan dan kelulusan yang berkenaan.'])}</p>
<p>${L(['Claimable status depends on each programme and on your company’s HRD Corp eligibility. For HRDF claims, corporate quotations, invoices and supporting documents, please contact our Training Admin before registering.', 'Status boleh tuntut bergantung pada setiap program dan kelayakan HRD Corp syarikat anda. Untuk tuntutan HRDF, sebut harga korporat, invois dan dokumen sokongan, sila hubungi Admin Latihan kami sebelum mendaftar.'])}</p>
<p class="note">${L(['Registrations funded through HRD Corp are not charged the standard deposit automatically; the Training Admin confirms the payment arrangement with you.', 'Pendaftaran melalui HRD Corp tidak dikenakan deposit standard secara automatik; Admin Latihan akan mengesahkan susunan bayaran dengan anda.'])}</p></div>
<aside class="box accent"><h3>${L(['Training Admin', 'Admin Latihan'])}</h3><p class="big" style="display:block;margin-bottom:12px">019-503 0744</p>
<div class="btns"><a class="btn" href="tel:${ADMIN.tel}">${L(['Call', 'Telefon'])}</a><a class="btn wa" href="${waLink(lang === 'en' ? 'Hi UG, I would like to ask about HRDF claims for Technical Training 2027' : 'Hi UG, saya ingin bertanya tentang tuntutan HRDF untuk Latihan Teknikal 2027')}">WhatsApp</a></div></aside>
</div></section>`;

  // 4. COURSES
  const courseCard = (c) => {
    const list = (arr) => arr.map((x) => `<li>${L(x)}</li>`).join('');
    const ss = sessionsOf(c.id);
    return `<article class="course${c.id === 'ECU-5D' ? ' ecu' : ''}" id="${c.anchor}">
<div class="tag">${days(c.days)} · ${L(['Hands-on', 'Amali'])}${c.gift ? ` · ${L(['FREE GIFTS worth RM1,500', 'HADIAH PERCUMA bernilai RM1,500'])}` : ''}</div>
<h3>${L(c.title)}</h3><p style="margin:0;color:var(--muted)">${L(c.desc)}</p>
<div class="meta"><div><small>${L(['Duration', 'Tempoh'])}</small><b>${days(c.days)}</b></div><div><small>${L(['Fee / participant', 'Yuran / peserta'])}</small><b>${rm(c.fee)}</b></div><div><small>${L(['Booking deposit', 'Deposit tempahan'])}</small><b>${rm(c.deposit)}</b></div></div>
${c.id === 'ECU-5D' ? `<p class="note" style="margin:0">${L(['RM500 per training day, plus RM500 for training materials. Includes free gifts worth RM1,500 to take home.', 'RM500 sehari latihan, ditambah RM500 untuk bahan latihan. Termasuk hadiah percuma bernilai RM1,500 untuk dibawa pulang.'])}</p>` : ''}
<details><summary>${L(['Learning objectives', 'Objektif pembelajaran'])}</summary>${c.objectives.length ? `<ul>${list(c.objectives)}</ul>` : `<p class="note">${L(['Learning objectives will be published soon. Please contact the Training Admin for details.', 'Objektif pembelajaran akan diterbitkan tidak lama lagi. Sila hubungi Admin Latihan untuk maklumat.'])}</p>`}</details>
<details><summary>${L(['Course syllabus', 'Silibus kursus'])}</summary>${c.syllabus.length ? `<ol>${list(c.syllabus)}</ol>` : `<p class="note">${L(['The detailed syllabus will be published soon. Please contact the Training Admin for details.', 'Silibus terperinci akan diterbitkan tidak lama lagi. Sila hubungi Admin Latihan untuk maklumat.'])}</p>`}</details>
<details><summary>${L(['Who should attend', 'Siapa yang patut hadir'])}</summary><p>${L(c.target)}</p></details>
<details><summary>${L(['HRDF information', 'Maklumat HRDF'])}</summary><p>${L(['HRD Corp claimable, subject to eligibility and approval. Contact the Training Admin to confirm before registering.', 'Boleh tuntut HRD Corp, tertakluk kepada kelayakan dan kelulusan. Hubungi Admin Latihan untuk pengesahan sebelum mendaftar.'])}</p></details>
<div><b style="color:var(--navy);font-size:14.5px">${L(['2027 training dates', 'Tarikh latihan 2027'])}</b><ul class="dates">${ss.map((s) => `<li><span>${fmtRange(s.start, s.end)}</span><span><span class="seatline" data-seat="${s.id}"></span> ${stBadge(s.id)}</span></li>`).join('')}</ul></div>
<div class="btns">${regBtn(c.id, '')}</div>
</article>`;
  };
  const courses = `<section class="sec" id="courses"><div class="wrap">
<span id="automotive-electronic-repair"></span><span id="ecu-diagnostics"></span><span id="oscilloscope-applications"></span><span id="can-bus-diagnostics"></span>
<div class="sec-head"><div><div class="kicker red">${L(['Courses & fees', 'Kursus & yuran'])}</div><h2>${L(['Available courses and training fees', 'Kursus yang ditawarkan dan yuran latihan'])}</h2><p>${L(['All prices are in Malaysian Ringgit (MYR) per participant. The standard rate is RM500 per training day. A 50% booking deposit secures your seat.', 'Semua harga dalam Ringgit Malaysia (MYR) bagi setiap peserta. Kadar standard ialah RM500 sehari latihan. Deposit tempahan 50% menjamin tempat anda.'])}</p></div></div>
<div class="grid g2">${COURSES.map(courseCard).join('')}</div>
</div></section>`;

  // 5. FREE GIFTS
  const gifts = `<section class="sec dark" id="gifts"><div class="wrap gift">
<div><div class="kicker" style="color:#ffb3b8">${L(['Automotive ECU Electronic Repair', 'Pembaikan Elektronik ECU Automotif'])}</div>
<p class="big">${L(['FREE GIFTS WORTH RM1,500', 'HADIAH PERCUMA BERNILAI RM1,500'])}</p>
<p>${L(['Every Automotive ECU Electronic Repair participant receives three items, included in the RM3,000 course fee, to take home after completing the course:', 'Setiap peserta Pembaikan Elektronik ECU Automotif menerima tiga item, termasuk dalam yuran kursus RM3,000, untuk dibawa pulang selepas tamat kursus:'])}</p>
<ul class="items"><li>${L(['FREE Automotive ECU Training Unit', 'PERCUMA Unit Latihan ECU Automotif'])}</li><li>${L(['FREE Soldering Practice Board', 'PERCUMA Papan Latihan Soldering'])}</li><li>${L(['FREE ECU Simulator', 'PERCUMA Simulator ECU'])}</li></ul>
<p class="note" style="color:#c5d0dc">${L(['Total gift value: RM1,500 per participant.', 'Jumlah nilai hadiah: RM1,500 setiap peserta.'])}</p></div>
<div><ul class="chips">${[['5 Days Hands-On Training', '5 Hari Latihan Amali'], ['FREE Gifts Worth RM1,500', 'Hadiah PERCUMA Bernilai RM1,500'], ['Maximum 8 Participants', 'Maksimum 8 Peserta'], ['Certificate of Completion', 'Sijil Tamat Kursus'], ['Lunch Included', 'Makan Tengah Hari Disediakan'], ['HRDF Claimable, subject to eligibility', 'Boleh Tuntut HRDF, tertakluk kelayakan']].map((x) => `<li>${L(x)}</li>`).join('')}</ul>
<div class="btns" style="margin-top:20px">${regBtn('ECU-5D', '')}</div></div>
</div></section>`;

  // 6. CALENDAR
  const calRows = SESSIONS.map((s) => {
    if (s.break) return `<tr class="brk"><td colspan="7">${L(s.label)}</td></tr>`;
    const c = courseById[s.course];
    return `<tr><td data-l="${L(['Course', 'Kursus'])}"><b>${L(c.title)}</b></td><td data-l="${L(['Dates', 'Tarikh'])}">${fmtRange(s.start, s.end)}</td><td data-l="${L(['Duration', 'Tempoh'])}">${days(c.days)}</td><td data-l="${L(['Fee', 'Yuran'])}">${rm(c.fee)}</td><td data-l="${L(['Deposit', 'Deposit'])}">${rm(c.deposit)}</td><td data-l="${L(['Seats', 'Tempat'])}"><span data-seat="${s.id}">${L(['Max 8', 'Maks 8'])}</span><br>${stBadge(s.id)}</td><td>${regBtn(c.id, s.id)}</td></tr>`;
  }).join('');
  const calendar = `<section class="sec white" id="calendar"><div class="wrap">
<div class="sec-head"><div><div class="kicker red">${L(['Training calendar', 'Kalendar latihan'])}</div><h2>${L(['Training Calendar 2027', 'Kalendar Latihan 2027'])}</h2><p>${L(['12 sessions in 2027. All courses start on Monday; ECU courses run Monday to Friday. Training hours 9:30 AM – 5:00 PM.', '12 sesi pada 2027. Semua kursus bermula hari Isnin; kursus ECU dari Isnin hingga Jumaat. Waktu latihan 9:30 pagi – 5:00 petang.'])}</p></div></div>
<table class="cal"><thead><tr><th>${L(['Course', 'Kursus'])}</th><th>${L(['Dates', 'Tarikh'])}</th><th>${L(['Duration', 'Tempoh'])}</th><th>${L(['Fee', 'Yuran'])}</th><th>${L(['Deposit', 'Deposit'])}</th><th>${L(['Seats & status', 'Tempat & status'])}</th><th><span class="hp">${L(['Register', 'Daftar'])}</span></th></tr></thead><tbody>${calRows}</tbody></table>
<p class="note" style="margin-top:10px">${L(['Dates may change if a session does not reach the minimum of 4 participants or for public holidays; registered participants will be informed.', 'Tarikh mungkin berubah jika sesi tidak mencapai minimum 4 peserta atau kerana cuti umum; peserta berdaftar akan dimaklumkan.'])}</p>
</div></section>`;

  // 7. SEATS
  const seats = `<section class="sec" id="seats"><div class="wrap">
<div class="sec-head"><div><div class="kicker red">${L(['Live availability', 'Kekosongan semasa'])}</div><h2>${L(['Seat availability', 'Kekosongan tempat'])}</h2><p>${L(['Seats are counted from confirmed participants only. A seat is confirmed after the Training Admin verifies your payment.', 'Tempat dikira daripada peserta yang telah disahkan sahaja. Tempat disahkan selepas Admin Latihan mengesahkan bayaran anda.'])}</p></div></div>
<div class="seats" id="seatgrid"><p class="note">${L(['Loading live seat availability…', 'Memuatkan kekosongan tempat…'])}</p></div>
<p class="note" id="seatupd"></p></div></section>`;

  // 8. FORM
  const f = (name, label, input, opts = {}) => `<div class="f${opts.wide ? ' wide' : ''}" data-f="${name}"><label for="f_${name}">${L(label)}${opts.req === false ? '' : ' <span class="req" aria-hidden="true">*</span>'}</label>${input}${opts.hint ? `<span class="hint">${L(opts.hint)}</span>` : ''}<span class="err" id="e_${name}">${L(opts.err || ['Please complete this field.', 'Sila lengkapkan ruangan ini.'])}</span></div>`;
  const txt = (name, extra = '') => `<input type="text" id="f_${name}" name="${name}" ${extra}>`;
  const sel = (name, options, extra = '') => `<select id="f_${name}" name="${name}" ${extra}>${options}</select>`;
  const optList = (arr, ph) => `<option value="">${L(ph)}</option>` + arr.map((x) => (Array.isArray(x) ? `<option value="${esc(x[0])}">${L(x[1])}</option>` : `<option>${esc(x)}</option>`)).join('');
  const radios = (name, arr) => `<div class="radios" role="radiogroup" id="f_${name}">${arr.map(([v, l], i) => `<label><input type="radio" name="${name}" value="${esc(v)}"${i === 0 ? ' checked' : ''}> ${L(l)}</label>`).join('')}</div>`;
  const chk = (name, label, req) => `<label><input type="checkbox" name="${name}" id="f_${name}"${req ? ' required' : ''}> <span>${label}</span></label>`;
  const EMP = [['Company / Workshop', ['Company / Workshop', 'Syarikat / Bengkel']], ['Self-employed', ['Self-employed', 'Bekerja sendiri']], ['Individual', ['Individual', 'Individu']], ['Student', ['Student', 'Pelajar']]];
  const FUND = [['Self-funded', ['Self-funded', 'Biaya sendiri']], ['Company-sponsored', ['Company-sponsored', 'Ditaja syarikat']], ['HRD Corp / HRDF', ['HRD Corp / HRDF', 'HRD Corp / HRDF']], ['Government / Agency-sponsored', ['Government / Agency-sponsored', 'Ditaja kerajaan / agensi']]];
  const SRC = [['Facebook', ['Facebook', 'Facebook']], ['TikTok', ['TikTok', 'TikTok']], ['Google', ['Google', 'Google']], ['WhatsApp', ['WhatsApp', 'WhatsApp']], ['Previous Participant', ['Previous participant', 'Bekas peserta']], ['Company', ['Company', 'Syarikat']], ['Referral', ['Referral', 'Cadangan kenalan']], ['Others', ['Others', 'Lain-lain']]];
  const countryOpts = COUNTRIES.map((c) => `<option value="${esc(lang === 'en' ? c.en : c.ms)}" data-c="${c.c}" data-d="${c.d}"></option>`).join('');
  const dialOpts = COUNTRIES.map((c) => `<option value="${c.d}"${c.c === 'MY' ? ' selected' : ''}>${c.c} +${c.d}</option>`).join('');
  const form = `<section class="sec white" id="register"><span id="registration"></span><div class="wrap">
<div class="sec-head"><div><div class="kicker red">${L(['Online registration', 'Pendaftaran dalam talian'])}</div><h2>${L(['Register for a 2027 course', 'Daftar kursus 2027'])}</h2><p>${L(['Fields marked * are required. You will receive a Registration ID on screen and by email.', 'Ruangan bertanda * wajib diisi. Anda akan menerima ID Pendaftaran di skrin dan melalui email.'])}</p></div></div>
<form class="rf" id="regform" novalidate autocomplete="on">
<input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
<fieldset><legend>${L(['1. Course selection', '1. Pilihan kursus'])}</legend><div class="row three">
${f('courseId', ['Selected course', 'Kursus dipilih'], sel('courseId', optList(COURSES.map((c) => [c.id, c.title]), ['Choose a course', 'Pilih kursus']), 'required'))}
${f('sessionId', ['Training session', 'Sesi latihan'], sel('sessionId', `<option value="">${L(['Choose a course first', 'Pilih kursus dahulu'])}</option>`, 'required'), { err: ['Please choose an available session.', 'Sila pilih sesi yang ada.'] })}
${f('trainingDate', ['Training date', 'Tarikh latihan'], `<input type="text" id="f_trainingDate" readonly tabindex="-1" placeholder="—">`, { req: false })}
</div></fieldset>
<fieldset><legend>${L(['2. Participant information', '2. Maklumat peserta'])}</legend><div class="row">
${f('fullName', ['Full name (as in IC / passport)', 'Nama penuh (seperti dalam IC / pasport)'], txt('fullName', 'autocomplete="name" required maxlength="120"'), { wide: true })}
${f('country', ['Country', 'Negara'], `<input type="text" id="f_country" name="country" list="countrylist" value="Malaysia" autocomplete="country-name" required><datalist id="countrylist">${countryOpts}</datalist>`, { hint: ['Start typing to search.', 'Taip untuk mencari.'], err: ['Please choose a country from the list.', 'Sila pilih negara daripada senarai.'] })}
<div class="f" data-f="region"><label for="f_region" id="l_region">${L(['State / Federal Territory', 'Negeri / Wilayah Persekutuan'])} <span class="req" aria-hidden="true">*</span></label>${sel('region', optList(MY_STATES, ['Choose a state', 'Pilih negeri']), 'required data-my="1"')}<input type="text" id="f_region_t" maxlength="80" autocomplete="address-level1" style="display:none" aria-labelledby="l_region"><span class="err" id="e_region">${L(['Please complete this field.', 'Sila lengkapkan ruangan ini.'])}</span></div>
${f('city', ['City / Town', 'Bandar'], txt('city', 'autocomplete="address-level2" required maxlength="80"'))}
${f('whatsapp', ['WhatsApp number', 'Nombor WhatsApp'], `<div class="phone"><select id="f_dial" aria-label="${L(['Country code', 'Kod negara'])}">${dialOpts}</select><input type="tel" id="f_whatsapp" name="whatsapp" inputmode="tel" autocomplete="tel-national" placeholder="12 345 6789" required maxlength="20"></div>`, { hint: ['Include the country code. Example for Malaysia: +60 12 345 6789', 'Sertakan kod negara. Contoh Malaysia: +60 12 345 6789'], err: ['Please enter a valid WhatsApp number.', 'Sila masukkan nombor WhatsApp yang sah.'] })}
${f('email', ['Email address', 'Alamat email'], `<input type="email" id="f_email" name="email" autocomplete="email" required maxlength="160">`, { err: ['Please enter a valid email address.', 'Sila masukkan alamat email yang sah.'] })}
${f('designation', ['Designation / Occupation', 'Jawatan / Pekerjaan'], txt('designation', 'autocomplete="organization-title" required maxlength="120"'))}
${f('experience', ['Technical experience', 'Pengalaman teknikal'], `<textarea id="f_experience" name="experience" required maxlength="1000" placeholder="${L(['e.g. 5 years as a car mechanic, basic multimeter use', 'cth. 5 tahun sebagai mekanik kereta, asas guna multimeter'])}"></textarea>`, { wide: true })}
</div></fieldset>
<fieldset><legend>${L(['3. Company information', '3. Maklumat syarikat'])}</legend>
${f('employmentType', ['Employment type', 'Jenis pekerjaan'], radios('employmentType', EMP), { wide: true })}
<div class="row" style="margin-top:14px">${f('organisation', ['Company / Workshop name', 'Nama syarikat / bengkel'], txt('organisation', 'autocomplete="organization" maxlength="160"'), { wide: true })}</div>
</fieldset>
<fieldset><legend>${L(['4. Funding method', '4. Kaedah pembiayaan'])}</legend>
${f('funding', ['How will this course be paid?', 'Bagaimana kursus ini akan dibayar?'], radios('funding', FUND), { wide: true })}
<div class="row cond" id="corp" style="margin-top:14px">
<p class="note f wide" style="margin:0">${L(['For corporate invoicing, sponsorship or HRDF claims. Our Training Admin will contact the person in charge.', 'Untuk invois korporat, tajaan atau tuntutan HRDF. Admin Latihan kami akan menghubungi pegawai bertanggungjawab.'])}</p>
${f('companyAddress', ['Company address', 'Alamat syarikat'], `<textarea id="f_companyAddress" name="companyAddress" maxlength="300"></textarea>`, { wide: true })}
${f('companyRegNo', ['Company registration number (SSM)', 'Nombor pendaftaran syarikat (SSM)'], txt('companyRegNo', 'maxlength="40"'))}
${f('companyTin', ['Company TIN (if required)', 'TIN syarikat (jika perlu)'], txt('companyTin', 'maxlength="40"'), { req: false })}
${f('picName', ['HR / Person in charge', 'HR / Pegawai bertanggungjawab'], txt('picName', 'maxlength="120"'))}
${f('picPhone', ['PIC contact number', 'Nombor telefon PIC'], `<input type="tel" id="f_picPhone" name="picPhone" maxlength="20" placeholder="+60 …">`, { err: ['Please enter a number with country code, e.g. +60…', 'Sila masukkan nombor dengan kod negara, cth. +60…'] })}
${f('picEmail', ['PIC email', 'Email PIC'], `<input type="email" id="f_picEmail" name="picEmail" maxlength="160">`, { err: ['Please enter a valid email address.', 'Sila masukkan alamat email yang sah.'] })}
${f('sponsorInfo', ['Sponsor / agency details', 'Maklumat penaja / agensi'], txt('sponsorInfo', 'maxlength="300"'), { req: false, hint: ['e.g. agency name, programme, reference number', 'cth. nama agensi, program, nombor rujukan'] })}
</div></fieldset>
<fieldset><legend>${L(['5. International participants', '5. Peserta antarabangsa'])}</legend>
<p class="note">${L(['All fees are in MYR. Passport numbers are not collected at this stage. International enquiries: +60 19-503 0744.', 'Semua yuran dalam MYR. Nombor pasport tidak dikumpul pada peringkat ini. Pertanyaan antarabangsa: +60 19-503 0744.'])}</p>
<div class="checks">${chk('needAccommodation', L(['I would like accommodation information', 'Saya perlukan maklumat penginapan']))}${chk('needInvitation', L(['I need a training invitation letter', 'Saya perlukan surat jemputan latihan']))}${chk('needIntlPayment', L(['I need help with international payment', 'Saya perlukan bantuan bayaran antarabangsa']))}</div></fieldset>
<fieldset><legend>${L(['6. Payment summary', '6. Ringkasan bayaran'])}</legend>
<div class="sum" id="sum" aria-live="polite"><p class="note" style="margin:0">${L(['Choose a course and session to see the payment summary.', 'Pilih kursus dan sesi untuk melihat ringkasan bayaran.'])}</p></div></fieldset>
<fieldset><legend>${L(['7. Additional information', '7. Maklumat tambahan'])}</legend><div class="row">
${f('remarks', ['Additional remarks', 'Catatan tambahan'], `<textarea id="f_remarks" name="remarks" maxlength="1000"></textarea>`, { req: false, wide: true })}
${f('source', ['How did you hear about our training?', 'Dari mana anda tahu tentang latihan kami?'], sel('source', optList(SRC, ['Choose (optional)', 'Pilih (pilihan)'])), { req: false })}
</div></fieldset>
<fieldset><legend>${L(['8. Consent', '8. Persetujuan'])}</legend><div class="checks" data-f="consent">
${chk('consentTerms', `${L(['I accept the', 'Saya menerima'])} <a class="more" href="#terms">${L(['Registration Terms and Conditions', 'Terma dan Syarat Pendaftaran'])}</a>. <span class="req">*</span>`, true)}
${chk('consentPayment', `${L(['I accept the', 'Saya menerima'])} <a class="more" href="#payment-terms">${L(['Payment Terms', 'Terma Bayaran'])}</a>. <span class="req">*</span>`, true)}
${chk('consentPrivacy', `${L(['I have read the', 'Saya telah membaca'])} <a class="more" href="#privacy">${L(['Personal Data Processing and Privacy Notice', 'Notis Pemprosesan Data Peribadi dan Privasi'])}</a> ${L(['and agree to the processing of my personal data.', 'dan bersetuju dengan pemprosesan data peribadi saya.'])} <span class="req">*</span>`, true)}
${chk('consentMarketing', L(['Optional: send me news about future UG training programmes.', 'Pilihan: hantar berita tentang program latihan UG akan datang.']))}
<span class="err" id="e_consent">${L(['Please accept the three required items.', 'Sila terima tiga perkara yang diwajibkan.'])}</span></div></fieldset>
<div class="submit"><button class="btn" type="submit" id="submitbtn">${L(['Submit registration', 'Hantar pendaftaran'])}</button><span class="note">${L(['Your seat is confirmed only after payment verification by the Training Admin.', 'Tempat anda disahkan hanya selepas Admin Latihan mengesahkan bayaran.'])}</span></div>
<div class="formmsg" id="formmsg" role="alert"></div>
</form>
<div class="done" id="done" hidden tabindex="-1"></div>
</div></section>`;

  // 9. TERMS
  const terms = `<section class="sec" id="terms"><div class="wrap terms">
<div class="sec-head"><div><div class="kicker red">${L(['Policy', 'Polisi'])}</div><h2>${L(['Registration and payment terms', 'Terma pendaftaran dan bayaran'])}</h2></div></div>
<div class="grid g2"><div class="box" id="payment-terms"><h3>${L(['Registration & payment', 'Pendaftaran & bayaran'])}</h3><ol>
${[['A 50% booking deposit is required to secure a training seat.', 'Deposit tempahan 50% diperlukan untuk menjamin tempat latihan.'],
    ['The deposit must be paid within 48 hours after registration.', 'Deposit mesti dibayar dalam tempoh 48 jam selepas pendaftaran.'],
    ['The remaining 50% must be paid no later than seven days before the course starts.', 'Baki 50% mesti dibayar selewat-lewatnya tujuh hari sebelum kursus bermula.'],
    ['Registrations made within seven days of the course require full payment.', 'Pendaftaran dalam tempoh tujuh hari sebelum kursus memerlukan bayaran penuh.'],
    ['Registration is confirmed only after payment verification by the Training Admin.', 'Pendaftaran disahkan hanya selepas pengesahan bayaran oleh Admin Latihan.'],
    ['HRDF and sponsored participants must contact the Training Admin for payment arrangements.', 'Peserta HRDF dan tajaan mesti menghubungi Admin Latihan untuk susunan bayaran.'],
    ['Outstanding balances are followed up by the Training Admin.', 'Baki tertunggak akan disusuli oleh Admin Latihan.'],
    ['Payment instructions are provided by the Training Admin after registration. Please make payment only to the details given by our Training Admin.', 'Arahan bayaran diberikan oleh Admin Latihan selepas pendaftaran. Sila buat bayaran hanya kepada butiran yang diberikan oleh Admin Latihan kami.']].map((x) => `<li>${L(x)}</li>`).join('')}
</ol></div>
<div class="box"><h3>${L(['Seats, cancellation & refunds', 'Tempat, pembatalan & bayaran balik'])}</h3><ol>
${[['Each session is limited to a maximum of eight confirmed participants.', 'Setiap sesi terhad kepada maksimum lapan peserta yang disahkan.'],
    ['A session needs a minimum of four participants to proceed.', 'Sesi memerlukan minimum empat peserta untuk diteruskan.'],
    ['If a session is full, you may join the waiting list without paying.', 'Jika sesi penuh, anda boleh menyertai senarai menunggu tanpa bayaran.'],
    ['Deposit refunds are subject to applicable terms and conditions.', 'Bayaran balik deposit tertakluk kepada terma dan syarat yang berkenaan.'],
    ['If UG cancels a course, you may choose a full refund or a transfer to another session.', 'Jika UG membatalkan kursus, anda boleh memilih bayaran balik penuh atau pindah ke sesi lain.'],
    ['Accommodation is not included in the training fee.', 'Penginapan tidak termasuk dalam yuran latihan.']].map((x) => `<li>${L(x)}</li>`).join('')}
</ol></div></div>
<div class="box" id="privacy" style="margin-top:22px"><h3>${L(['Personal Data Processing and Privacy Notice', 'Notis Pemprosesan Data Peribadi dan Privasi'])}</h3>
<p>${L(['In line with the Personal Data Protection Act 2010 (Malaysia), Umaira Syahmi Resources Group Sdn Bhd ("Umaira Group") collects the information in this form to process your training registration, arrange payment, HRD Corp claims and certificates, and contact you about the course you registered for.', 'Selaras dengan Akta Perlindungan Data Peribadi 2010 (Malaysia), Umaira Syahmi Resources Group Sdn Bhd ("Umaira Group") mengumpul maklumat dalam borang ini untuk memproses pendaftaran latihan anda, menguruskan bayaran, tuntutan HRD Corp dan sijil, serta menghubungi anda tentang kursus yang didaftarkan.'])}</p>
<p>${L(['Your data is stored securely and is shared only where needed for these purposes, for example with your employer or sponsor, HRD Corp, or as required by law. It is not sold. You may ask to access or correct your data, or withdraw optional marketing consent, by contacting the Training Admin (+60 19-503 0744, umairesources@gmail.com). Required fields are needed to process your registration.', 'Data anda disimpan dengan selamat dan dikongsi hanya apabila perlu untuk tujuan ini, contohnya dengan majikan atau penaja anda, HRD Corp, atau seperti yang dikehendaki undang-undang. Data tidak dijual. Anda boleh meminta untuk mengakses atau membetulkan data anda, atau menarik balik persetujuan pemasaran pilihan, dengan menghubungi Admin Latihan (+60 19-503 0744, umairesources@gmail.com). Ruangan wajib diperlukan untuk memproses pendaftaran anda.'])}</p></div>
</div></section>`;

  // 10. TRAINERS
  const trainers = `<section class="sec white" id="trainers"><div class="wrap">
<div class="sec-head"><div><div class="kicker red">${L(['Trainers', 'Jurulatih'])}</div><h2>${L(['Trainer profile', 'Profil jurulatih'])}</h2></div></div>
<div class="grid g2">${TRAINERS.map((t) => `<div class="box accent trainer"><h3 style="margin:0">${esc(t.name)}</h3>${t.alias ? `<span class="alias">${esc(t.alias)}</span>` : ''}<p class="note" style="margin:0">${L(t.role)}</p><ul class="ticks">${t.points.map((p) => `<li>${L(p)}</li>`).join('')}</ul></div>`).join('')}</div>
</div></section>`;

  // 11. GALLERY
  const gallery = `<section class="sec" id="gallery"><div class="wrap">
<div class="sec-head"><div><div class="kicker red">${L(['Gallery', 'Galeri'])}</div><h2>${L(['Training and workshop photos', 'Gambar latihan dan bengkel'])}</h2><p>${L(['Real photographs from UG training and our electronics workshop. Client details are withheld.', 'Gambar sebenar dari latihan UG dan bengkel elektronik kami. Maklumat pelanggan dirahsiakan.'])}</p></div></div>
<ul class="gal">${PHOTOS.map((p) => `<li><figure><img src="/img/gallery/${p.src}-480w.webp" srcset="/img/gallery/${p.src}-480w.webp 480w, /img/gallery/${p.src}-960w.webp 960w" sizes="(max-width:900px) 50vw, 280px" width="${p.w}" height="${p.h}" alt="${L(p.cap)}" loading="lazy" decoding="async"><figcaption>${L(p.cap)}</figcaption></figure></li>`).join('')}</ul>
<p style="margin-top:12px"><a class="more" href="${lang === 'ms' ? '/ms' : ''}/gallery">${L(['View the full photo gallery', 'Lihat galeri penuh'])} →</a></p>
</div></section>`;

  // 12. LOCATION
  const q = encodeURIComponent(CENTRE.mapsQuery);
  const location = `<section class="sec white" id="location"><div class="wrap svc-grid">
<div><div class="kicker red">${L(['Location', 'Lokasi'])}</div><h2>${L(['Training location', 'Lokasi latihan'])}</h2>
<iframe class="map" title="${L(['Map of the UG Training Centre', 'Peta Pusat Latihan UG'])}" src="https://www.google.com/maps?q=${q}&amp;output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>
<aside class="box accent"><h3>${L(CENTRE.name)}</h3><p>${esc(CENTRE.address)}</p>
<p><b>${L(['Training hours', 'Waktu latihan'])}:</b> 9:30 AM – 5:00 PM<br><b>${L(['Language', 'Bahasa'])}:</b> ${L(['Bahasa Melayu with English technical terms', 'Bahasa Melayu dengan istilah teknikal Inggeris'])}</p>
<div class="btns"><a class="btn" href="https://www.google.com/maps/dir/?api=1&amp;destination=${q}" target="_blank" rel="noopener">${L(['Get directions', 'Dapatkan arah'])}</a></div>
<p class="note" style="margin-top:14px">${L(['International participants: the nearest major airport is Kuala Lumpur International Airport (KLIA). Contact the Training Admin for help with travel and an invitation letter.', 'Peserta antarabangsa: lapangan terbang utama terdekat ialah Lapangan Terbang Antarabangsa Kuala Lumpur (KLIA). Hubungi Admin Latihan untuk bantuan perjalanan dan surat jemputan.'])}</p></aside>
</div></section>`;

  // 13. HOTELS
  const hotels = `<section class="sec" id="hotels"><div class="wrap">
<div class="sec-head"><div><div class="kicker red">${L(['Accommodation', 'Penginapan'])}</div><h2>${L(['Nearby hotels', 'Hotel berdekatan'])}</h2><p><b>${L(['Accommodation is not included in the training fee. Participants are responsible for their own hotel bookings.', 'Penginapan tidak termasuk dalam yuran latihan. Peserta bertanggungjawab menempah hotel sendiri.'])}</b></p></div></div>
<div class="grid g3">${HOTELS.map((h) => `<div class="hotel"><h3>${esc(h.name)}</h3><p>${esc(h.address)}</p>${h.distance ? `<p>${L(['Distance', 'Jarak'])}: ${esc(h.distance)}${h.drive ? ` · ${L(['about', 'kira-kira'])} ${esc(h.drive)} ${L(['by car', 'memandu'])}` : ''}</p>` : ''}${h.phone ? `<p><a class="more" href="tel:${esc(h.phone.replace(/[^\d+]/g, ''))}">${esc(h.phone)}</a></p>` : ''}<p><a class="more" href="${h.link ? esc(h.link) : `https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(h.name + ', ' + h.address)}`}" target="_blank" rel="noopener">${h.link ? L(['Book / hotel website', 'Tempah / laman hotel']) : L(['View on Google Maps', 'Lihat di Google Maps'])} →</a></p></div>`).join('')}</div>
<p class="note" style="margin-top:10px">${L(['Hotel details are provided for convenience; UG is not affiliated with these hotels. Please check rates and availability directly with the hotel.', 'Maklumat hotel disediakan untuk kemudahan; UG tidak bergabung dengan hotel ini. Sila semak harga dan kekosongan terus dengan hotel.'])}</p>
</div></section>`;

  // 14. FAQ (answers only from approved facts)
  const FAQ = [
    [['Who should attend the courses?', 'Siapa yang patut menghadiri kursus ini?'], ['The courses are for mechanics, technicians and engineers. Each course card lists who it is designed for.', 'Kursus ini untuk mekanik, juruteknik dan jurutera. Setiap kad kursus menyatakan sasaran pesertanya.']],
    [['Do I need previous electronics experience?', 'Adakah saya perlu pengalaman elektronik?'], ['Tell us your technical experience in the registration form. If you are unsure which course suits you, WhatsApp the Training Admin at +60 19-503 0744 before registering.', 'Nyatakan pengalaman teknikal anda dalam borang pendaftaran. Jika tidak pasti kursus mana yang sesuai, WhatsApp Admin Latihan di +60 19-503 0744 sebelum mendaftar.']],
    [['What is included in the training fee?', 'Apa yang termasuk dalam yuran latihan?'], ['Hands-on training, lunch, use of training tools and equipment during the course, and a Certificate of Completion. Accommodation is not included.', 'Latihan amali, makan tengah hari, penggunaan alatan dan peralatan latihan semasa kursus, dan Sijil Tamat Kursus. Penginapan tidak termasuk.']],
    [['What free gifts are included in the ECU course?', 'Apakah hadiah percuma dalam kursus ECU?'], ['Each Automotive ECU Electronic Repair participant receives an Automotive ECU Training Unit, a Soldering Practice Board and an ECU Simulator, worth RM1,500 in total, included in the RM3,000 fee, to take home after completing the course.', 'Setiap peserta Pembaikan Elektronik ECU Automotif menerima Unit Latihan ECU Automotif, Papan Latihan Soldering dan Simulator ECU, bernilai RM1,500 kesemuanya, termasuk dalam yuran RM3,000, untuk dibawa pulang selepas tamat kursus.']],
    [['How do I reserve a seat?', 'Bagaimana saya menempah tempat?'], ['Register online, then pay the 50% booking deposit within 48 hours. Your seat is confirmed once the Training Admin verifies your payment.', 'Daftar dalam talian, kemudian bayar deposit tempahan 50% dalam tempoh 48 jam. Tempat anda disahkan selepas Admin Latihan mengesahkan bayaran.']],
    [['When must I pay the remaining balance?', 'Bilakah saya perlu membayar baki?'], ['No later than seven days before the course starts. Registrations made within seven days of the course require full payment.', 'Selewat-lewatnya tujuh hari sebelum kursus bermula. Pendaftaran dalam tempoh tujuh hari sebelum kursus memerlukan bayaran penuh.']],
    [['Can I claim through HRDF?', 'Bolehkah saya tuntut melalui HRDF?'], ['Eligible employers may apply for training grants through HRD Corp, subject to applicable eligibility requirements and approval. Choose “HRD Corp / HRDF” in the form and contact the Training Admin for quotations and documents.', 'Majikan yang layak boleh memohon geran latihan melalui HRD Corp, tertakluk kepada syarat kelayakan dan kelulusan. Pilih “HRD Corp / HRDF” dalam borang dan hubungi Admin Latihan untuk sebut harga dan dokumen.']],
    [['Is lunch provided?', 'Adakah makan tengah hari disediakan?'], ['Yes, lunch is included.', 'Ya, makan tengah hari disediakan.']],
    [['Is accommodation included?', 'Adakah penginapan disediakan?'], ['No. Accommodation is not included in the training fee; participants book their own hotels. See the nearby hotels above.', 'Tidak. Penginapan tidak termasuk dalam yuran latihan; peserta menempah hotel sendiri. Lihat senarai hotel berdekatan di atas.']],
    [['Can international participants register?', 'Bolehkah peserta antarabangsa mendaftar?'], ['Yes. Choose your country in the form and enter your WhatsApp number with its country code. Fees are in MYR. You can ask for an invitation letter or payment assistance; international enquiries: +60 19-503 0744. Training is in Bahasa Melayu with English technical terms.', 'Ya. Pilih negara anda dalam borang dan masukkan nombor WhatsApp dengan kod negara. Yuran dalam MYR. Anda boleh meminta surat jemputan atau bantuan bayaran; pertanyaan antarabangsa: +60 19-503 0744. Latihan dalam Bahasa Melayu dengan istilah teknikal Inggeris.']],
    [['Will I receive a certificate?', 'Adakah saya akan menerima sijil?'], ['Yes, a Certificate of Completion is included.', 'Ya, Sijil Tamat Kursus disediakan.']],
    [['What happens if a course is fully booked?', 'Apa berlaku jika kursus penuh?'], ['You can join the waiting list without paying. We will contact you if a seat becomes available.', 'Anda boleh menyertai senarai menunggu tanpa bayaran. Kami akan menghubungi anda jika ada tempat kosong.']],
    [['What happens if UG cancels a course?', 'Apa berlaku jika UG membatalkan kursus?'], ['You can choose a full refund or a transfer to another session.', 'Anda boleh memilih bayaran balik penuh atau pindah ke sesi lain.']],
    [['How can I contact the training administrator?', 'Bagaimana saya boleh menghubungi admin latihan?'], ['Call or WhatsApp the Training Admin at +60 19-503 0744.', 'Telefon atau WhatsApp Admin Latihan di +60 19-503 0744.']],
  ];
  const faq = `<section class="sec white faq" id="faq"><div class="wrap">
<div class="sec-head"><div><div class="kicker red">FAQ</div><h2>${L(['Frequently asked questions', 'Soalan lazim'])}</h2></div></div>
${FAQ.map(([qq, a]) => `<details><summary>${L(qq)}</summary><div><p>${L(a)}</p></div></details>`).join('')}
</div></section>`;

  // 15. UPCOMING
  const upcoming = `<section class="sec tight" id="upcoming"><div class="wrap"><span id="industrial-electronic-repair"></span><span id="plc-troubleshooting"></span><span id="auto-levels"></span><span id="industrial-levels"></span><span id="corporate"></span>
<div class="cta-band"><div><h2>${L(['More programmes coming', 'Lebih banyak program akan datang'])}</h2><p>${L(['Additional technical training programmes will be announced on our official website throughout 2027.', 'Program latihan teknikal tambahan akan diumumkan di laman web rasmi kami sepanjang 2027.'])}</p></div>
<a class="btn line" href="${waLink(lang === 'en' ? 'Hi UG, please notify me about new training programmes in 2027' : 'Hi UG, sila maklumkan saya tentang program latihan baharu 2027')}">${L(['Notify me on WhatsApp', 'Maklumkan saya di WhatsApp'])}</a></div></div></section>`;

  // 16. CONTACT
  const contact = `<section class="sec dark" id="contact"><div class="wrap svc-grid">
<div><div class="kicker" style="color:#ffb3b8">${L(['Training Admin', 'Admin Latihan'])}</div><h2>${L(['Questions? Talk to our Training Admin', 'Ada soalan? Hubungi Admin Latihan kami'])}</h2>
<p>${L(['For payment instructions, HRDF claims, corporate quotations, invoices or anything else about UG Technical Training 2027.', 'Untuk arahan bayaran, tuntutan HRDF, sebut harga korporat, invois atau apa-apa berkaitan Latihan Teknikal UG 2027.'])}</p>
<p class="big" style="color:#fff">+60 19-503 0744</p>
<div class="contact-cta"><a class="btn" href="tel:${ADMIN.tel}">${L(['Call now', 'Telefon sekarang'])}</a><a class="btn wa" href="${waLink(lang === 'en' ? 'Hi UG, I would like to ask about Technical Training 2027' : 'Hi UG, saya ingin bertanya tentang Latihan Teknikal 2027')}">WhatsApp</a><a class="btn ghost" href="#register">${L(['Register Now', 'Daftar Sekarang'])}</a></div></div>
<div><p><b>${L(['Email', 'Email'])}:</b> <a href="mailto:${ADMIN.email}" style="color:#fff">${ADMIN.email}</a></p><p><b>${L(['Address', 'Alamat'])}:</b> ${esc(CENTRE.address)}</p></div>
</div></section>
<a class="wa-float tr" href="${waLink(lang === 'en' ? 'Hi UG, I would like to ask about Technical Training 2027' : 'Hi UG, saya ingin bertanya tentang Latihan Teknikal 2027')}" aria-label="WhatsApp +60 19-503 0744">${waSvg}</a>`;

  return [hero, nav, highlights, hrdf, courses, gifts, calendar, seats, form, terms, trainers, gallery, location, hotels, faq, upcoming, contact].join('\n');
}

function i18n(lang) {
  const T = {
    en: { checking: 'Checking…', seatsLeft: (n, m) => `${n} of ${m} seats available`, max: 'Max 8', open: 'Registration Open', limited: 'Limited Seats', full: 'Fully Booked', waiting: 'Waiting List', closed: 'Registration Closed', completed: 'Completed', cancelled: 'Cancelled', soon: 'Coming Soon', offline: 'Live seat availability is not connected yet. Please WhatsApp the Training Admin to book.', updated: 'Seat availability updated', chooseSession: 'Choose a session', chooseCourse: 'Choose a course first', joinWait: '(waiting list)', fee: 'Total training fee', deposit: 'Required booking deposit', balance: 'Remaining balance', depDl: 'Deposit payment deadline', balDl: 'Balance payment deadline', seats: 'Available seats', funding: 'Funding method', fullPay: 'Full payment required (registration within 7 days of the course)', tbc: 'To be confirmed by the Training Admin', none: 'Not required (waiting list)', gift: 'Includes FREE GIFTS worth RM1,500.', estimate: 'Estimate. Final amounts and deadlines are calculated by our system when you submit.', sending: 'Submitting…', submit: 'Submit registration', fix: 'Please check the highlighted fields.', network: 'Could not reach the registration service. Please check your connection and try again. If it keeps failing, WhatsApp the Training Admin.', doneTitle: 'Registration received', doneWait: 'You are on the waiting list', yourId: 'Your Registration ID', emailNote: 'A copy has been sent to your email (please also check the spam folder).', emailFail: 'We saved your registration, but the email could not be sent yet. We will resend it automatically.', next: 'Next step', nextStd: 'Pay the booking deposit by the deadline. Contact the Training Admin for payment instructions. Your seat is confirmed after payment verification.', nextSponsor: 'Our Training Admin will contact you about payment arrangements. Your seat is confirmed after admin confirmation.', nextWait: 'No payment is needed now. We will contact you if a seat becomes available.', waMsg: (id) => `Hi UG Training Admin, my Registration ID is ${id}. Please send payment instructions.`, waBtn: 'WhatsApp the Training Admin', status: 'Registration status', course: 'Course', dates: 'Training date', country: 'Please choose a country from the list.', mtz: 'MYT' },
    ms: { checking: 'Menyemak…', seatsLeft: (n, m) => `${n} daripada ${m} tempat kosong`, max: 'Maks 8', open: 'Pendaftaran Dibuka', limited: 'Tempat Terhad', full: 'Penuh', waiting: 'Senarai Menunggu', closed: 'Pendaftaran Ditutup', completed: 'Selesai', cancelled: 'Dibatalkan', soon: 'Akan Datang', offline: 'Kekosongan tempat secara langsung belum disambungkan. Sila WhatsApp Admin Latihan untuk tempahan.', updated: 'Kekosongan dikemas kini', chooseSession: 'Pilih sesi', chooseCourse: 'Pilih kursus dahulu', joinWait: '(senarai menunggu)', fee: 'Jumlah yuran latihan', deposit: 'Deposit tempahan diperlukan', balance: 'Baki bayaran', depDl: 'Tarikh akhir bayaran deposit', balDl: 'Tarikh akhir bayaran baki', seats: 'Tempat kosong', funding: 'Kaedah pembiayaan', fullPay: 'Bayaran penuh diperlukan (pendaftaran dalam 7 hari sebelum kursus)', tbc: 'Akan disahkan oleh Admin Latihan', none: 'Tidak diperlukan (senarai menunggu)', gift: 'Termasuk HADIAH PERCUMA bernilai RM1,500.', estimate: 'Anggaran. Jumlah dan tarikh akhir muktamad dikira oleh sistem kami semasa anda menghantar.', sending: 'Menghantar…', submit: 'Hantar pendaftaran', fix: 'Sila semak ruangan yang ditanda.', network: 'Tidak dapat menghubungi sistem pendaftaran. Sila semak sambungan dan cuba lagi. Jika masih gagal, WhatsApp Admin Latihan.', doneTitle: 'Pendaftaran diterima', doneWait: 'Anda dalam senarai menunggu', yourId: 'ID Pendaftaran anda', emailNote: 'Salinan telah dihantar ke email anda (sila semak juga folder spam).', emailFail: 'Pendaftaran anda telah disimpan, tetapi email belum dapat dihantar. Kami akan menghantarnya semula secara automatik.', next: 'Langkah seterusnya', nextStd: 'Bayar deposit tempahan sebelum tarikh akhir. Hubungi Admin Latihan untuk arahan bayaran. Tempat anda disahkan selepas pengesahan bayaran.', nextSponsor: 'Admin Latihan kami akan menghubungi anda tentang susunan bayaran. Tempat anda disahkan selepas pengesahan admin.', nextWait: 'Tiada bayaran diperlukan sekarang. Kami akan menghubungi anda jika ada tempat kosong.', waMsg: (id) => `Hi Admin Latihan UG, ID Pendaftaran saya ${id}. Mohon arahan bayaran.`, waBtn: 'WhatsApp Admin Latihan', status: 'Status pendaftaran', course: 'Kursus', dates: 'Tarikh latihan', country: 'Sila pilih negara daripada senarai.', mtz: 'MYT' },
  }[lang];
  // functions → strings handled in client; serialise with templates
  return `window.UGT_I18N={${Object.entries(T).map(([k, v]) => `${JSON.stringify(k)}:${typeof v === 'function' ? v.toString() : JSON.stringify(v)}`).join(',')}};`;
}

function jsonLd(lang) {
  const graph = COURSES.map((c) => ({
    '@type': 'Course', '@id': `${SITE}/training#${c.anchor}`, name: lang === 'en' ? c.title[0] : c.title[1], description: lang === 'en' ? c.desc[0] : c.desc[1],
    inLanguage: 'ms', provider: { '@id': `${SITE}/#org` },
    offers: { '@type': 'Offer', category: 'Paid', price: c.fee, priceCurrency: 'MYR' },
    hasCourseInstance: SESSIONS.filter((s) => s.course === c.id).map((s) => ({
      '@type': 'CourseInstance', courseMode: 'Onsite', startDate: s.start, endDate: s.end, courseSchedule: { '@type': 'Schedule', repeatFrequency: 'P1D', startTime: '09:30', endTime: '17:00', duration: `P${c.days}D` },
      location: { '@type': 'Place', name: 'UG Training Centre', address: { '@type': 'PostalAddress', streetAddress: 'No. 13A, Lorong Sejati, Sejati Waterfront', postalCode: '36000', addressLocality: 'Teluk Intan', addressRegion: 'Perak', addressCountry: 'MY' } },
      offers: { '@type': 'Offer', price: c.fee, priceCurrency: 'MYR', url: `${SITE}/training#register`, availability: 'https://schema.org/InStock' },
    })),
  }));
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;
}

function build(lang) {
  const file = path.join(DIST, lang === 'en' ? 'training.html' : 'ms/training.html');
  if (!fs.existsSync(file)) { console.warn('[training] skip, missing', file); return; }
  const src = fs.readFileSync(file, 'utf8');
  const i = src.indexOf('<main id="main">'), j = src.indexOf('</main>');
  if (i < 0 || j < 0) throw new Error('[training] could not find <main> in ' + file);
  let head = src.slice(0, i), foot = src.slice(j + '</main>'.length);
  const title = lang === 'en' ? 'UG Technical Training 2027 | Automotive ECU Repair, CAN Bus & Oscilloscope Training Malaysia' : 'Latihan Teknikal UG 2027 | Kursus Pembaikan ECU Automotif, CAN Bus & Oscilloscope Malaysia';
  const desc = lang === 'en' ? 'Automotive ECU repair course Malaysia, CAN Bus troubleshooting, oscilloscope training for mechanics and basic electrical troubleshooting in Teluk Intan, Perak. Max 8 per class, HRDF claimable subject to eligibility. Register online.' : 'Kursus pembaikan ECU automotif, troubleshooting CAN Bus, oscilloscope untuk mekanik dan asas troubleshooting elektrik di Teluk Intan, Perak. Maks 8 peserta, boleh tuntut HRDF tertakluk kelayakan. Daftar dalam talian.';
  head = head.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(desc)}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)}`).replace(/(<meta name="twitter:title" content=")[^"]*/, `$1${esc(title)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(desc)}`).replace(/(<meta name="twitter:description" content=")[^"]*/, `$1${esc(desc)}`)
    .replace('</head>', `<meta name="keywords" content="Automotive ECU Repair Course Malaysia, ECU Repair Training, Automotive Electronics Training, CAN Bus Troubleshooting Course, Oscilloscope Training for Mechanics, Basic Electrical Troubleshooting Course, HRDF Claimable Automotive Training, Technical Training Teluk Intan">
<link rel="stylesheet" href="/training-assets/training.css?v=${VERSION}">
${jsonLd(lang)}
</head>`);
  // the site's own small WhatsApp button is replaced by the training one (always visible)
  foot = foot.replace(/<a class="wa-float"[\s\S]*?<\/a>/, '');
  const statics = { lang, sessions: SESSIONS.filter((s) => !s.break).map((s) => ({ id: s.id, courseId: s.course, start: s.start, end: s.end })), courses: COURSES.map((c) => ({ id: c.id, name: lang === 'en' ? c.title[0] : c.title[1], fee: c.fee, deposit: c.deposit, days: c.days, gift: c.gift })) };
  const scripts = `<script>${i18n(lang)}window.UGT_STATIC=${JSON.stringify(statics).replace(/</g, '\\u003c')};</script><script src="/training-assets/training.js?v=${VERSION}" defer></script>`;
  const out = head + `<main id="main">\n${page(lang)}\n</main>` + foot.replace('</body>', scripts + '\n</body>');
  fs.writeFileSync(file, out);
  console.log('[training] wrote', path.relative(process.cwd(), file), Math.round(out.length / 1024) + ' KB');
}

const VERSION = '2027.1.1';
fs.mkdirSync(path.join(DIST, 'training-assets'), { recursive: true });
for (const f of ['training.css', 'training.js']) fs.copyFileSync(path.join(HERE, f), path.join(DIST, 'training-assets', f));
build('en');
build('ms');
