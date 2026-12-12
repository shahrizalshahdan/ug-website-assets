/**
 * UG Technical Training 2027 — registration backend (Google Apps Script)
 * Owner account: umairesources@gmail.com (authorised UG Google account)
 *
 * Two web-app deployments of this same project:
 *  1. PUBLIC API  — Execute as: Me (owner) · Who has access: Anyone
 *                   Used only by the Vercel proxy (/api/training). Every call must carry API_SECRET.
 *  2. ADMIN APP   — Execute as: User accessing the web app · Who has access: Anyone with a Google account
 *                   Only emails listed in Script Property ADMIN_EMAILS / VIEWER_EMAILS get in.
 *                   Admins also need Editor access to the spreadsheet.
 *
 * Script Properties (Project Settings → Script properties) — never stored in the Sheet:
 *   API_SECRET      long random string, same value as Vercel env GAS_SECRET
 *   ADMIN_EMAILS    comma-separated, e.g. umairesources@gmail.com
 *   VIEWER_EMAILS   optional, read-only dashboard users
 *   SPREADSHEET_ID  written by setup()
 */

var TZ = 'Asia/Kuala_Lumpur';
// One-time initial API secret: setup() copies it into Script Properties. Same value is set in Vercel env GAS_SECRET.
var INITIAL_API_SECRET = ''; // real value only in the copy given to Rizal (not stored in git)
var SHEET_NAME = 'UG Training Registration 2027';

var TABS = {
  Courses: ['Course ID', 'Course Name', 'Description', 'Syllabus', 'Duration', 'Training Fee', 'Gift Value', 'HRDF Eligibility', 'Published Status'],
  Sessions: ['Session ID', 'Course ID', 'Start Date', 'End Date', 'Training Location', 'Minimum Participants', 'Maximum Participants', 'Confirmed Participants', 'Available Seats', 'Registration Status', 'Pending Participants', 'Waiting List Count', 'Display Status', 'Admin Notes'],
  Registrations: ['Registration ID', 'Submission Date and Time', 'Participant Name', 'Country', 'State / Province', 'City', 'Employment Type', 'Company / Workshop Name', 'Designation', 'WhatsApp Number', 'Email Address', 'Technical Experience', 'Course ID', 'Course Name', 'Session ID', 'Training Start Date', 'Training End Date', 'Funding Method', 'Sponsor Information', 'Total Training Fee', 'Required Deposit', 'Deposit Received', 'Outstanding Balance', 'Deposit Deadline', 'Balance Deadline', 'Registration Status', 'Payment Status', 'Accommodation Assistance', 'Invitation Letter Request', 'Marketing Source', 'Additional Remarks', 'Consent Timestamp', 'Terms Version', 'Email Delivery Status', 'Admin Remarks', 'Last Updated',
    // extra columns (appended after the specified ones)
    'Registration Type', 'Company Details', 'International Payment Assistance', 'Marketing Consent', 'Idempotency Key', 'Source IP Hash'],
  Payments: ['Payment ID', 'Registration ID', 'Payment Date', 'Payment Type', 'Amount', 'Payment Reference', 'Receipt Reference', 'Verification Status', 'Verified By', 'Verification Date'],
  'Waiting List': ['Waiting List ID', 'Registration ID', 'Session ID', 'Queue Position', 'Date Added', 'Status'],
  Attendance: ['Registration ID', 'Session ID', 'Attendance Date', 'Attendance Status'],
  'Email Logs': ['Email ID', 'Registration ID', 'Recipient', 'CC', 'Email Type', 'Delivery Status', 'Timestamp', 'Retry Count', 'Error Details'],
  'Audit Logs': ['Timestamp', 'User', 'Action', 'Record ID', 'Previous Value', 'New Value'],
  Settings: ['Key', 'Value', 'Description']
};

var DEFAULT_SETTINGS = [
  ['REG_YEAR', '2027', 'Year used in Registration ID (UGTR-YYYY-NNNN)'],
  ['REG_COUNTER', '0', 'Last Registration ID number issued — do not edit by hand'],
  ['DEPOSIT_PERCENT', '50', 'Booking deposit as % of training fee'],
  ['DEPOSIT_HOURS', '48', 'Deposit must be paid within N hours after registration'],
  ['BALANCE_DAYS_BEFORE', '7', 'Balance due N days before course start; registrations inside this window pay in full'],
  ['REG_CLOSE_HOURS_BEFORE', '12', 'Online registration closes N hours before 00:00 of the start date (MYT)'],
  ['LIMITED_SEATS_THRESHOLD', '2', 'Show "Limited Seats" when available seats are at or below this number'],
  ['PENDING_CAP', '12', 'Max confirmed + pending registrations before new ones go to the waiting list'],
  ['ADMIN_NOTIFY_EMAIL', 'umairesources@gmail.com', 'Registration email "To" address'],
  ['TERMS_VERSION', '2027-v1-DRAFT', 'Version of terms accepted at registration'],
  ['TRAINING_LOCATION', 'UG Training Centre, No. 13A, Lorong Sejati, Sejati Waterfront, 36000 Teluk Intan, Perak, Malaysia', 'Shown in emails'],
  ['TRAINING_HOURS', '9:30 AM – 5:00 PM', 'Shown in emails'],
  ['ADMIN_PHONE', '+60 19-503 0744', 'Training Admin phone / WhatsApp'],
  ['WEBSITE', 'https://www.umairagroup.com/training', 'Shown in emails'],
  ['RATE_LIMIT_PER_HOUR', '5', 'Max registration attempts per IP per hour'],
  ['ADMIN_APP_URL', '', 'URL of the admin web-app deployment (for reference)']
];

var COURSE_SEED = [
  ['ECU-5D', 'Automotive ECU Electronic Repair', 'Five-day hands-on component-level repair of engine control units on real ECUs.', 'See website syllabus (12 modules)', 5, 3000, 1500, 'Subject to eligibility — confirm with admin', 'Published'],
  ['BET-1D', 'Basic Electrical Troubleshooting', 'One-day practical electrical troubleshooting course.', 'PENDING — syllabus not yet supplied', 1, 500, 0, 'Subject to eligibility — confirm with admin', 'Published'],
  ['CAN-1D', 'CAN Bus Troubleshooting', 'One-day course on how vehicle CAN networks work and how to find network faults.', 'See website syllabus (3 modules)', 1, 500, 0, 'Subject to eligibility — confirm with admin', 'Published'],
  ['OSC-L1', 'Oscilloscope for Car Mechanics – Level 1', 'One-day course on using an oscilloscope for vehicle diagnostics.', 'See website syllabus (5 modules)', 1, 500, 0, 'Subject to eligibility — confirm with admin', 'Published']
];

var SESSION_SEED = [
  ['UG27-S01', 'ECU-5D', '2027-01-18', '2027-01-22', 'FLAG: Thaipusam (Perak) Fri 22 Jan 2027 — management decision needed'],
  ['UG27-S02', 'ECU-5D', '2027-03-22', '2027-03-26', ''],
  ['UG27-S03', 'BET-1D', '2027-04-12', '2027-04-12', ''],
  ['UG27-S04', 'ECU-5D', '2027-05-24', '2027-05-28', ''],
  ['UG27-S05', 'OSC-L1', '2027-06-14', '2027-06-14', ''],
  ['UG27-S06', 'ECU-5D', '2027-07-12', '2027-07-16', ''],
  ['UG27-S07', 'CAN-1D', '2027-08-16', '2027-08-16', 'FLAG: Maulidur Rasul Sun 15 Aug → likely Perak replacement holiday Mon 16 Aug — management decision needed'],
  ['UG27-S08', 'ECU-5D', '2027-09-20', '2027-09-24', ''],
  ['UG27-S09', 'BET-1D', '2027-10-11', '2027-10-11', ''],
  ['UG27-S10', 'ECU-5D', '2027-11-15', '2027-11-19', ''],
  ['UG27-S11', 'OSC-L1', '2027-12-06', '2027-12-06', ''],
  ['UG27-S12', 'CAN-1D', '2027-12-20', '2027-12-20', '']
];

var REG_STATUSES = ['Pending Deposit', 'Pending Verification', 'HRDF Pending', 'Confirmed', 'Waiting List', 'Cancelled', 'Completed'];
var PAY_STATUSES = ['Unpaid', 'Deposit Paid', 'Partially Paid', 'Fully Paid', 'HRDF Pending', 'Refunded'];
var SESSION_BASE_STATUSES = ['Coming Soon', 'Registration Open', 'Registration Closed', 'Completed', 'Cancelled'];
var SEAT_HOLDING = ['Confirmed', 'Completed'];
var PENDING_STATUSES = ['Pending Deposit', 'Pending Verification', 'HRDF Pending'];
var FUNDING = ['Self-funded', 'Company-sponsored', 'HRD Corp / HRDF', 'Government / Agency-sponsored'];
var EMPLOYMENT = ['Company / Workshop', 'Self-employed', 'Individual', 'Student'];
var SOURCES = ['Facebook', 'TikTok', 'Google', 'WhatsApp', 'Previous Participant', 'Company', 'Referral', 'Others'];

/* ============================== SETUP ============================== */

/** Run once from the editor as umairesources@gmail.com. Creates the spreadsheet, tabs and seed data. */
function setup() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('SPREADSHEET_ID');
  var ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.create(SHEET_NAME);
  ss.setSpreadsheetTimeZone(TZ);
  props.setProperty('SPREADSHEET_ID', ss.getId());
  if (!props.getProperty('API_SECRET')) props.setProperty('API_SECRET', INITIAL_API_SECRET || (Utilities.getUuid() + Utilities.getUuid()));
  if (!props.getProperty('ADMIN_EMAILS')) props.setProperty('ADMIN_EMAILS', Session.getEffectiveUser().getEmail());

  Object.keys(TABS).forEach(function (name) {
    var sh = ss.getSheetByName(name) || ss.insertSheet(name);
    var head = TABS[name];
    sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold').setBackground('#0f2747').setFontColor('#ffffff');
    sh.setFrozenRows(1);
    // keep phone / ID / text columns as plain text
    sh.getRange(2, 1, Math.max(sh.getMaxRows() - 1, 1), head.length).setNumberFormat('@');
  });
  var def = ss.getSheetByName('Sheet1');
  if (def && ss.getSheets().length > 1) ss.deleteSheet(def);

  var st = ss.getSheetByName('Settings');
  if (st.getLastRow() < 2) st.getRange(2, 1, DEFAULT_SETTINGS.length, 3).setValues(DEFAULT_SETTINGS);
  var co = ss.getSheetByName('Courses');
  if (co.getLastRow() < 2) co.getRange(2, 1, COURSE_SEED.length, COURSE_SEED[0].length).setValues(COURSE_SEED.map(function (r) { return r.map(String); }));
  var se = ss.getSheetByName('Sessions');
  if (se.getLastRow() < 2) {
    var loc = 'UG Training Centre, Teluk Intan';
    se.getRange(2, 1, SESSION_SEED.length, 14).setValues(SESSION_SEED.map(function (s) {
      return [s[0], s[1], s[2], s[3], loc, '4', '8', '0', '8', 'Registration Open', '0', '0', 'Registration Open', s[4]];
    }));
  }
  // data validation for admin-edited status columns
  var reg = ss.getSheetByName('Registrations');
  setValidation_(reg, colIndex_('Registrations', 'Registration Status'), REG_STATUSES);
  setValidation_(reg, colIndex_('Registrations', 'Payment Status'), PAY_STATUSES);
  setValidation_(se, colIndex_('Sessions', 'Registration Status'), SESSION_BASE_STATUSES);
  setValidation_(co, colIndex_('Courses', 'Published Status'), ['Published', 'Unpublished']);

  ensureTriggers_();
  recountSessions_();
  Logger.log('Spreadsheet: ' + ss.getUrl());
  Logger.log('API_SECRET is in Script Properties — copy it to Vercel env GAS_SECRET.');
  return ss.getUrl();
}

function setValidation_(sh, col, list) {
  var rule = SpreadsheetApp.newDataValidation().requireValueInList(list, true).setAllowInvalid(false).build();
  sh.getRange(2, col, sh.getMaxRows() - 1, 1).setDataValidation(rule);
}

function ensureTriggers_() {
  var have = ScriptApp.getProjectTriggers().map(function (t) { return t.getHandlerFunction(); });
  if (have.indexOf('processEmailQueue') < 0) ScriptApp.newTrigger('processEmailQueue').timeBased().everyMinutes(10).create();
  if (have.indexOf('dailyMaintenance') < 0) ScriptApp.newTrigger('dailyMaintenance').timeBased().atHour(2).everyDays(1).inTimezone(TZ).create();
}

/* ============================== HELPERS ============================== */

function ss_() {
  var id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  if (!id) throw new Error('Run setup() first');
  return SpreadsheetApp.openById(id);
}
function sheet_(name) { return ss_().getSheetByName(name); }
function colIndex_(tab, header) { return TABS[tab].indexOf(header) + 1; }

function readTab_(tab) {
  var sh = sheet_(tab);
  var last = sh.getLastRow();
  if (last < 2) return [];
  var head = TABS[tab];
  var vals = sh.getRange(2, 1, last - 1, head.length).getDisplayValues();
  return vals.map(function (row, i) {
    var o = { _row: i + 2 };
    head.forEach(function (h, j) { o[h] = row[j]; });
    return o;
  }).filter(function (o) { return o[head[0]] !== ''; });
}

function writeRow_(tab, rowNum, obj) {
  var head = TABS[tab];
  var sh = sheet_(tab);
  var cur = sh.getRange(rowNum, 1, 1, head.length).getValues()[0];
  var out = head.map(function (h, j) { return Object.prototype.hasOwnProperty.call(obj, h) ? clean_(obj[h]) : cur[j]; });
  sh.getRange(rowNum, 1, 1, head.length).setValues([out]);
}

function appendRow_(tab, obj) {
  var head = TABS[tab];
  var sh = sheet_(tab);
  var row = head.map(function (h) { return clean_(obj[h] === undefined ? '' : obj[h]); });
  sh.appendRow(row);
  return sh.getLastRow();
}

/** Spreadsheet formula-injection protection: text starting with = + - @ tab or CR is stored as literal text. */
function clean_(v) {
  if (v === null || v === undefined) return '';
  if (v instanceof Date) return fmt_(v);
  v = String(v);
  if (v.length > 2000) v = v.slice(0, 2000);
  if (/^[=+\-@\t\r]/.test(v)) v = "'" + v;
  else if (/^\d{4}-\d{2}-\d{2}/.test(v) || /^0\d+$/.test(v)) v = "'" + v; // keep dates / leading zeros as plain text
  return v;
}

function settings_() {
  var o = {};
  readTab_('Settings').forEach(function (r) { o[r.Key] = r.Value; });
  return o;
}
function setSetting_(key, value) {
  var rows = readTab_('Settings');
  for (var i = 0; i < rows.length; i++) if (rows[i].Key === key) { sheet_('Settings').getRange(rows[i]._row, 2).setValue(String(value)); return; }
  appendRow_('Settings', { Key: key, Value: value, Description: '' });
}

function fmt_(d) { return Utilities.formatDate(d, TZ, 'yyyy-MM-dd HH:mm'); }
function fmtDate_(d) { return Utilities.formatDate(d, TZ, 'd MMM yyyy'); }
function fmtNice_(d) { return Utilities.formatDate(d, TZ, "d MMM yyyy, h:mm a"); }
/** 'YYYY-MM-DD' → Date at 00:00 MYT */
function myt_(ymd) { return new Date(String(ymd).slice(0, 10) + 'T00:00:00+08:00'); }
function parseStamp_(s) { // 'yyyy-MM-dd HH:mm' MYT
  if (!s) return null;
  var m = String(s).match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}):(\d{2})/);
  return m ? new Date(m[1] + 'T' + m[2] + ':' + m[3] + ':00+08:00') : myt_(s);
}
function rm_(n) { return 'RM' + Number(n || 0).toLocaleString('en-MY', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
function num_(v) { var n = Number(String(v || '0').replace(/[^0-9.\-]/g, '')); return isNaN(n) ? 0 : n; }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function audit_(user, action, id, prev, next) {
  appendRow_('Audit Logs', { Timestamp: fmt_(new Date()), User: user, Action: action, 'Record ID': id, 'Previous Value': prev ? JSON.stringify(prev) : '', 'New Value': next ? JSON.stringify(next) : '' });
}

/* ============================== SEAT LOGIC ============================== */

function sessionCounts_(sessionId, regs) {
  regs = regs || readTab_('Registrations');
  var c = { confirmed: 0, pending: 0, waiting: 0 };
  regs.forEach(function (r) {
    if (r['Session ID'] !== sessionId) return;
    var s = r['Registration Status'];
    if (SEAT_HOLDING.indexOf(s) >= 0) c.confirmed++;
    else if (PENDING_STATUSES.indexOf(s) >= 0) c.pending++;
    else if (s === 'Waiting List') c.waiting++;
  });
  return c;
}

function regCloseTime_(session, set) {
  var hrs = num_(set.REG_CLOSE_HOURS_BEFORE || 12);
  return new Date(myt_(session['Start Date']).getTime() - hrs * 3600 * 1000);
}

/** Public-facing status derived from base status + live counts. */
function displayStatus_(session, counts, set, now) {
  now = now || new Date();
  var base = session['Registration Status'];
  var max = num_(session['Maximum Participants']) || 8;
  var end = new Date(myt_(session['End Date']).getTime() + 24 * 3600 * 1000);
  if (base === 'Cancelled') return 'Cancelled';
  if (base === 'Completed' || now >= end) return 'Completed';
  if (base === 'Coming Soon') return 'Coming Soon';
  if (base === 'Registration Closed' || now >= regCloseTime_(session, set)) return 'Registration Closed';
  var avail = max - counts.confirmed;
  if (avail <= 0) return counts.waiting > 0 ? 'Waiting List' : 'Fully Booked';
  if (avail <= num_(set.LIMITED_SEATS_THRESHOLD || 2)) return 'Limited Seats';
  return 'Registration Open';
}

function recountSessions_() {
  var set = settings_();
  var regs = readTab_('Registrations');
  var sh = sheet_('Sessions');
  readTab_('Sessions').forEach(function (s) {
    var c = sessionCounts_(s['Session ID'], regs);
    var max = num_(s['Maximum Participants']) || 8;
    var vals = [String(c.confirmed), String(Math.max(0, max - c.confirmed))];
    sh.getRange(s._row, colIndex_('Sessions', 'Confirmed Participants'), 1, 2).setValues([vals]);
    sh.getRange(s._row, colIndex_('Sessions', 'Pending Participants'), 1, 3).setValues([[String(c.pending), String(c.waiting), displayStatus_(s, c, set)]]);
  });
}

/* ============================== PUBLIC API ============================== */

function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents || '{}');
    var secret = PropertiesService.getScriptProperties().getProperty('API_SECRET');
    if (!secret || body.secret !== secret) return json_({ ok: false, code: 'UNAUTHORISED' });
    if (body.action === 'catalog') return json_(catalog_());
    if (body.action === 'register') return json_(register_(body.data || {}, body.meta || {}));
    return json_({ ok: false, code: 'UNKNOWN_ACTION' });
  } catch (err) {
    console.error(err && err.stack || err);
    return json_({ ok: false, code: 'SERVER_ERROR', message: 'The registration service had a problem. Please try again or contact the Training Admin.' });
  }
}

function doGet(e) {
  var role = role_();
  if (!role) {
    return HtmlService.createHtmlOutput('<p style="font-family:sans-serif">UG Training 2027 service. Access restricted.</p>').setTitle('UG Training 2027');
  }
  return HtmlService.createHtmlOutput(ADMIN_HTML)
    .setTitle('UG Training 2027 — Admin')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DENY);
}

function catalog_() {
  var set = settings_();
  var regs = readTab_('Registrations');
  var courses = readTab_('Courses').filter(function (c) { return c['Published Status'] === 'Published'; });
  var ids = courses.map(function (c) { return c['Course ID']; });
  var pct = num_(set.DEPOSIT_PERCENT || 50) / 100;
  var now = new Date();
  var sessions = readTab_('Sessions').filter(function (s) { return ids.indexOf(s['Course ID']) >= 0; }).map(function (s) {
    var c = sessionCounts_(s['Session ID'], regs);
    var course = courses[ids.indexOf(s['Course ID'])];
    var max = num_(s['Maximum Participants']) || 8;
    var status = displayStatus_(s, c, set, now);
    var fee = num_(course['Training Fee']);
    return {
      id: s['Session ID'], courseId: s['Course ID'], start: s['Start Date'], end: s['End Date'],
      fee: fee, deposit: Math.round(fee * pct * 100) / 100, max: max,
      available: Math.max(0, max - c.confirmed), status: status,
      open: ['Registration Open', 'Limited Seats', 'Fully Booked', 'Waiting List'].indexOf(status) >= 0
    };
  });
  return {
    ok: true, updated: fmt_(now),
    courses: courses.map(function (c) { return { id: c['Course ID'], name: c['Course Name'], days: num_(c.Duration), fee: num_(c['Training Fee']), gift: num_(c['Gift Value']), hrdf: c['HRDF Eligibility'] }; }),
    sessions: sessions
  };
}

/** Server-side validation (defence in depth — the Vercel proxy validates too). */
function validate_(d) {
  var errs = [];
  function req(k, max) { if (!d[k] || String(d[k]).trim() === '') errs.push(k); else if (String(d[k]).length > (max || 200)) errs.push(k); }
  ['fullName', 'country', 'region', 'city', 'whatsapp', 'email', 'designation', 'experience', 'employmentType', 'courseId', 'sessionId', 'funding'].forEach(function (k) { req(k, k === 'experience' ? 1000 : 200); });
  if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) errs.push('email');
  if (d.whatsapp && !/^\+[1-9]\d{7,14}$/.test(d.whatsapp)) errs.push('whatsapp');
  if (EMPLOYMENT.indexOf(d.employmentType) < 0) errs.push('employmentType');
  if (FUNDING.indexOf(d.funding) < 0) errs.push('funding');
  if ((d.employmentType === 'Company / Workshop' || d.employmentType === 'Student') && !String(d.organisation || '').trim()) errs.push('organisation');
  if (d.funding !== 'Self-funded') {
    ['companyAddress', 'picName', 'picPhone', 'picEmail'].forEach(function (k) { if (!String(d[k] || '').trim()) errs.push(k); });
    if (d.funding !== 'Government / Agency-sponsored' && !String(d.companyRegNo || '').trim()) errs.push('companyRegNo');
  }
  if (d.source && SOURCES.indexOf(d.source) < 0) errs.push('source');
  if (!(d.consentTerms === true && d.consentPayment === true && d.consentPrivacy === true)) errs.push('consent');
  return errs;
}

function rateLimited_(ipHash, set) {
  if (!ipHash) return false;
  var cache = CacheService.getScriptCache();
  var k = 'rl_' + ipHash;
  var n = num_(cache.get(k));
  if (n >= num_(set.RATE_LIMIT_PER_HOUR || 5)) return true;
  cache.put(k, String(n + 1), 3600);
  return false;
}

function register_(d, meta) {
  var set = settings_();
  var key = String(d.idempotencyKey || '').slice(0, 64);
  if (!/^[A-Za-z0-9\-]{16,64}$/.test(key)) return { ok: false, code: 'BAD_REQUEST', message: 'Missing submission key. Please reload the page.' };
  var cache = CacheService.getScriptCache();
  var cached = cache.get('idem_' + key);
  if (cached) return JSON.parse(cached);

  var errs = validate_(d);
  if (errs.length) return { ok: false, code: 'VALIDATION', fields: errs, message: 'Please check the highlighted fields.' };
  if (rateLimited_(meta.ipHash, set)) return { ok: false, code: 'RATE_LIMIT', message: 'Too many attempts. Please wait and try again, or WhatsApp the Training Admin.' };

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) return { ok: false, code: 'BUSY', message: 'The system is busy. Please try again in a minute.' };
  var result, regRow;
  try {
    // idempotency (sheet-level, survives cache expiry)
    var regs = readTab_('Registrations');
    for (var i = 0; i < regs.length; i++) if (regs[i]['Idempotency Key'] === key) { result = summary_(regs[i], set, true); break; }
    if (!result) {
      var course = readTab_('Courses').filter(function (c) { return c['Course ID'] === d.courseId && c['Published Status'] === 'Published'; })[0];
      var session = readTab_('Sessions').filter(function (s) { return s['Session ID'] === d.sessionId && s['Course ID'] === d.courseId; })[0];
      if (!course || !session) return { ok: false, code: 'NOT_AVAILABLE', message: 'This course or session is not available for registration.' };
      var counts = sessionCounts_(session['Session ID'], regs);
      var now = new Date();
      var status = displayStatus_(session, counts, set, now);
      if (['Registration Open', 'Limited Seats', 'Fully Booked', 'Waiting List'].indexOf(status) < 0) return { ok: false, code: 'CLOSED', message: 'Registration for this session is ' + status.toLowerCase() + '.' };

      // duplicate check: same session + same email or WhatsApp, not cancelled
      var email = String(d.email).trim().toLowerCase();
      var dup = regs.filter(function (r) {
        return r['Session ID'] === session['Session ID'] && r['Registration Status'] !== 'Cancelled' &&
          (String(r['Email Address']).toLowerCase() === email || String(r['WhatsApp Number']).replace(/^'/, '') === d.whatsapp);
      })[0];
      if (dup) return { ok: false, code: 'DUPLICATE', registrationId: dup['Registration ID'], message: 'You are already registered for this session (' + dup['Registration ID'] + '). Please contact the Training Admin if you need changes.' };

      var max = num_(session['Maximum Participants']) || 8;
      var cap = Math.max(max, num_(set.PENDING_CAP || 12));
      var waitlist = counts.confirmed >= max || (counts.confirmed + counts.pending) >= cap;
      var fee = num_(course['Training Fee']);
      var pct = num_(set.DEPOSIT_PERCENT || 50) / 100;
      var start = myt_(session['Start Date']);
      var balanceDeadline = new Date(start.getTime() - (num_(set.BALANCE_DAYS_BEFORE || 7) - 1) * 86400000 - 60000); // 23:59 MYT on the day N days before start
      var regClose = regCloseTime_(session, set);
      var depositDue = new Date(now.getTime() + num_(set.DEPOSIT_HOURS || 48) * 3600000);
      var sponsored = d.funding !== 'Self-funded';
      var late = now > balanceDeadline;

      var type, regStatus, payStatus, required, depDl = '', balDl = '';
      if (waitlist) {
        type = 'Waiting List'; regStatus = 'Waiting List'; payStatus = 'Unpaid'; required = 0;
      } else if (d.funding === 'HRD Corp / HRDF') {
        type = 'HRDF'; regStatus = 'HRDF Pending'; payStatus = 'HRDF Pending'; required = 0;
      } else if (sponsored) {
        type = 'Sponsored'; regStatus = 'Pending Verification'; payStatus = 'Unpaid'; required = 0;
      } else if (late) {
        type = 'Late (Full Payment)'; regStatus = 'Pending Deposit'; payStatus = 'Unpaid'; required = fee;
        depDl = new Date(Math.min(depositDue.getTime(), regClose.getTime())); balDl = depDl;
      } else {
        type = 'Standard'; regStatus = 'Pending Deposit'; payStatus = 'Unpaid'; required = Math.round(fee * pct * 100) / 100;
        depDl = new Date(Math.min(depositDue.getTime(), balanceDeadline.getTime())); balDl = balanceDeadline;
      }

      var n = num_(set.REG_COUNTER) + 1;
      var regId = 'UGTR-' + (set.REG_YEAR || '2027') + '-' + ('000' + n).slice(-Math.max(4, String(n).length));
      setSetting_('REG_COUNTER', n);

      var company = [];
      if (sponsored) company = ['Address: ' + (d.companyAddress || ''), 'Reg No: ' + (d.companyRegNo || ''), 'TIN: ' + (d.companyTin || '-'), 'PIC: ' + (d.picName || ''), 'PIC Tel: ' + (d.picPhone || ''), 'PIC Email: ' + (d.picEmail || '')];
      var rec = {
        'Registration ID': regId, 'Submission Date and Time': fmt_(now), 'Participant Name': d.fullName.trim(),
        'Country': d.country, 'State / Province': d.region, 'City': d.city, 'Employment Type': d.employmentType,
        'Company / Workshop Name': d.organisation || (d.employmentType === 'Individual' ? 'Individual' : d.employmentType === 'Self-employed' ? 'Self-employed' : ''),
        'Designation': d.designation, 'WhatsApp Number': d.whatsapp, 'Email Address': email, 'Technical Experience': d.experience,
        'Course ID': course['Course ID'], 'Course Name': course['Course Name'], 'Session ID': session['Session ID'],
        'Training Start Date': session['Start Date'], 'Training End Date': session['End Date'],
        'Funding Method': d.funding, 'Sponsor Information': d.sponsorInfo || '', 'Total Training Fee': String(fee),
        'Required Deposit': type === 'Waiting List' ? '0' : (type === 'Standard' || type === 'Late (Full Payment)' ? String(required) : 'TBC by admin'),
        'Deposit Received': '0', 'Outstanding Balance': String(fee),
        'Deposit Deadline': depDl ? fmt_(depDl) : '', 'Balance Deadline': balDl ? fmt_(balDl) : '',
        'Registration Status': regStatus, 'Payment Status': payStatus,
        'Accommodation Assistance': d.needAccommodation ? 'Yes' : 'No', 'Invitation Letter Request': d.needInvitation ? 'Yes' : 'No',
        'Marketing Source': d.source || '', 'Additional Remarks': d.remarks || '', 'Consent Timestamp': fmt_(now),
        'Terms Version': set.TERMS_VERSION || '', 'Email Delivery Status': 'Pending', 'Admin Remarks': '', 'Last Updated': fmt_(now),
        'Registration Type': type, 'Company Details': company.join(' | '), 'International Payment Assistance': d.needIntlPayment ? 'Yes' : 'No',
        'Marketing Consent': d.consentMarketing ? 'Yes' : 'No', 'Idempotency Key': key, 'Source IP Hash': meta.ipHash || ''
      };
      regRow = appendRow_('Registrations', rec);
      SpreadsheetApp.flush();

      // verify the write before reporting success
      var check = sheet_('Registrations').getRange(regRow, 1, 1, 1).getDisplayValue();
      if (check !== regId) throw new Error('Write verification failed for ' + regId);

      if (waitlist) {
        var q = readTab_('Waiting List').filter(function (w) { return w['Session ID'] === session['Session ID'] && w.Status === 'Waiting'; }).length + 1;
        appendRow_('Waiting List', { 'Waiting List ID': 'WL-' + regId.slice(5), 'Registration ID': regId, 'Session ID': session['Session ID'], 'Queue Position': String(q), 'Date Added': fmt_(now), Status: 'Waiting' });
      }
      audit_('public-form', 'REGISTER', regId, null, { session: session['Session ID'], type: type });
      recountSessions_();
      var saved = readTab_('Registrations').filter(function (r) { return r['Registration ID'] === regId; })[0];
      result = summary_(saved, set, false);
    }
  } finally {
    lock.releaseLock();
  }

  // email outside the lock; a failure never loses the registration
  if (!result.duplicateSubmit) {
    var mailOk = sendRegistrationEmail_(result.registrationId, 'initial');
    result.emailSent = mailOk;
  }
  cache.put('idem_' + key, JSON.stringify(Object.assign({}, result, { duplicateSubmit: true })), 21600);
  return result;
}

function summary_(r, set, dupSubmit) {
  return {
    ok: true, duplicateSubmit: !!dupSubmit,
    registrationId: r['Registration ID'], name: r['Participant Name'], course: r['Course Name'], courseId: r['Course ID'], sessionId: r['Session ID'],
    start: r['Training Start Date'], end: r['Training End Date'], type: r['Registration Type'],
    fee: num_(r['Total Training Fee']), requiredDeposit: r['Required Deposit'], balance: num_(r['Outstanding Balance']),
    depositDeadline: r['Deposit Deadline'], balanceDeadline: r['Balance Deadline'],
    registrationStatus: r['Registration Status'], paymentStatus: r['Payment Status'], funding: r['Funding Method'],
    adminPhone: set.ADMIN_PHONE, gift: r['Course ID'] === 'ECU-5D'
  };
}

/* ============================== EMAIL ============================== */

function sendRegistrationEmail_(regId, kind) {
  var set = settings_();
  var r = readTab_('Registrations').filter(function (x) { return x['Registration ID'] === regId; })[0];
  if (!r) return false;
  var tpl = emailTemplate_(r, set, kind);
  var emailId = 'EM-' + Utilities.getUuid().slice(0, 8);
  var prevRetries = readTab_('Email Logs').filter(function (l) { return l['Registration ID'] === regId; }).length;
  var ok = false, err = '';
  try {
    if (MailApp.getRemainingDailyQuota() < 2) throw new Error('Daily email quota reached');
    MailApp.sendEmail({
      to: set.ADMIN_NOTIFY_EMAIL || 'umairesources@gmail.com',
      cc: r['Email Address'],
      replyTo: set.ADMIN_NOTIFY_EMAIL || 'umairesources@gmail.com',
      name: 'UG Training Administration',
      subject: tpl.subject, htmlBody: tpl.html, body: tpl.text
    });
    ok = true;
  } catch (e) { err = String(e && e.message || e).slice(0, 500); }
  appendRow_('Email Logs', {
    'Email ID': emailId, 'Registration ID': regId, Recipient: set.ADMIN_NOTIFY_EMAIL, CC: r['Email Address'],
    'Email Type': tpl.type, 'Delivery Status': ok ? 'Sent' : 'Failed', Timestamp: fmt_(new Date()), 'Retry Count': String(prevRetries), 'Error Details': err
  });
  writeRow_('Registrations', r._row, { 'Email Delivery Status': ok ? 'Sent' : 'Failed', 'Last Updated': fmt_(new Date()) });
  return ok;
}

function emailTemplate_(r, set, kind) {
  var type = r['Registration Type'];
  var t = kind === 'promoted' ? 'Waiting List — Seat Offered' : type === 'Waiting List' ? 'Waiting List' : type === 'HRDF' ? 'HRDF Registration' :
    type === 'Sponsored' ? 'Corporate-sponsored Registration' : type === 'Late (Full Payment)' ? 'Late Registration — Full Payment' : 'Registration';
  var subject = '[UG Training 2027] New Registration – ' + r['Registration ID'] + ' – ' + r['Participant Name'];
  if (t !== 'Registration') subject += ' (' + t + ')';
  var dates = r['Training Start Date'] === r['Training End Date'] ? fmtDate_(myt_(r['Training Start Date'])) :
    fmtDate_(myt_(r['Training Start Date'])) + ' – ' + fmtDate_(myt_(r['Training End Date']));
  var dl = function (s) { return s ? fmtNice_(parseStamp_(s)) + ' (MYT)' : 'To be confirmed by Training Admin'; };
  var sponsoredNote = (type === 'HRDF' || type === 'Sponsored');
  var rows = [
    ['Registration ID', r['Registration ID']], ['Participant Name', r['Participant Name']], ['Company / Workshop Name', r['Company / Workshop Name'] || '-'],
    ['Country', r.Country], ['State / Province', r['State / Province']], ['City', r.City], ['WhatsApp Number', String(r['WhatsApp Number']).replace(/^'/, '')],
    ['Selected Course', r['Course Name']], ['Training Date', dates], ['Training Location', set.TRAINING_LOCATION], ['Training Hours', set.TRAINING_HOURS],
    ['Funding Method', r['Funding Method']], ['Total Training Fee', rm_(r['Total Training Fee'])],
    ['Booking Deposit', type === 'Waiting List' ? 'Not required while on the waiting list' : sponsoredNote ? 'To be confirmed by Training Admin' : rm_(r['Required Deposit']) + (type === 'Late (Full Payment)' ? ' (full payment required)' : '')],
    ['Remaining Balance', type === 'Waiting List' || sponsoredNote ? '-' : rm_(num_(r['Total Training Fee']) - num_(r['Required Deposit']))],
    ['Deposit Payment Deadline', type === 'Waiting List' ? '-' : dl(r['Deposit Deadline'])],
    ['Balance Payment Deadline', type === 'Waiting List' ? '-' : dl(r['Balance Deadline'])],
    ['Registration Status', r['Registration Status']]
  ];
  var intro = {
    'Registration': 'Your training seat will be confirmed upon verification of the required payment.',
    'Late Registration — Full Payment': 'Because this registration was made within seven days of the course, full payment is required. Your seat will be confirmed upon verification of payment.',
    'HRDF Registration': 'You selected HRD Corp / HRDF funding. Deposit requirements are not applied automatically — our Training Admin will contact you about the HRD Corp grant application and payment arrangements. Your seat is confirmed only after admin confirmation.',
    'Corporate-sponsored Registration': 'You selected sponsored funding. Our Training Admin will contact your company PIC about the quotation, invoice and payment arrangements. Your seat is confirmed only after admin confirmation.',
    'Waiting List': 'This session is currently full, so you have been placed on the waiting list. No payment is required now. We will contact you if a seat becomes available.',
    'Waiting List — Seat Offered': 'A seat has become available and has been offered to you. Please pay the required amount by the deadline below to secure it.'
  }[t];
  var gift = r['Course ID'] === 'ECU-5D' ? '<p><b>Includes FREE GIFTS worth RM1,500.</b></p>' : '';
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var html = '<div style="font-family:Arial,sans-serif;font-size:14px;color:#14283b;max-width:640px">' +
    '<p>Dear ' + esc(r['Participant Name']) + ',</p><p>Thank you for registering for Umaira Group Technical Training 2027.</p>' +
    '<p>' + esc(intro) + '</p>' + gift + '<h3 style="color:#0f2747">Registration Details</h3><table cellpadding="6" style="border-collapse:collapse;border:1px solid #dbe3ea">' +
    rows.map(function (x) { return '<tr><td style="border:1px solid #dbe3ea;background:#f4f6f8"><b>' + esc(x[0]) + '</b></td><td style="border:1px solid #dbe3ea">' + esc(x[1]) + '</td></tr>'; }).join('') +
    '</table><p>Each training session is strictly limited to eight participants.</p>' +
    '<p>For payment instructions, HRDF claims or further information, please contact our Training Admin.</p>' +
    '<p>Call / WhatsApp: ' + esc(set.ADMIN_PHONE) + '<br>Website: <a href="' + esc(set.WEBSITE) + '">' + esc(set.WEBSITE) + '</a></p>' +
    '<p>Regards,<br>Training Administration<br>Umaira Group</p></div>';
  var text = 'Dear ' + r['Participant Name'] + ',\n\nThank you for registering for Umaira Group Technical Training 2027.\n\n' + intro + '\n\n' +
    (gift ? 'Includes FREE GIFTS worth RM1,500.\n\n' : '') + 'Registration Details:\n' + rows.map(function (x) { return '- ' + x[0] + ': ' + x[1]; }).join('\n') +
    '\n\nEach training session is strictly limited to eight participants.\n\nFor payment instructions, HRDF claims or further information, please contact our Training Admin.\n\nCall / WhatsApp: ' +
    set.ADMIN_PHONE + '\nWebsite: ' + set.WEBSITE + '\n\nRegards,\nTraining Administration\nUmaira Group';
  return { subject: subject, html: html, text: text, type: t };
}

/** Time trigger (runs as owner): retries failed or queued emails, max 3 attempts each. */
function processEmailQueue() {
  var logs = readTab_('Email Logs');
  readTab_('Registrations').forEach(function (r) {
    var st = r['Email Delivery Status'];
    if (st !== 'Failed' && st !== 'Retry Queued' && st !== 'Promotion Queued') return;
    var tries = logs.filter(function (l) { return l['Registration ID'] === r['Registration ID'] && l['Delivery Status'] === 'Failed'; }).length;
    if (st === 'Failed' && tries >= 3) return;
    sendRegistrationEmail_(r['Registration ID'], st === 'Promotion Queued' ? 'promoted' : 'initial');
  });
}

function dailyMaintenance() {
  recountSessions_();
  backupSpreadsheet_();
}

/** Weekly backup copy into a "UG Training Backups" Drive folder (keeps the newest 8). */
function backupSpreadsheet_() {
  var now = new Date();
  if (Utilities.formatDate(now, TZ, 'u') !== '7') return; // Sundays
  var it = DriveApp.getFoldersByName('UG Training Backups');
  var folder = it.hasNext() ? it.next() : DriveApp.createFolder('UG Training Backups');
  DriveApp.getFileById(ss_().getId()).makeCopy(SHEET_NAME + ' backup ' + Utilities.formatDate(now, TZ, 'yyyy-MM-dd'), folder);
  var files = [], f = folder.getFiles();
  while (f.hasNext()) files.push(f.next());
  files.sort(function (a, b) { return b.getDateCreated() - a.getDateCreated(); });
  files.slice(8).forEach(function (x) { x.setTrashed(true); });
}

/* ============================== ADMIN (google.script.run) ============================== */

function role_() {
  var email = String(Session.getActiveUser().getEmail() || '').toLowerCase();
  if (!email) return null;
  var p = PropertiesService.getScriptProperties();
  var list = function (k) { return String(p.getProperty(k) || '').toLowerCase().split(/[,\s]+/).filter(String); };
  if (list('ADMIN_EMAILS').indexOf(email) >= 0) return { email: email, role: 'admin' };
  if (list('VIEWER_EMAILS').indexOf(email) >= 0) return { email: email, role: 'viewer' };
  return null;
}
function requireRole_(need) {
  var r = role_();
  if (!r) throw new Error('Access denied');
  if (need === 'admin' && r.role !== 'admin') throw new Error('Admin role required');
  return r;
}
function withLock_(fn) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) throw new Error('Another admin is updating records. Please try again.');
  try { return fn(); } finally { SpreadsheetApp.flush(); lock.releaseLock(); }
}

function adminBootstrap() {
  var me = requireRole_('viewer');
  recountSessions_();
  var regs = readTab_('Registrations').map(function (r) { delete r['Idempotency Key']; delete r['Source IP Hash']; return r; });
  return {
    me: me, settings: settings_(), courses: readTab_('Courses'), sessions: readTab_('Sessions'), registrations: regs,
    payments: readTab_('Payments'), waiting: readTab_('Waiting List'), attendance: readTab_('Attendance'),
    emails: readTab_('Email Logs').slice(-300), audit: me.role === 'admin' ? readTab_('Audit Logs').slice(-300) : [],
    lists: { reg: REG_STATUSES, pay: PAY_STATUSES, sessionBase: SESSION_BASE_STATUSES, funding: FUNDING },
    sheetUrl: ss_().getUrl()
  };
}

function findReg_(regId) {
  var r = readTab_('Registrations').filter(function (x) { return x['Registration ID'] === regId; })[0];
  if (!r) throw new Error('Registration not found: ' + regId);
  return r;
}

/** Seat confirmation guard — strictly max confirmed per session. */
function canConfirm_(r) {
  if (SEAT_HOLDING.indexOf(r['Registration Status']) >= 0) return true;
  var s = readTab_('Sessions').filter(function (x) { return x['Session ID'] === r['Session ID']; })[0];
  var max = num_(s && s['Maximum Participants']) || 8;
  return sessionCounts_(r['Session ID']).confirmed < max;
}

function adminRecordPayment(p) {
  var me = requireRole_('admin');
  return withLock_(function () {
    var r = findReg_(p.registrationId);
    var amount = num_(p.amount);
    if (!(amount > 0)) throw new Error('Amount must be more than zero');
    if (['Cancelled', 'Waiting List'].indexOf(r['Registration Status']) >= 0) throw new Error('Cannot record payment for a ' + r['Registration Status'] + ' registration. Promote it from the waiting list first.');
    if (!canConfirm_(r)) throw new Error('Session ' + r['Session ID'] + ' already has the maximum confirmed participants. Do not accept this payment — move the participant to the waiting list or another session.');
    var payId = 'PAY-' + Utilities.formatDate(new Date(), TZ, 'yyMMddHHmmss');
    appendRow_('Payments', {
      'Payment ID': payId, 'Registration ID': r['Registration ID'], 'Payment Date': p.date || Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'),
      'Payment Type': p.type || 'Deposit', Amount: String(amount), 'Payment Reference': p.reference || '', 'Receipt Reference': p.receipt || '',
      'Verification Status': 'Verified', 'Verified By': me.email, 'Verification Date': fmt_(new Date())
    });
    var paid = readTab_('Payments').filter(function (x) { return x['Registration ID'] === r['Registration ID'] && x['Verification Status'] === 'Verified' && x['Payment Type'] !== 'Refund'; })
      .reduce(function (a, x) { return a + num_(x.Amount); }, 0);
    var fee = num_(r['Total Training Fee']);
    var payStatus = paid >= fee ? 'Fully Paid' : (paid >= num_(r['Required Deposit']) && num_(r['Required Deposit']) > 0 ? 'Deposit Paid' : 'Partially Paid');
    var upd = { 'Deposit Received': String(paid), 'Outstanding Balance': String(Math.max(0, fee - paid)), 'Payment Status': payStatus, 'Last Updated': fmt_(new Date()) };
    var depositMet = paid >= (num_(r['Required Deposit']) || fee * 0.5);
    if (depositMet && SEAT_HOLDING.indexOf(r['Registration Status']) < 0) upd['Registration Status'] = 'Confirmed';
    writeRow_('Registrations', r._row, upd);
    audit_(me.email, 'PAYMENT_VERIFIED', r['Registration ID'], { paid: r['Deposit Received'], status: r['Registration Status'] }, { payId: payId, amount: amount, paid: paid, status: upd['Registration Status'] || r['Registration Status'], payStatus: payStatus });
    recountSessions_();
    return { ok: true, paymentId: payId };
  });
}

function adminUpdateRegistration(p) {
  var me = requireRole_('admin');
  return withLock_(function () {
    var r = findReg_(p.registrationId);
    var upd = { 'Last Updated': fmt_(new Date()) };
    if (p.registrationStatus && p.registrationStatus !== r['Registration Status']) {
      if (REG_STATUSES.indexOf(p.registrationStatus) < 0) throw new Error('Invalid status');
      if (p.registrationStatus === 'Confirmed' && !canConfirm_(r)) throw new Error('Session is full (8 confirmed). Cannot confirm another participant.');
      upd['Registration Status'] = p.registrationStatus;
    }
    if (p.paymentStatus && p.paymentStatus !== r['Payment Status']) {
      if (PAY_STATUSES.indexOf(p.paymentStatus) < 0) throw new Error('Invalid payment status');
      upd['Payment Status'] = p.paymentStatus;
    }
    if (typeof p.requiredDeposit !== 'undefined' && String(p.requiredDeposit) !== '' && String(p.requiredDeposit) !== r['Required Deposit']) upd['Required Deposit'] = String(num_(p.requiredDeposit));
    if (typeof p.adminRemarks === 'string') upd['Admin Remarks'] = p.adminRemarks;
    if (typeof p.depositDeadline === 'string' && p.depositDeadline) upd['Deposit Deadline'] = p.depositDeadline;
    if (typeof p.balanceDeadline === 'string' && p.balanceDeadline) upd['Balance Deadline'] = p.balanceDeadline;
    var prev = {}; Object.keys(upd).forEach(function (k) { prev[k] = r[k]; });
    writeRow_('Registrations', r._row, upd);
    if (upd['Registration Status'] === 'Cancelled') {
      readTab_('Waiting List').filter(function (w) { return w['Registration ID'] === r['Registration ID'] && w.Status === 'Waiting'; })
        .forEach(function (w) { writeRow_('Waiting List', w._row, { Status: 'Removed' }); });
    }
    audit_(me.email, 'UPDATE_REGISTRATION', r['Registration ID'], prev, upd);
    recountSessions_();
    return { ok: true };
  });
}

/** Offer a seat to a waiting-list participant: becomes Pending Deposit with fresh deadlines, email queued. */
function adminPromoteWaitlist(regId) {
  var me = requireRole_('admin');
  return withLock_(function () {
    var r = findReg_(regId);
    if (r['Registration Status'] !== 'Waiting List') throw new Error('Not on the waiting list');
    var set = settings_();
    var s = readTab_('Sessions').filter(function (x) { return x['Session ID'] === r['Session ID']; })[0];
    var c = sessionCounts_(r['Session ID']);
    if (c.confirmed >= (num_(s['Maximum Participants']) || 8)) throw new Error('Session still has no free confirmed seat.');
    var now = new Date(), fee = num_(r['Total Training Fee']);
    var start = myt_(s['Start Date']);
    var balDl = new Date(start.getTime() - (num_(set.BALANCE_DAYS_BEFORE || 7) - 1) * 86400000 - 60000);
    var due = new Date(now.getTime() + num_(set.DEPOSIT_HOURS || 48) * 3600000);
    var late = now > balDl, sponsored = r['Funding Method'] !== 'Self-funded';
    var upd = { 'Last Updated': fmt_(now), 'Email Delivery Status': 'Promotion Queued' };
    if (r['Funding Method'] === 'HRD Corp / HRDF') { upd['Registration Status'] = 'HRDF Pending'; upd['Payment Status'] = 'HRDF Pending'; upd['Registration Type'] = 'HRDF'; upd['Required Deposit'] = 'TBC by admin'; }
    else if (sponsored) { upd['Registration Status'] = 'Pending Verification'; upd['Registration Type'] = 'Sponsored'; upd['Required Deposit'] = 'TBC by admin'; }
    else {
      var close = regCloseTime_(s, set);
      upd['Registration Status'] = 'Pending Deposit';
      upd['Registration Type'] = late ? 'Late (Full Payment)' : 'Standard';
      upd['Required Deposit'] = String(late ? fee : Math.round(fee * num_(set.DEPOSIT_PERCENT || 50)) / 100);
      var dd = late ? new Date(Math.min(due.getTime(), close.getTime())) : new Date(Math.min(due.getTime(), balDl.getTime()));
      upd['Deposit Deadline'] = fmt_(dd); upd['Balance Deadline'] = fmt_(late ? dd : balDl);
    }
    writeRow_('Registrations', r._row, upd);
    readTab_('Waiting List').filter(function (w) { return w['Registration ID'] === regId && w.Status === 'Waiting'; })
      .forEach(function (w) { writeRow_('Waiting List', w._row, { Status: 'Seat Offered' }); });
    audit_(me.email, 'WAITLIST_PROMOTE', regId, { status: 'Waiting List' }, upd);
    recountSessions_();
    return { ok: true, note: 'Seat offer email will be sent by the owner account within 10 minutes.' };
  });
}

function adminRetryEmail(regId) {
  var me = requireRole_('admin');
  var r = findReg_(regId);
  writeRow_('Registrations', r._row, { 'Email Delivery Status': 'Retry Queued', 'Last Updated': fmt_(new Date()) });
  audit_(me.email, 'EMAIL_RETRY_QUEUED', regId, null, null);
  // the owner can send immediately; other admins wait for the 10-minute trigger
  if (me.email === String(Session.getEffectiveUser().getEmail()).toLowerCase() && me.email === ownerEmail_()) { sendRegistrationEmail_(regId, 'initial'); return { ok: true, note: 'Email sent.' }; }
  return { ok: true, note: 'Email queued — sent within 10 minutes.' };
}
function ownerEmail_() { try { return DriveApp.getFileById(ss_().getId()).getOwner().getEmail().toLowerCase(); } catch (e) { return ''; } }

function adminAttendance(p) {
  var me = requireRole_('admin');
  return withLock_(function () {
    var rows = readTab_('Attendance').filter(function (a) { return a['Registration ID'] === p.registrationId && a['Attendance Date'] === p.date; });
    if (rows.length) writeRow_('Attendance', rows[0]._row, { 'Attendance Status': p.status });
    else appendRow_('Attendance', { 'Registration ID': p.registrationId, 'Session ID': p.sessionId, 'Attendance Date': p.date, 'Attendance Status': p.status });
    audit_(me.email, 'ATTENDANCE', p.registrationId, null, p);
    return { ok: true };
  });
}

function adminSaveCourse(c) {
  var me = requireRole_('admin');
  return withLock_(function () {
    if (!/^[A-Z0-9\-]{3,20}$/.test(c['Course ID'] || '')) throw new Error('Course ID: 3–20 capital letters, digits or dashes');
    var ex = readTab_('Courses').filter(function (x) { return x['Course ID'] === c['Course ID']; })[0];
    var rec = {}; TABS.Courses.forEach(function (h) { if (h in c) rec[h] = c[h]; });
    if (ex) writeRow_('Courses', ex._row, rec); else appendRow_('Courses', rec);
    audit_(me.email, ex ? 'COURSE_UPDATE' : 'COURSE_ADD', c['Course ID'], ex || null, rec);
    return { ok: true };
  });
}

function adminSaveSession(s) {
  var me = requireRole_('admin');
  return withLock_(function () {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s['Start Date'] || '') || !/^\d{4}-\d{2}-\d{2}$/.test(s['End Date'] || '')) throw new Error('Dates must be YYYY-MM-DD');
    if (s['End Date'] < s['Start Date']) throw new Error('End date is before start date');
    if (SESSION_BASE_STATUSES.indexOf(s['Registration Status']) < 0) throw new Error('Invalid session status');
    var max = num_(s['Maximum Participants']);
    if (max < 1 || max > 8) throw new Error('Maximum participants must be 1–8');
    var ex = s['Session ID'] ? readTab_('Sessions').filter(function (x) { return x['Session ID'] === s['Session ID']; })[0] : null;
    if (!s['Session ID']) s['Session ID'] = 'UG' + s['Start Date'].slice(2, 4) + '-' + s['Start Date'].replace(/-/g, '').slice(4) + '-' + s['Course ID'];
    var rec = {}; ['Session ID', 'Course ID', 'Start Date', 'End Date', 'Training Location', 'Minimum Participants', 'Maximum Participants', 'Registration Status', 'Admin Notes'].forEach(function (h) { if (h in s) rec[h] = s[h]; });
    if (ex) writeRow_('Sessions', ex._row, rec); else appendRow_('Sessions', rec);
    audit_(me.email, ex ? 'SESSION_UPDATE' : 'SESSION_ADD', s['Session ID'], ex || null, rec);
    recountSessions_();
    return { ok: true };
  });
}

function adminSaveSetting(key, value) {
  var me = requireRole_('admin');
  if (key === 'REG_COUNTER') throw new Error('REG_COUNTER is managed by the system');
  var prev = settings_()[key];
  setSetting_(key, value);
  audit_(me.email, 'SETTING', key, prev, value);
  return { ok: true };
}

/** CSV export of a session's participant list (no admin remarks). */
function adminExport(sessionId) {
  var me = requireRole_('viewer');
  var cols = ['Registration ID', 'Participant Name', 'Company / Workshop Name', 'Country', 'State / Province', 'City', 'WhatsApp Number', 'Email Address', 'Designation', 'Funding Method', 'Registration Status', 'Payment Status', 'Total Training Fee', 'Deposit Received', 'Outstanding Balance'];
  var rows = readTab_('Registrations').filter(function (r) { return !sessionId || r['Session ID'] === sessionId; });
  var q = function (v) { v = String(v).replace(/^'/, ''); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
  audit_(me.email, 'EXPORT', sessionId || 'ALL', null, { rows: rows.length });
  return [cols.map(q).join(',')].concat(rows.map(function (r) { return cols.map(function (c) { return q(r[c]); }).join(','); })).join('\r\n');
}


/* ============================== ADMIN UI (single-file build) ============================== */
var ADMIN_HTML = "<!DOCTYPE html>\n<html>\n<head>\n<base target=\"_top\">\n<meta charset=\"utf-8\">\n<style>\n:root{--navy:#0f2747;--red:#db1b2a;--line:#dbe3ea;--bg:#f4f6f8;--ink:#14283b;--muted:#4f6274;--ok:#1f7a45;--warn:#a15c00}\n*{box-sizing:border-box}body{margin:0;font:14px/1.5 system-ui,-apple-system,\"Segoe UI\",Roboto,Arial,sans-serif;background:var(--bg);color:var(--ink)}\nheader{background:var(--navy);color:#fff;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;position:sticky;top:0;z-index:5}\nheader b{font-size:16px}header small{opacity:.8}\nnav{display:flex;gap:4px;flex-wrap:wrap;padding:8px 12px;background:#fff;border-bottom:1px solid var(--line);position:sticky;top:52px;z-index:4}\nnav button{border:1px solid var(--line);background:#fff;padding:8px 12px;border-radius:4px;cursor:pointer;font:600 13px inherit;font-family:inherit}\nnav button.on{background:var(--navy);color:#fff;border-color:var(--navy)}\nmain{padding:14px;max-width:1400px;margin:0 auto}\n.stats{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px;margin-bottom:16px}\n.stat{background:#fff;border:1px solid var(--line);border-radius:6px;padding:12px}.stat b{display:block;font-size:22px;color:var(--navy)}.stat span{color:var(--muted);font-size:12px;text-transform:uppercase;letter-spacing:.5px}\n.card{background:#fff;border:1px solid var(--line);border-radius:6px;padding:14px;margin-bottom:14px;overflow:auto}\nh2{font-size:17px;margin:0 0 10px;color:var(--navy)}\ntable{border-collapse:collapse;width:100%;font-size:13px}th,td{border-bottom:1px solid var(--line);padding:7px 8px;text-align:left;vertical-align:top}th{background:var(--bg);position:sticky;top:0}\ntr.click{cursor:pointer}tr.click:hover{background:#eef3f8}\n.filters{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}\ninput,select,textarea{font:inherit;padding:7px 8px;border:1px solid #b8c4cf;border-radius:4px;background:#fff;min-height:36px}\ntextarea{width:100%;min-height:60px}\nbutton.act{background:var(--red);color:#fff;border:0;border-radius:4px;padding:8px 14px;font-weight:700;cursor:pointer;min-height:36px}\nbutton.sec{background:#fff;color:var(--navy);border:1px solid var(--navy);border-radius:4px;padding:7px 12px;font-weight:600;cursor:pointer;min-height:36px}\n.pill{display:inline-block;padding:2px 8px;border-radius:10px;font-size:12px;font-weight:700;background:#eef3f8;color:var(--navy);white-space:nowrap}\n.pill.Confirmed,.pill.Fully.Paid,.pill.Sent{background:#e3f4ea;color:var(--ok)}.pill.Cancelled,.pill.Failed{background:#fdecee;color:#b3141f}.pill.Waiting{background:#fff4e0;color:var(--warn)}\n.grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px}@media(max-width:700px){.grid2{grid-template-columns:1fr}nav{top:76px}}\n.kv{display:grid;grid-template-columns:180px 1fr;gap:4px 10px;font-size:13px}.kv div:nth-child(odd){color:var(--muted)}\n#drawer{position:fixed;inset:0;background:#0007;display:none;z-index:10}#drawer.on{display:block}\n#drawer .panel{position:absolute;right:0;top:0;bottom:0;width:min(640px,100%);background:#fff;overflow:auto;padding:16px}\n#toast{position:fixed;bottom:16px;left:50%;transform:translateX(-50%);background:var(--navy);color:#fff;padding:10px 16px;border-radius:6px;display:none;z-index:20;max-width:90%}\n.muted{color:var(--muted)}.flag{color:#b3141f;font-weight:600}\nfieldset{border:1px solid var(--line);border-radius:6px;margin:0 0 12px;padding:10px}legend{font-weight:700;color:var(--navy)}\nlabel{display:block;font-size:12px;color:var(--muted);margin-bottom:2px}\n</style>\n</head>\n<body>\n<header><div><b>UG Training 2027 \u2014 Admin</b><br><small id=\"me\">Loading\u2026</small></div><div><a id=\"sheet\" style=\"color:#fff\" target=\"_blank\" rel=\"noopener\">Open Google Sheet</a> \u00b7 <button class=\"sec\" onclick=\"load()\">Refresh</button></div></header>\n<nav id=\"tabs\"></nav>\n<main id=\"view\"><p>Loading\u2026</p></main>\n<div id=\"drawer\" onclick=\"if(event.target===this)closeDrawer()\"><div class=\"panel\" id=\"panel\"></div></div>\n<div id=\"toast\"></div>\n<script>\nvar D=null, TAB='overview', F={q:'',country:'',session:'',funding:'',pay:'',status:''};\nvar TABS=[['overview','Overview'],['regs','Registrations'],['sessions','Sessions & Seats'],['courses','Courses'],['waiting','Waiting List'],['payments','Payments'],['emails','Email Logs'],['audit','Audit Logs'],['settings','Settings']];\nfunction esc(s){return String(s==null?'':s).replace(/^'/,'').replace(/[&<>\"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c]})}\nfunction n(v){var x=Number(String(v||0).replace(/[^0-9.\\-]/g,''));return isNaN(x)?0:x}\nfunction rm(v){return 'RM'+n(v).toLocaleString('en-MY')}\nfunction pill(s){return '<span class=\"pill '+esc(s)+'\">'+esc(s)+'</span>'}\nfunction toast(m){var t=document.getElementById('toast');t.textContent=m;t.style.display='block';setTimeout(function(){t.style.display='none'},4000)}\nfunction isAdmin(){return D&&D.me.role==='admin'}\nfunction call(fn,arg,done){google.script.run.withSuccessHandler(function(r){if(r&&r.note)toast(r.note);else toast('Saved');load(done)}).withFailureHandler(function(e){alert(e.message||e)})[fn](arg)}\nfunction load(after){google.script.run.withSuccessHandler(function(d){D=d;document.getElementById('me').textContent=d.me.email+' ('+d.me.role+')';document.getElementById('sheet').href=d.sheetUrl;render();if(after)after()}).withFailureHandler(function(e){document.getElementById('view').innerHTML='<div class=\"card flag\">'+esc(e.message||e)+'</div>'}).adminBootstrap()}\nfunction tabs(){document.getElementById('tabs').innerHTML=TABS.filter(function(t){return isAdmin()||['audit','settings'].indexOf(t[0])<0}).map(function(t){return '<button class=\"'+(t[0]===TAB?'on':'')+'\" onclick=\"TAB=\\''+t[0]+'\\';render()\">'+t[1]+'</button>'}).join('')}\nfunction sessName(id){var s=D.sessions.filter(function(x){return x['Session ID']===id})[0];if(!s)return id;var c=D.courses.filter(function(x){return x['Course ID']===s['Course ID']})[0];return (c?c['Course Name']:s['Course ID'])+' \u00b7 '+s['Start Date']}\nfunction active(r){return ['Cancelled','Waiting List'].indexOf(r['Registration Status'])<0}\nfunction paidOf(id){return D.payments.filter(function(p){return p['Registration ID']===id&&p['Verification Status']==='Verified'})}\nfunction render(){tabs();var v=document.getElementById('view');v.innerHTML=({overview:overview,regs:regs,sessions:sessions,courses:courses,waiting:waiting,payments:payments,emails:emails,audit:audit,settings:settings}[TAB])()}\n\nfunction overview(){\n  var R=D.registrations, act=R.filter(active);\n  var conf=R.filter(function(r){return ['Confirmed','Completed'].indexOf(r['Registration Status'])>=0});\n  var expected=act.reduce(function(a,r){return a+n(r['Total Training Fee'])},0);\n  var ver=D.payments.filter(function(p){return p['Verification Status']==='Verified'});\n  var collected=ver.reduce(function(a,p){return a+(p['Payment Type']==='Refund'?-n(p.Amount):n(p.Amount))},0);\n  var dep=ver.filter(function(p){return p['Payment Type']==='Deposit'}).reduce(function(a,p){return a+n(p.Amount)},0);\n  var open=D.sessions.filter(function(s){return ['Completed','Cancelled'].indexOf(s['Display Status'])<0});\n  var seats=open.reduce(function(a,s){return a+n(s['Available Seats'])},0);\n  var st=[['Total registrations',R.length],['Confirmed participants',conf.length],['Available seats (upcoming)',seats],['Waiting list',R.filter(function(r){return r['Registration Status']==='Waiting List'}).length],['Total expected revenue',rm(expected)],['Deposit collected',rm(dep)],['Revenue collected',rm(collected)],['Outstanding balance',rm(Math.max(0,expected-collected))]];\n  function group(key,list){var m={};list.forEach(function(r){var k=r[key]||'(blank)';m[k]=(m[k]||0)+1});return Object.keys(m).sort(function(a,b){return m[b]-m[a]}).map(function(k){return '<tr><td>'+esc(k)+'</td><td>'+m[k]+'</td></tr>'}).join('')||'<tr><td colspan=2 class=muted>No data</td></tr>'}\n  var src={};R.forEach(function(r){var k=r['Marketing Source']||'(not given)';src[k]=src[k]||{n:0,c:0};src[k].n++;if(['Confirmed','Completed'].indexOf(r['Registration Status'])>=0)src[k].c++});\n  var due=act.filter(function(r){return n(r['Outstanding Balance'])>0&&r['Payment Status']!=='HRDF Pending'}).sort(function(a,b){return (a['Deposit Deadline']||'z')<(b['Deposit Deadline']||'z')?-1:1}).slice(0,15);\n  return '<div class=\"stats\">'+st.map(function(s){return '<div class=\"stat\"><span>'+s[0]+'</span><b>'+s[1]+'</b></div>'}).join('')+'</div>'+\n  '<div class=\"card\"><h2>Upcoming sessions</h2>'+sessTable(open)+'</div>'+\n  '<div class=\"card\"><h2>Outstanding payments (follow up manually)</h2><table><tr><th>ID</th><th>Name</th><th>Session</th><th>Status</th><th>Outstanding</th><th>Deposit deadline</th><th>Balance deadline</th></tr>'+due.map(function(r){return '<tr class=\"click\" onclick=\"openReg(\\''+r['Registration ID']+'\\')\"><td>'+esc(r['Registration ID'])+'</td><td>'+esc(r['Participant Name'])+'</td><td>'+esc(sessName(r['Session ID']))+'</td><td>'+pill(r['Payment Status'])+'</td><td>'+rm(r['Outstanding Balance'])+'</td><td>'+esc(r['Deposit Deadline'])+'</td><td>'+esc(r['Balance Deadline'])+'</td></tr>'}).join('')+'</table></div>'+\n  '<div class=\"grid2\"><div class=\"card\"><h2>Participants by country</h2><table>'+group('Country',act)+'</table></div><div class=\"card\"><h2>Participants by company</h2><table>'+group('Company / Workshop Name',act)+'</table></div></div>'+\n  '<div class=\"card\"><h2>Marketing source performance</h2><table><tr><th>Source</th><th>Registrations</th><th>Confirmed</th><th>Conversion</th></tr>'+Object.keys(src).map(function(k){return '<tr><td>'+esc(k)+'</td><td>'+src[k].n+'</td><td>'+src[k].c+'</td><td>'+Math.round(src[k].c*100/src[k].n)+'%</td></tr>'}).join('')+'</table></div>';\n}\nfunction sessTable(list){return '<table><tr><th>Session</th><th>Course</th><th>Dates</th><th>Confirmed</th><th>Pending</th><th>Waiting</th><th>Available</th><th>Status</th><th>Notes</th></tr>'+list.map(function(s){var c=D.courses.filter(function(x){return x['Course ID']===s['Course ID']})[0];var low=n(s['Confirmed Participants'])<n(s['Minimum Participants']);return '<tr><td>'+esc(s['Session ID'])+'</td><td>'+esc(c?c['Course Name']:s['Course ID'])+'</td><td>'+esc(s['Start Date'])+(s['End Date']!==s['Start Date']?' \u2013 '+esc(s['End Date']):'')+'</td><td>'+esc(s['Confirmed Participants'])+' / '+esc(s['Maximum Participants'])+(low?' <span class=\"muted\">(min '+esc(s['Minimum Participants'])+')</span>':'')+'</td><td>'+esc(s['Pending Participants'])+'</td><td>'+esc(s['Waiting List Count'])+'</td><td><b>'+esc(s['Available Seats'])+'</b></td><td>'+pill(s['Display Status'])+'</td><td class=\"'+(/FLAG/.test(s['Admin Notes'])?'flag':'muted')+'\">'+esc(s['Admin Notes'])+'</td></tr>'}).join('')+'</table>'}\n\nfunction opts(list,val,blank){return (blank?'<option value=\"\">'+blank+'</option>':'')+list.map(function(x){var v=Array.isArray(x)?x[0]:x,l=Array.isArray(x)?x[1]:x;return '<option value=\"'+esc(v)+'\"'+(v===val?' selected':'')+'>'+esc(l)+'</option>'}).join('')}\nfunction uniq(key){var m={};D.registrations.forEach(function(r){if(r[key])m[r[key]]=1});return Object.keys(m).sort()}\nfunction setF(k,v){F[k]=v;render();var el=document.getElementById('f_'+k);if(el&&k==='q'){el.focus();el.setSelectionRange(v.length,v.length)}}\nfunction regs(){\n  var q=F.q.toLowerCase();\n  var list=D.registrations.filter(function(r){return (!q||[r['Participant Name'],r['Company / Workshop Name'],r['Registration ID'],r['Email Address'],r['WhatsApp Number']].join(' ').toLowerCase().indexOf(q)>=0)&&(!F.country||r.Country===F.country)&&(!F.session||r['Session ID']===F.session)&&(!F.funding||r['Funding Method']===F.funding)&&(!F.pay||r['Payment Status']===F.pay)&&(!F.status||r['Registration Status']===F.status)}).reverse();\n  return '<div class=\"card\"><div class=\"filters\"><input id=\"f_q\" placeholder=\"Search name, company, Registration ID\" value=\"'+esc(F.q)+'\" oninput=\"setF(\\'q\\',this.value)\" style=\"min-width:260px\">'+\n  '<select onchange=\"setF(\\'country\\',this.value)\">'+opts(uniq('Country'),F.country,'All countries')+'</select>'+\n  '<select onchange=\"setF(\\'session\\',this.value)\">'+opts(D.sessions.map(function(s){return [s['Session ID'],sessName(s['Session ID'])]}),F.session,'All courses / dates')+'</select>'+\n  '<select onchange=\"setF(\\'funding\\',this.value)\">'+opts(D.lists.funding,F.funding,'All funding')+'</select>'+\n  '<select onchange=\"setF(\\'pay\\',this.value)\">'+opts(D.lists.pay,F.pay,'All payment status')+'</select>'+\n  '<select onchange=\"setF(\\'status\\',this.value)\">'+opts(D.lists.reg,F.status,'All registration status')+'</select>'+\n  '<button class=\"sec\" onclick=\"exportCsv(F.session)\">Export CSV</button></div>'+\n  '<p class=\"muted\">'+list.length+' registration(s)</p><table><tr><th>ID</th><th>Submitted</th><th>Name</th><th>Company</th><th>Country</th><th>Session</th><th>Funding</th><th>Registration</th><th>Payment</th><th>Outstanding</th><th>Email</th></tr>'+\n  list.map(function(r){return '<tr class=\"click\" onclick=\"openReg(\\''+r['Registration ID']+'\\')\"><td>'+esc(r['Registration ID'])+'</td><td>'+esc(r['Submission Date and Time'])+'</td><td>'+esc(r['Participant Name'])+'</td><td>'+esc(r['Company / Workshop Name'])+'</td><td>'+esc(r.Country)+'</td><td>'+esc(sessName(r['Session ID']))+'</td><td>'+esc(r['Funding Method'])+'</td><td>'+pill(r['Registration Status'])+'</td><td>'+pill(r['Payment Status'])+'</td><td>'+rm(r['Outstanding Balance'])+'</td><td>'+pill(r['Email Delivery Status'])+'</td></tr>'}).join('')+'</table></div>';\n}\nfunction openReg(id){\n  var r=D.registrations.filter(function(x){return x['Registration ID']===id})[0];if(!r)return;\n  var pays=paidOf(id);var att=D.attendance.filter(function(a){return a['Registration ID']===id});\n  var skip={_row:1};\n  var html='<button class=\"sec\" onclick=\"closeDrawer()\" style=\"float:right\">Close</button><h2>'+esc(r['Registration ID'])+' \u2014 '+esc(r['Participant Name'])+'</h2>'+\n  '<p>'+pill(r['Registration Status'])+' '+pill(r['Payment Status'])+' '+pill('Email: '+r['Email Delivery Status'])+'</p><div class=\"kv\">'+Object.keys(r).filter(function(k){return !skip[k]}).map(function(k){return '<div>'+esc(k)+'</div><div>'+esc(r[k])+'</div>'}).join('')+'</div>'+\n  '<h2 style=\"margin-top:16px\">Payments</h2><table><tr><th>ID</th><th>Date</th><th>Type</th><th>Amount</th><th>Reference</th><th>Verified by</th></tr>'+pays.map(function(p){return '<tr><td>'+esc(p['Payment ID'])+'</td><td>'+esc(p['Payment Date'])+'</td><td>'+esc(p['Payment Type'])+'</td><td>'+rm(p.Amount)+'</td><td>'+esc(p['Payment Reference'])+' '+esc(p['Receipt Reference'])+'</td><td>'+esc(p['Verified By'])+'</td></tr>'}).join('')+'</table>';\n  if(isAdmin()){\n    html+='<fieldset><legend>Verify a payment</legend><div class=\"grid2\"><div><label>Type</label><select id=\"p_type\">'+opts(['Deposit','Balance','Full Payment','Refund'])+'</select></div><div><label>Amount (RM)</label><input id=\"p_amt\" type=\"number\" min=\"0\" step=\"0.01\"></div><div><label>Payment date</label><input id=\"p_date\" type=\"date\"></div><div><label>Bank / transfer reference</label><input id=\"p_ref\"></div><div><label>Receipt reference (Drive link or no.)</label><input id=\"p_rec\"></div></div><p class=\"muted\">Recording a verified deposit confirms the seat only if the session has fewer than '+esc((D.sessions.filter(function(s){return s['Session ID']===r['Session ID']})[0]||{})['Maximum Participants']||8)+' confirmed participants.</p><button class=\"act\" onclick=\"recPay(\\''+id+'\\')\">Record verified payment</button></fieldset>'+\n    '<fieldset><legend>Update registration</legend><div class=\"grid2\"><div><label>Registration status</label><select id=\"u_rs\">'+opts(D.lists.reg,r['Registration Status'])+'</select></div><div><label>Payment status</label><select id=\"u_ps\">'+opts(D.lists.pay,r['Payment Status'])+'</select></div><div><label>Required deposit (RM) \u2014 set for HRDF/sponsored after confirmation</label><input id=\"u_dep\" value=\"'+esc(n(r['Required Deposit'])||'')+'\"></div><div><label>Deposit deadline (yyyy-MM-dd HH:mm)</label><input id=\"u_dd\" value=\"'+esc(r['Deposit Deadline'])+'\"></div><div><label>Balance deadline (yyyy-MM-dd HH:mm)</label><input id=\"u_bd\" value=\"'+esc(r['Balance Deadline'])+'\"></div></div><label>Admin remarks (internal \u2014 never emailed)</label><textarea id=\"u_rem\">'+esc(r['Admin Remarks'])+'</textarea><button class=\"act\" onclick=\"updReg(\\''+id+'\\')\">Save changes</button></fieldset>'+\n    '<fieldset><legend>Other actions</legend>'+(r['Registration Status']==='Waiting List'?'<button class=\"act\" onclick=\"if(confirm(\\'Offer a seat to this participant?\\'))call(\\'adminPromoteWaitlist\\',\\''+id+'\\',function(){openReg(\\''+id+'\\')})\">Offer seat (promote from waiting list)</button> ':'')+'<button class=\"sec\" onclick=\"call(\\'adminRetryEmail\\',\\''+id+'\\')\">Retry / resend email</button></fieldset>'+\n    '<fieldset><legend>Attendance</legend><div class=\"grid2\"><div><label>Date</label><input id=\"a_date\" type=\"date\" value=\"'+esc(r['Training Start Date'])+'\"></div><div><label>Status</label><select id=\"a_st\">'+opts(['Present','Absent','Late','Excused'])+'</select></div></div><button class=\"sec\" onclick=\"call(\\'adminAttendance\\',{registrationId:\\''+id+'\\',sessionId:\\''+esc(r['Session ID'])+'\\',date:document.getElementById(\\'a_date\\').value,status:document.getElementById(\\'a_st\\').value},function(){openReg(\\''+id+'\\')})\">Save attendance</button><p>'+att.map(function(a){return esc(a['Attendance Date'])+': '+esc(a['Attendance Status'])}).join(' \u00b7 ')+'</p></fieldset>';\n  }\n  document.getElementById('panel').innerHTML=html;document.getElementById('drawer').classList.add('on');\n}\nfunction closeDrawer(){document.getElementById('drawer').classList.remove('on')}\nfunction val(id){return document.getElementById(id).value}\nfunction recPay(id){if(!confirm('Record this payment as VERIFIED?'))return;call('adminRecordPayment',{registrationId:id,type:val('p_type'),amount:val('p_amt'),date:val('p_date'),reference:val('p_ref'),receipt:val('p_rec')},function(){openReg(id)})}\nfunction updReg(id){call('adminUpdateRegistration',{registrationId:id,registrationStatus:val('u_rs'),paymentStatus:val('u_ps'),requiredDeposit:val('u_dep'),depositDeadline:val('u_dd'),balanceDeadline:val('u_bd'),adminRemarks:val('u_rem')},function(){openReg(id)})}\nfunction exportCsv(sid){google.script.run.withSuccessHandler(function(csv){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'}));a.download='ug-training-'+(sid||'all')+'.csv';a.click()}).withFailureHandler(function(e){alert(e.message)}).adminExport(sid||'')}\n\nfunction sessions(){\n  var s='<div class=\"card\"><h2>Sessions & seat availability</h2>'+sessTable(D.sessions)+'</div>';\n  if(isAdmin())s+='<div class=\"card\"><h2>Add or change a session</h2><div class=\"grid2\"><div><label>Existing session (blank = new)</label><select id=\"s_id\" onchange=\"fillSess(this.value)\">'+opts(D.sessions.map(function(x){return [x['Session ID'],x['Session ID']+' \u00b7 '+sessName(x['Session ID'])]}),'','\u2014 New session \u2014')+'</select></div><div><label>Course</label><select id=\"s_c\">'+opts(D.courses.map(function(c){return [c['Course ID'],c['Course Name']]}))+'</select></div><div><label>Start date</label><input id=\"s_sd\" type=\"date\"></div><div><label>End date</label><input id=\"s_ed\" type=\"date\"></div><div><label>Location</label><input id=\"s_loc\" value=\"UG Training Centre, Teluk Intan\"></div><div><label>Registration status</label><select id=\"s_st\">'+opts(D.lists.sessionBase)+'</select></div><div><label>Minimum participants</label><input id=\"s_min\" type=\"number\" value=\"4\"></div><div><label>Maximum participants (1\u20138)</label><input id=\"s_max\" type=\"number\" value=\"8\" max=\"8\"></div></div><label>Admin notes</label><input id=\"s_notes\" style=\"width:100%\"><p><button class=\"act\" onclick=\"saveSess()\">Save session</button> <button class=\"sec\" onclick=\"exportCsv(val(\\'s_id\\'))\">Export participants</button></p></div>';\n  return s;\n}\nfunction fillSess(id){var x=D.sessions.filter(function(s){return s['Session ID']===id})[0]||{};document.getElementById('s_c').value=x['Course ID']||D.courses[0]['Course ID'];document.getElementById('s_sd').value=x['Start Date']||'';document.getElementById('s_ed').value=x['End Date']||'';document.getElementById('s_loc').value=x['Training Location']||'UG Training Centre, Teluk Intan';document.getElementById('s_st').value=x['Registration Status']||'Coming Soon';document.getElementById('s_min').value=x['Minimum Participants']||4;document.getElementById('s_max').value=x['Maximum Participants']||8;document.getElementById('s_notes').value=x['Admin Notes']||''}\nfunction saveSess(){call('adminSaveSession',{'Session ID':val('s_id'),'Course ID':val('s_c'),'Start Date':val('s_sd'),'End Date':val('s_ed'),'Training Location':val('s_loc'),'Registration Status':val('s_st'),'Minimum Participants':val('s_min'),'Maximum Participants':val('s_max'),'Admin Notes':val('s_notes')})}\nfunction courses(){\n  var s='<div class=\"card\"><h2>Courses</h2><table><tr><th>ID</th><th>Name</th><th>Days</th><th>Fee</th><th>Gift value</th><th>HRDF</th><th>Published</th></tr>'+D.courses.map(function(c){return '<tr class=\"click\" onclick=\"fillCourse(\\''+c['Course ID']+'\\')\"><td>'+esc(c['Course ID'])+'</td><td>'+esc(c['Course Name'])+'</td><td>'+esc(c.Duration)+'</td><td>'+rm(c['Training Fee'])+'</td><td>'+rm(c['Gift Value'])+'</td><td>'+esc(c['HRDF Eligibility'])+'</td><td>'+pill(c['Published Status'])+'</td></tr>'}).join('')+'</table><p class=\"muted\">Courses added here appear in the website registration form and calendar automatically. Course cards with full syllabus on the page are updated with the website.</p></div>';\n  if(isAdmin())s+='<div class=\"card\"><h2>Add or change a course</h2><div class=\"grid2\"><div><label>Course ID (e.g. PLC-2D)</label><input id=\"c_id\"></div><div><label>Course name</label><input id=\"c_name\"></div><div><label>Duration (days)</label><input id=\"c_dur\" type=\"number\"></div><div><label>Training fee (RM)</label><input id=\"c_fee\" type=\"number\"></div><div><label>Gift value (RM)</label><input id=\"c_gift\" type=\"number\" value=\"0\"></div><div><label>HRDF eligibility</label><input id=\"c_hrdf\"></div><div><label>Published</label><select id=\"c_pub\">'+opts(['Published','Unpublished'])+'</select></div></div><label>Description</label><textarea id=\"c_desc\"></textarea><label>Syllabus</label><textarea id=\"c_syl\"></textarea><button class=\"act\" onclick=\"saveCourse()\">Save course</button></div>';\n  return s;\n}\nfunction fillCourse(id){if(!isAdmin())return;var c=D.courses.filter(function(x){return x['Course ID']===id})[0];[['c_id','Course ID'],['c_name','Course Name'],['c_dur','Duration'],['c_fee','Training Fee'],['c_gift','Gift Value'],['c_hrdf','HRDF Eligibility'],['c_pub','Published Status'],['c_desc','Description'],['c_syl','Syllabus']].forEach(function(p){document.getElementById(p[0]).value=c[p[1]]||''})}\nfunction saveCourse(){if(!confirm('Save course? Fee changes apply to new registrations only.'))return;call('adminSaveCourse',{'Course ID':val('c_id').toUpperCase(),'Course Name':val('c_name'),Duration:val('c_dur'),'Training Fee':val('c_fee'),'Gift Value':val('c_gift'),'HRDF Eligibility':val('c_hrdf'),'Published Status':val('c_pub'),Description:val('c_desc'),Syllabus:val('c_syl')})}\nfunction waiting(){return '<div class=\"card\"><h2>Waiting list</h2><table><tr><th>ID</th><th>Registration</th><th>Name</th><th>Session</th><th>Queue</th><th>Added</th><th>Status</th></tr>'+D.waiting.map(function(w){var r=D.registrations.filter(function(x){return x['Registration ID']===w['Registration ID']})[0]||{};return '<tr class=\"click\" onclick=\"openReg(\\''+w['Registration ID']+'\\')\"><td>'+esc(w['Waiting List ID'])+'</td><td>'+esc(w['Registration ID'])+'</td><td>'+esc(r['Participant Name'])+'</td><td>'+esc(sessName(w['Session ID']))+'</td><td>'+esc(w['Queue Position'])+'</td><td>'+esc(w['Date Added'])+'</td><td>'+pill(w.Status)+'</td></tr>'}).join('')+'</table></div>'}\nfunction payments(){return '<div class=\"card\"><h2>Payments</h2><table><tr><th>ID</th><th>Registration</th><th>Date</th><th>Type</th><th>Amount</th><th>Reference</th><th>Receipt</th><th>Status</th><th>Verified by</th><th>When</th></tr>'+D.payments.slice().reverse().map(function(p){return '<tr class=\"click\" onclick=\"openReg(\\''+p['Registration ID']+'\\')\"><td>'+esc(p['Payment ID'])+'</td><td>'+esc(p['Registration ID'])+'</td><td>'+esc(p['Payment Date'])+'</td><td>'+esc(p['Payment Type'])+'</td><td>'+rm(p.Amount)+'</td><td>'+esc(p['Payment Reference'])+'</td><td>'+esc(p['Receipt Reference'])+'</td><td>'+pill(p['Verification Status'])+'</td><td>'+esc(p['Verified By'])+'</td><td>'+esc(p['Verification Date'])+'</td></tr>'}).join('')+'</table></div>'}\nfunction emails(){return '<div class=\"card\"><h2>Email delivery logs</h2><table><tr><th>When</th><th>Registration</th><th>Type</th><th>To</th><th>CC</th><th>Status</th><th>Retry</th><th>Error</th><th></th></tr>'+D.emails.slice().reverse().map(function(e){return '<tr><td>'+esc(e.Timestamp)+'</td><td>'+esc(e['Registration ID'])+'</td><td>'+esc(e['Email Type'])+'</td><td>'+esc(e.Recipient)+'</td><td>'+esc(e.CC)+'</td><td>'+pill(e['Delivery Status'])+'</td><td>'+esc(e['Retry Count'])+'</td><td>'+esc(e['Error Details'])+'</td><td>'+(isAdmin()&&e['Delivery Status']==='Failed'?'<button class=\"sec\" onclick=\"call(\\'adminRetryEmail\\',\\''+esc(e['Registration ID'])+'\\')\">Retry</button>':'')+'</td></tr>'}).join('')+'</table></div>'}\nfunction audit(){return '<div class=\"card\"><h2>Audit logs (latest 300)</h2><table><tr><th>When</th><th>User</th><th>Action</th><th>Record</th><th>Previous</th><th>New</th></tr>'+D.audit.slice().reverse().map(function(a){return '<tr><td>'+esc(a.Timestamp)+'</td><td>'+esc(a.User)+'</td><td>'+esc(a.Action)+'</td><td>'+esc(a['Record ID'])+'</td><td><small>'+esc(a['Previous Value'])+'</small></td><td><small>'+esc(a['New Value'])+'</small></td></tr>'}).join('')+'</table></div>'}\nfunction settings(){return '<div class=\"card\"><h2>Business rules</h2><table><tr><th>Key</th><th>Value</th><th></th></tr>'+Object.keys(D.settings).map(function(k){return '<tr><td><b>'+esc(k)+'</b></td><td><input id=\"set_'+esc(k)+'\" value=\"'+esc(D.settings[k])+'\" style=\"width:100%\"'+(k==='REG_COUNTER'?' disabled':'')+'></td><td>'+(k==='REG_COUNTER'?'':'<button class=\"sec\" onclick=\"callSetting(\\''+esc(k)+'\\')\">Save</button>')+'</td></tr>'}).join('')+'</table><p class=\"muted\">API credentials are kept in Script Properties, never in the Sheet.</p></div>'}\nfunction callSetting(k){google.script.run.withSuccessHandler(function(){toast('Saved');load()}).withFailureHandler(function(e){alert(e.message)}).adminSaveSetting(k,document.getElementById('set_'+k).value)}\nload();\n</script>\n</body>\n</html>\n";
