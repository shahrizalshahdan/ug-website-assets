// UG Technical Training 2027 — page content. Pairs are [English, Bahasa Melayu].
// Sources: master prompt v1.1 (fees, dates, policies), UG course materials in Google Drive
// (Autotronik ECU course structure, Kursus_Oscilloscope_Asas, Shahrizal TTT CAN outline), umairagroup.com.
// Items marked `pending: true` are not yet verified and are shown as "to be announced".

export const ADMIN = { phone: '+60 19-503 0744', tel: '+60195030744', wa: '60195030744', email: 'umairesources@gmail.com' };

export const CENTRE = {
  name: ['UG Training Centre', 'Pusat Latihan UG'],
  // From umairagroup.com footer (HQ). FLAG: confirm the training centre is at the HQ address.
  address: 'No. 13A, Lorong Sejati, Sejati Waterfront, 36000 Teluk Intan, Perak, Malaysia',
  mapsQuery: 'No. 13A Lorong Sejati, Sejati Waterfront, 36000 Teluk Intan, Perak',
};

export const COURSES = [
  {
    id: 'ECU-5D', anchor: 'ecu-repair', days: 5, fee: 3000, deposit: 1500, gift: 1500,
    title: ['Automotive ECU Electronic Repair', 'Pembaikan Elektronik ECU Automotif'],
    desc: ['Five days of hands-on, component-level repair of engine control units. Each participant opens, studies, powers up and repairs a real ECU on the bench.',
      'Lima hari latihan amali pembaikan ECU enjin di peringkat komponen. Setiap peserta membuka, mengkaji, menghidupkan dan membaiki ECU sebenar di atas bench.'],
    objectives: [
      ['Understand ECU systems and components', 'Memahami sistem dan komponen ECU'],
      ['Diagnose ECU faults and use test equipment', 'Mendiagnosis kerosakan ECU dan menggunakan peralatan ujian'],
      ['Perform soldering, circuit tracing and programming', 'Melakukan soldering, menjejak litar dan programming'],
      ['Power up and test an ECU on the bench', 'Menghidupkan dan menguji ECU di atas bench'],
      ['Apply the knowledge in real repairs', 'Mengaplikasikan ilmu dalam pembaikan sebenar'],
    ],
    syllabus: [
      ['Opening and preparing the ECU: housing, cleaning, visual inspection', 'Membuka dan menyediakan ECU: casing, pembersihan, pemeriksaan visual'],
      ['Introduction to ECUs: types, functions, common failures, CAN and K-Line', 'Pengenalan ECU: jenis, fungsi, kerosakan biasa, CAN dan K-Line'],
      ['ECU board and components: PCB zones, passives, semiconductors, power section, MCU and memory', 'Papan dan komponen ECU: zon PCB, komponen pasif, semikonduktor, bahagian kuasa, MCU dan memori'],
      ['Test equipment and component testing: multimeter, ESR, semiconductor tester, LCR, datasheets', 'Peralatan ujian dan ujian komponen: multimeter, ESR, penguji semikonduktor, LCR, datasheet'],
      ['Soldering, desoldering and BGA reballing (through-hole and SMD)', 'Soldering, desoldering dan BGA reballing (through-hole dan SMD)'],
      ['Circuit tracing and jumper repair on input and output circuits', 'Menjejak litar dan pembaikan jumper pada litar input dan output'],
      ['Powering up the ECU on the bench and start-sequence test', 'Menghidupkan ECU di atas bench dan ujian jujukan mula'],
      ['Measurement techniques with multimeter and oscilloscope; checking the MCU clock', 'Teknik pengukuran dengan multimeter dan oscilloscope; menyemak jam MCU'],
      ['Fault finding with thermal imaging and voltage injection', 'Mengesan kerosakan dengan thermal imaging dan voltage injection'],
      ['Full repair practical on an ECU with a real fault', 'Amali pembaikan penuh pada ECU dengan kerosakan sebenar'],
      ['Comparing a faulty ECU with a working ECU', 'Membandingkan ECU rosak dengan ECU baik'],
      ['Introduction to ECU programming: firmware, EEPROM and flash', 'Pengenalan programming ECU: firmware, EEPROM dan flash'],
    ],
    // FLAG: target participants inferred from current website wording — confirm.
    target: ['Mechanics, technicians and engineers who want to repair ECUs at component level. Participants are recommended to have basic automotive electrical knowledge and CAN Bus diagnostic skills before joining.', 'Mekanik, juruteknik dan jurutera yang ingin membaiki ECU di peringkat komponen. Peserta disyorkan mempunyai asas elektrikal automotif dan kemahiran diagnostik CAN Bus sebelum menyertai kursus ini.'],
  },
  {
    id: 'BET-1D', anchor: 'basic-electrical', days: 1, fee: 500, deposit: 250, gift: 0, pending: true,
    title: ['Basic Electrical Troubleshooting', 'Asas Troubleshooting Elektrik'],
    desc: ['A one-day, hands-on course in electrical troubleshooting.', 'Kursus amali sehari mengenai troubleshooting elektrik.'],
    objectives: [], syllabus: [],
    target: ['Mechanics and technicians.', 'Mekanik dan juruteknik.'],
  },
  {
    id: 'CAN-1D', anchor: 'can-bus', days: 1, fee: 500, deposit: 250, gift: 0,
    title: ['CAN Bus Troubleshooting', 'Troubleshooting CAN Bus'],
    desc: ['A one-day course on how vehicle CAN networks work and how to find and fix network faults.', 'Kursus sehari tentang cara rangkaian CAN kenderaan berfungsi dan cara mengesan serta membaiki kerosakan rangkaian.'],
    objectives: [
      ['Understand CAN fundamentals and its role in modern vehicles', 'Memahami asas CAN dan peranannya dalam kenderaan moden'],
      ['Use a multimeter, oscilloscope and diagnostic scanner to test CAN', 'Menggunakan multimeter, oscilloscope dan scanner diagnostik untuk menguji CAN'],
      ['Perform tests and analysis for CAN-related repairs', 'Melakukan ujian dan analisis untuk pembaikan berkaitan CAN'],
    ],
    syllabus: [
      ['Basics of the CAN system: what CAN bus is, its main parts and how it works in a car', 'Asas sistem CAN: apa itu CAN bus, bahagian utama dan cara ia berfungsi dalam kereta'],
      ['Tools for checking CAN: multimeter, oscilloscope and diagnostic scanner', 'Alatan untuk menyemak CAN: multimeter, oscilloscope dan scanner diagnostik'],
      ['Troubleshooting and fixing CAN issues: common problems and how to find them', 'Troubleshooting dan membaiki masalah CAN: masalah biasa dan cara mengesannya'],
    ],
    target: ['Car mechanics and automotive technicians.', 'Mekanik kereta dan juruteknik automotif.'],
  },
  {
    id: 'OSC-L1', anchor: 'oscilloscope', days: 1, fee: 500, deposit: 250, gift: 0,
    title: ['Oscilloscope for Car Mechanics – Level 1', 'Oscilloscope untuk Mekanik Kereta – Tahap 1'],
    desc: ['A one-day course on using an oscilloscope for vehicle diagnostics, from basic settings to reading sensor and actuator waveforms.', 'Kursus sehari menggunakan oscilloscope untuk diagnostik kenderaan, daripada tetapan asas hingga membaca waveform sensor dan aktuator.'],
    objectives: [
      ['Understand how an oscilloscope works and what it is for', 'Memahami prinsip asas oscilloscope dan fungsinya'],
      ['Set up the oscilloscope correctly', 'Mengenal pasti dan mengkonfigurasi tetapan oscilloscope yang betul'],
      ['Analyse waveforms from key sensors and actuators', 'Menganalisis waveform sensor dan aktuator utama'],
      ['Diagnose electronic component and wiring faults', 'Mendiagnosis kerosakan komponen elektronik dan isu wiring'],
      ['Apply a structured troubleshooting method (A.D.E.K.)', 'Mengaplikasikan teknik troubleshooting berstruktur (A.D.E.K.)'],
    ],
    syllabus: [
      ['Introduction to the oscilloscope: types, terms and basic configuration', 'Pengenalan oscilloscope: jenis, istilah dan konfigurasi asas'],
      ['Basic functions: reading waveforms, probes and connections, cursors and saving', 'Fungsi asas: membaca waveform, probe dan sambungan, cursor dan simpan waveform'],
      ['Sensors and components: CKP/CMP, MAF, knock sensor, VSS, injector and ignition coil', 'Sensor dan komponen: CKP/CMP, MAF, knock sensor, VSS, injector dan ignition coil'],
      ['Practical on a vehicle: CKP/CMP, injector and ignition waveforms', 'Amali pada kenderaan: waveform CKP/CMP, injector dan ignition'],
      ['Waveform analysis and troubleshooting: wiring faults, ECU drivers, noise', 'Analisis waveform dan troubleshooting: kerosakan wiring, driver ECU, noise'],
    ],
    target: ['Car mechanics and automotive technicians.', 'Mekanik kereta dan juruteknik automotif.'],
  },
];

// Approved 2027 calendar (do not change without management approval).
export const SESSIONS = [
  { id: 'UG27-S01', course: 'ECU-5D', start: '2027-01-18', end: '2027-01-22' },
  { break: true, label: ['February 2027 — Ramadan break', 'Februari 2027 — Cuti Ramadan'] },
  { id: 'UG27-S02', course: 'ECU-5D', start: '2027-03-22', end: '2027-03-26' },
  { id: 'UG27-S03', course: 'BET-1D', start: '2027-04-12', end: '2027-04-12' },
  { id: 'UG27-S04', course: 'ECU-5D', start: '2027-05-24', end: '2027-05-28' },
  { id: 'UG27-S05', course: 'OSC-L1', start: '2027-06-14', end: '2027-06-14' },
  { id: 'UG27-S06', course: 'ECU-5D', start: '2027-07-12', end: '2027-07-16' },
  { id: 'UG27-S07', course: 'CAN-1D', start: '2027-08-16', end: '2027-08-16' },
  { id: 'UG27-S08', course: 'ECU-5D', start: '2027-09-20', end: '2027-09-24' },
  { id: 'UG27-S09', course: 'BET-1D', start: '2027-10-11', end: '2027-10-11' },
  { id: 'UG27-S10', course: 'ECU-5D', start: '2027-11-15', end: '2027-11-19' },
  { id: 'UG27-S11', course: 'OSC-L1', start: '2027-12-06', end: '2027-12-06' },
  { id: 'UG27-S12', course: 'CAN-1D', start: '2027-12-20', end: '2027-12-20' },
];

// FLAG: trainer details are taken from UG course slides — management to approve before publishing.
export const TRAINERS = [
  {
    name: 'Mohamad Shahrizal bin Shahdan', alias: 'Dr. Canbus',
    role: ['Lead Trainer · Technical Manager, Umaira Group', 'Jurulatih Utama · Pengurus Teknikal, Umaira Group'],
    points: [
      ['Education: ALAM and Politeknik Shah Alam', 'Pendidikan: ALAM dan Politeknik Shah Alam'],
      ['About 20 years as a marine engineer and service engineer', 'Kira-kira 20 tahun sebagai jurutera marin dan jurutera servis'],
      ['Former Service Engineer, Marelli Motori (Italy); former ETO with MISC', 'Bekas Jurutera Servis, Marelli Motori (Itali); bekas ETO bersama MISC'],
      ['Electronic repair of automotive ECUs and marine and industrial control boards', 'Pembaikan elektronik ECU automotif serta papan kawalan marin dan industri'],
    ],
  },
  {
    name: 'Mohamad Hadi bin Mohamad', alias: '',
    role: ['Trainer · Automotive Diagnostics', 'Jurulatih · Diagnostik Automotif'],
    points: [
      ['NITEC in Automotive Engineering', 'NITEC dalam Kejuruteraan Automotif'],
      ['About 10 years in automotive diagnostics', 'Kira-kira 10 tahun dalam diagnostik automotif'],
    ],
  },
];

// Real UG photographs already published in the website gallery (ug-website-assets).
export const PHOTOS = [
  { src: 'automotive-ecu-repair-practical-training', w: 1152, h: 1536, cap: ['Participants testing ECU boards at the training benches', 'Peserta menguji PCB ECU di meja latihan'] },
  { src: 'ecu-electronic-module-workshop-diagnostics', w: 1152, h: 1536, cap: ['ECU module diagnostics in the UG electronics workshop', 'Diagnostik modul ECU di bengkel elektronik UG'] },
  { src: 'electronic-pcb-functional-bench-testing', w: 1152, h: 1536, cap: ['Functional bench testing of an electronic board', 'Ujian fungsi papan elektronik di atas bench'] },
  { src: 'engine-ecu-connector-inspection', w: 1152, h: 1536, cap: ['Engine ECU connector inspection', 'Pemeriksaan penyambung ECU enjin'] },
];

// FLAG: nearby hotels found by web search (Dec 2026). Distance, driving time and phone are left
// blank until verified by the Training Admin — blank fields are not shown on the page.
export const HOTELS = [
  { name: 'Grand Court Hotel', address: 'G-3, Menara GSM, Jalan Padang Tembak, Off Jalan Maharaja Lela, 36000 Teluk Intan, Perak', distance: '', drive: '', phone: '', link: '' },
  { name: 'De Hotel Teluk Intan', address: '4, Jalan Maharajalela, Imperia Central Business Park, 36000 Teluk Intan, Perak', distance: '', drive: '', phone: '', link: '' },
  { name: 'Yew Boutique Hotel', address: '724 Jalan Pasar, 36000 Teluk Intan, Perak', distance: '', drive: '', phone: '', link: '' },
];

export const MY_STATES = ['Johor', 'Kedah', 'Kelantan', 'Melaka', 'Negeri Sembilan', 'Pahang', 'Perak', 'Perlis', 'Pulau Pinang', 'Sabah', 'Sarawak', 'Selangor', 'Terengganu', 'W.P. Kuala Lumpur', 'W.P. Labuan', 'W.P. Putrajaya'];
