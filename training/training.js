/* UG Technical Training 2027 — page behaviour (no dependencies) */
(function () {
  'use strict';
  var T = window.UGT_I18N, S = window.UGT_STATIC, lang = S.lang;
  var API = '/api/training';
  var MON = lang === 'en' ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] : ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];
  var STATUS = { 'Registration Open': ['open', T.open], 'Limited Seats': ['limited', T.limited], 'Fully Booked': ['full', T.full], 'Waiting List': ['waiting', T.waiting], 'Registration Closed': ['closed', T.closed], 'Completed': ['completed', T.completed], 'Cancelled': ['cancelled', T.cancelled], 'Coming Soon': ['soon', T.soon] };
  var REGISTRABLE = ['Registration Open', 'Limited Seats', 'Fully Booked', 'Waiting List'];
  var catalog = null; // live data from the backend
  var started = Date.now();
  var key = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : (Date.now().toString(36) + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2));
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var rm = function (n) { return 'RM' + Number(n || 0).toLocaleString('en-MY', { maximumFractionDigits: 2 }); };

  function fmtRange(a, b) {
    var x = a.split('-').map(Number), y = b.split('-').map(Number);
    if (a === b) return x[2] + ' ' + MON[x[1] - 1] + ' ' + x[0];
    return x[1] === y[1] ? x[2] + '–' + y[2] + ' ' + MON[x[1] - 1] + ' ' + x[0] : x[2] + ' ' + MON[x[1] - 1] + ' – ' + y[2] + ' ' + MON[y[1] - 1] + ' ' + x[0];
  }
  function myt(ymd) { return new Date(ymd + 'T00:00:00+08:00'); }
  function fmtStamp(d) {
    try { return new Intl.DateTimeFormat(lang === 'en' ? 'en-MY' : 'ms-MY', { timeZone: 'Asia/Kuala_Lumpur', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(d) + ' (' + T.mtz + ')'; }
    catch (e) { return d.toISOString(); }
  }
  function stampToDate(s) { var m = String(s || '').match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}):(\d{2})/); return m ? new Date(m[1] + 'T' + m[2] + ':' + m[3] + ':00+08:00') : null; }
  function courseOf(id) { return (catalog ? catalog.courses : S.courses).filter(function (c) { return c.id === id; })[0]; }
  function sessionsOf(cid) { return (catalog ? catalog.sessions : S.sessions).filter(function (s) { return s.courseId === cid; }); }
  function sessionById(id) { return (catalog ? catalog.sessions : S.sessions).filter(function (s) { return s.id === id; })[0]; }

  /* ---------- live seat availability ---------- */
  function paintStatus() {
    var list = catalog ? catalog.sessions : [];
    $$('[data-st]').forEach(function (el) {
      var s = list.filter(function (x) { return x.id === el.getAttribute('data-st'); })[0];
      var st = s ? STATUS[s.status] || ['soon', s.status] : ['soon', T.soon];
      el.className = 'st ' + st[0]; el.textContent = st[1];
    });
    $$('[data-seat]').forEach(function (el) {
      var s = list.filter(function (x) { return x.id === el.getAttribute('data-seat'); })[0];
      el.textContent = s ? T.seatsLeft(s.available, s.max) : (el.classList.contains('seatline') ? '' : T.max);
    });
    $$('a[data-session]').forEach(function (a) {
      var s = list.filter(function (x) { return x.id === a.getAttribute('data-session'); })[0];
      var ok = s && REGISTRABLE.indexOf(s.status) >= 0;
      a.style.display = ok || !catalog ? '' : 'none';
    });
    var grid = $('#seatgrid');
    if (!catalog) { grid.innerHTML = '<p class="note">' + esc(T.offline) + '</p>'; return; }
    var now = new Date();
    var up = catalog.sessions.filter(function (s) { return myt(s.end) >= new Date(now.getTime() - 86400000); });
    grid.innerHTML = up.map(function (s) {
      var c = courseOf(s.courseId) || { name: s.courseId };
      var st = STATUS[s.status] || ['soon', s.status];
      var pct = Math.round(100 * (s.max - s.available) / s.max);
      return '<div class="seat"><b style="color:var(--navy)">' + esc(c.name) + '</b><span class="note">' + esc(fmtRange(s.start, s.end)) + '</span><span class="n">' + s.available + '<small style="font-size:15px;color:var(--muted)"> / ' + s.max + '</small></span><div class="bar" aria-hidden="true"><i style="width:' + pct + '%"></i></div><span class="st ' + st[0] + '">' + esc(st[1]) + '</span>' +
        (REGISTRABLE.indexOf(s.status) >= 0 ? '<a class="more" href="#register" data-course="' + esc(s.courseId) + '" data-session="' + esc(s.id) + '">' + (s.status === 'Fully Booked' || s.status === 'Waiting List' ? esc(T.waiting) : esc(lang === 'en' ? 'Register Now' : 'Daftar Sekarang')) + ' →</a>' : '') + '</div>';
    }).join('');
    $('#seatupd').textContent = T.updated + ': ' + fmtStamp(stampToDate(catalog.updated) || new Date());
  }

  function loadCatalog() {
    fetch(API + '?a=catalog', { headers: { Accept: 'application/json' } })
      .then(function (r) { return r.json(); })
      .then(function (d) { catalog = d && d.ok ? d : null; })
      .catch(function () { catalog = null; })
      .then(function () { paintStatus(); fillCourses(); fillSessions(); summary(); });
  }

  /* ---------- form ---------- */
  var form = $('#regform');
  var F = function (n) { return form.elements[n]; };
  function radio(n) { var r = form.querySelector('input[name="' + n + '"]:checked'); return r ? r.value : ''; }

  function fillCourses() {
    var sel = $('#f_courseId'), cur = sel.value;
    var list = catalog ? catalog.courses : S.courses;
    sel.innerHTML = '<option value="">' + esc(lang === 'en' ? 'Choose a course' : 'Pilih kursus') + '</option>' + list.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.name) + '</option>'; }).join('');
    if (cur) sel.value = cur;
  }
  function fillSessions(pick) {
    var sel = $('#f_sessionId'), cid = $('#f_courseId').value, cur = pick || sel.value;
    if (!cid) { sel.innerHTML = '<option value="">' + esc(T.chooseCourse) + '</option>'; $('#f_trainingDate').value = ''; return; }
    var now = new Date();
    var list = sessionsOf(cid).filter(function (s) { return catalog ? REGISTRABLE.indexOf(s.status) >= 0 : myt(s.start) > now; });
    sel.innerHTML = '<option value="">' + esc(T.chooseSession) + '</option>' + list.map(function (s) {
      var wait = catalog && (s.status === 'Fully Booked' || s.status === 'Waiting List');
      return '<option value="' + esc(s.id) + '">' + esc(fmtRange(s.start, s.end)) + (catalog ? ' · ' + esc(T.seatsLeft(s.available, s.max)) : '') + (wait ? ' ' + esc(T.joinWait) : '') + '</option>';
    }).join('');
    if (cur && list.some(function (s) { return s.id === cur; })) sel.value = cur;
    var s = sessionById(sel.value);
    $('#f_trainingDate').value = s ? fmtRange(s.start, s.end) : '';
  }

  function summary() {
    var box = $('#sum'), s = sessionById($('#f_sessionId').value), c = courseOf($('#f_courseId').value);
    if (!s || !c) { box.innerHTML = '<p class="note" style="margin:0">' + esc(lang === 'en' ? 'Choose a course and session to see the payment summary.' : 'Pilih kursus dan sesi untuk melihat ringkasan bayaran.') + '</p>'; return; }
    var fee = c.fee, funding = radio('funding');
    var start = myt(s.start), now = new Date();
    var balDl = new Date(start.getTime() - 6 * 86400000 - 60000); // end of the day 7 days before start (MYT)
    var late = now > balDl;
    var waitlist = catalog && (s.status === 'Fully Booked' || s.status === 'Waiting List');
    var sponsored = funding !== 'Self-funded';
    var dep, rem, ddl, bdl;
    if (waitlist) { dep = T.none; rem = '—'; ddl = '—'; bdl = '—'; }
    else if (sponsored) { dep = T.tbc; rem = T.tbc; ddl = T.tbc; bdl = T.tbc; }
    else if (late) { var d1 = new Date(Math.min(now.getTime() + 48 * 3600000, start.getTime() - 12 * 3600000)); dep = rm(fee) + ' — ' + T.fullPay; rem = rm(0); ddl = fmtStamp(d1); bdl = fmtStamp(d1); }
    else { dep = rm(fee / 2); rem = rm(fee / 2); ddl = fmtStamp(new Date(Math.min(now.getTime() + 48 * 3600000, balDl.getTime()))); bdl = fmtStamp(balDl); }
    var rows = [[T.fee, rm(fee)], [T.deposit, dep], [T.balance, rem], [T.depDl, ddl], [T.balDl, bdl], [T.seats, catalog ? T.seatsLeft(s.available, s.max) : T.max], [T.funding, form.querySelector('input[name="funding"]:checked').parentNode.textContent.trim()]];
    box.innerHTML = '<table>' + rows.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</table>' +
      (c.id === 'ECU-5D' || c.gift > 0 ? '<p class="giftline">' + esc(T.gift) + '</p>' : '') + '<p class="note" style="margin:8px 0 0">' + esc(T.estimate) + '</p>';
  }

  // country → states / dial code
  var countries = {};
  $$('#countrylist option').forEach(function (o) { countries[o.value.toLowerCase()] = { c: o.getAttribute('data-c'), d: o.getAttribute('data-d'), v: o.value }; });
  function onCountry() {
    var c = countries[String(F('country').value).trim().toLowerCase()];
    var isMY = c && c.c === 'MY';
    var sel = $('#f_region'), txt = $('#f_region_t');
    sel.style.display = isMY ? '' : 'none'; txt.style.display = isMY ? 'none' : '';
    sel.name = isMY ? 'region' : ''; txt.name = isMY ? '' : 'region'; txt.id = isMY ? 'f_region_t' : 'f_region_t';
    $('#l_region').firstChild.nodeValue = isMY ? (lang === 'en' ? 'State / Federal Territory ' : 'Negeri / Wilayah Persekutuan ') : (lang === 'en' ? 'State / Province / Region ' : 'Negeri / Wilayah ');
    $('#l_region').setAttribute('for', isMY ? 'f_region' : 'f_region_t');
    if (c) $('#f_dial').value = c.d;
  }
  function onEmployment() {
    var t = radio('employmentType'), f = $('[data-f="organisation"]');
    var lbl = f.querySelector('label');
    var need = t === 'Company / Workshop' || t === 'Student';
    lbl.innerHTML = esc(t === 'Student' ? (lang === 'en' ? 'Institution / University name' : 'Nama institusi / universiti') : (lang === 'en' ? 'Company / Workshop name' : 'Nama syarikat / bengkel')) + (need ? ' <span class="req" aria-hidden="true">*</span>' : ' <span class="hint">(' + (lang === 'en' ? 'optional' : 'pilihan') + ')</span>');
    f.style.display = t === 'Individual' ? 'none' : '';
  }
  function onFunding() { $('#corp').classList.toggle('on', radio('funding') !== 'Self-funded'); summary(); }

  function e164(dial, num) {
    var d = String(num || '').replace(/[^\d+]/g, '');
    if (d.charAt(0) === '+') return '+' + d.slice(1).replace(/\D/g, '');
    d = d.replace(/\D/g, '').replace(/^00/, '');
    if (d.indexOf(dial) === 0 && d.length > dial.length + 7) return '+' + d;
    return '+' + dial + d.replace(/^0+/, '');
  }

  function collect() {
    var dial = $('#f_dial').value;
    var c = countries[String(F('country').value).trim().toLowerCase()];
    var region = c && c.c === 'MY' ? $('#f_region').value : $('#f_region_t').value;
    var ch = function (n) { return !!(F(n) && F(n).checked); };
    var v = function (n) { return F(n) ? String(F(n).value || '').trim() : ''; };
    return {
      idempotencyKey: key, website: v('website'), elapsedMs: Date.now() - started,
      courseId: v('courseId'), sessionId: v('sessionId'),
      fullName: v('fullName'), country: c ? c.v : v('country'), region: region.trim(), city: v('city'),
      whatsapp: e164(dial, v('whatsapp')), email: v('email'), designation: v('designation'), experience: v('experience'),
      employmentType: radio('employmentType'), organisation: radio('employmentType') === 'Individual' ? '' : v('organisation'),
      funding: radio('funding'), companyAddress: v('companyAddress'), companyRegNo: v('companyRegNo'), companyTin: v('companyTin'),
      picName: v('picName'), picPhone: v('picPhone') ? e164(dial, v('picPhone')) : '', picEmail: v('picEmail'), sponsorInfo: v('sponsorInfo'),
      needAccommodation: ch('needAccommodation'), needInvitation: ch('needInvitation'), needIntlPayment: ch('needIntlPayment'),
      remarks: v('remarks'), source: v('source'),
      consentTerms: ch('consentTerms'), consentPayment: ch('consentPayment'), consentPrivacy: ch('consentPrivacy'), consentMarketing: ch('consentMarketing'),
      _countryOk: !!c
    };
  }

  function validate(d) {
    var bad = [];
    ['courseId', 'sessionId', 'fullName', 'region', 'city', 'email', 'designation', 'experience'].forEach(function (k) { if (!d[k]) bad.push(k); });
    if (!d._countryOk) bad.push('country');
    if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) bad.push('email');
    if (!/^\+[1-9]\d{7,14}$/.test(d.whatsapp)) bad.push('whatsapp');
    if ((d.employmentType === 'Company / Workshop' || d.employmentType === 'Student') && !d.organisation) bad.push('organisation');
    if (d.funding !== 'Self-funded') {
      ['companyAddress', 'picName', 'picEmail'].forEach(function (k) { if (!d[k]) bad.push(k); });
      if (!/^\+[1-9]\d{7,14}$/.test(d.picPhone)) bad.push('picPhone');
      if (d.funding !== 'Government / Agency-sponsored' && !d.companyRegNo) bad.push('companyRegNo');
      if (d.picEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.picEmail)) bad.push('picEmail');
    }
    if (!(d.consentTerms && d.consentPayment && d.consentPrivacy)) bad.push('consent');
    return bad;
  }
  function mark(fields) {
    $$('.rf .f.bad, .rf [data-f="consent"].bad').forEach(function (el) { el.classList.remove('bad'); });
    $$('.rf [aria-invalid]').forEach(function (el) { el.removeAttribute('aria-invalid'); });
    fields.forEach(function (k) {
      var w = form.querySelector('[data-f="' + k + '"]'); if (!w) return;
      w.classList.add('bad');
      if (k === 'consent') { $('#e_consent').style.display = 'block'; return; }
      var inp = w.querySelector('input:not([type=hidden]),select,textarea'); if (inp) { inp.setAttribute('aria-invalid', 'true'); inp.setAttribute('aria-describedby', 'e_' + k); }
    });
    if (fields.indexOf('consent') < 0) $('#e_consent').style.display = '';
    var first = form.querySelector('.bad'); if (first) { first.scrollIntoView({ block: 'center' }); var i = first.querySelector('input,select,textarea'); if (i) i.focus({ preventScroll: true }); }
  }
  function msg(text) { var m = $('#formmsg'); m.textContent = text || ''; m.className = 'formmsg' + (text ? ' on no' : ''); }

  function showDone(r) {
    var wait = r.type === 'Waiting List', sponsor = r.type === 'HRDF' || r.type === 'Sponsored';
    var dl = function (s) { var d = stampToDate(s); return d ? fmtStamp(d) : T.tbc; };
    var rows = [[T.course, r.course], [T.dates, fmtRange(r.start, r.end)], [T.status, r.registrationStatus], [T.fee, rm(r.fee)]];
    if (!wait) {
      rows.push([T.deposit, sponsor ? T.tbc : rm(r.requiredDeposit) + (r.type === 'Late (Full Payment)' ? ' — ' + T.fullPay : '')]);
      rows.push([T.depDl, sponsor ? T.tbc : dl(r.depositDeadline)]);
      rows.push([T.balDl, sponsor ? T.tbc : dl(r.balanceDeadline)]);
    }
    var wa = 'https://wa.me/60195030744?text=' + encodeURIComponent(T.waMsg(r.registrationId));
    var el = $('#done');
    el.innerHTML = '<h3>' + esc(wait ? T.doneWait : T.doneTitle) + '</h3><p>' + esc(T.yourId) + ':</p><p class="rid">' + esc(r.registrationId) + '</p>' +
      '<div class="sum"><table>' + rows.map(function (x) { return '<tr><td>' + esc(x[0]) + '</td><td>' + esc(x[1]) + '</td></tr>'; }).join('') + '</table>' + (r.gift && !wait ? '<p class="giftline">' + esc(T.gift) + '</p>' : '') + '</div>' +
      '<p style="margin-top:14px"><b>' + esc(T.next) + ':</b> ' + esc(wait ? T.nextWait : sponsor ? T.nextSponsor : T.nextStd) + '</p>' +
      '<p class="note">' + esc(r.emailSent === false ? T.emailFail : T.emailNote) + '</p>' +
      '<div class="btns"><a class="btn wa" href="' + wa + '">' + esc(T.waBtn) + '</a><a class="btn line" href="tel:+60195030744">+60 19-503 0744</a></div>';
    form.hidden = true; el.hidden = false; el.focus(); el.scrollIntoView({ block: 'start' });
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault(); msg('');
    var d = collect(), bad = validate(d);
    if (bad.length) { mark(bad); msg(T.fix); return; }
    mark([]);
    var btn = $('#submitbtn'); btn.disabled = true; btn.textContent = T.sending;
    delete d._countryOk;
    fetch(API + '?a=register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
      .then(function (r) { return r.json().catch(function () { return { ok: false, message: T.network }; }); })
      .then(function (r) {
        if (r && r.ok) { showDone(r); loadCatalog(); return; }
        if (r && r.fields) mark(r.fields.filter(function (f) { return f !== 'idempotencyKey'; }));
        msg((r && r.message) || T.network);
      })
      .catch(function () { msg(T.network); })
      .then(function () { btn.disabled = false; btn.textContent = T.submit; });
  });

  // "Register Now" buttons preselect course / session
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-course]'); if (!a) return;
    $('#f_courseId').value = a.getAttribute('data-course');
    fillSessions(a.getAttribute('data-session') || ''); summary();
  });
  $('#f_courseId').addEventListener('change', function () { fillSessions(); summary(); });
  $('#f_sessionId').addEventListener('change', function () { fillSessions(); summary(); });
  F('country').addEventListener('change', onCountry); F('country').addEventListener('input', onCountry);
  $$('input[name="employmentType"]').forEach(function (r) { r.addEventListener('change', onEmployment); });
  $$('input[name="funding"]').forEach(function (r) { r.addEventListener('change', onFunding); });
  form.addEventListener('input', function (e) { var w = e.target.closest('.bad'); if (w) w.classList.remove('bad'); });

  onCountry(); onEmployment(); onFunding();
  loadCatalog();
})();
