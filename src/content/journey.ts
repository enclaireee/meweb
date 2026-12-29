import type { AwardEntry, L, RoleEntry, SkillGroup, StopMeta } from './types';

const l = (en: string, id: string): L => ({ en, id });

export const STOPS: StopMeta[] = [
  {
    id: 'departure',
    at: 0,
    time: '14:00',
    place: l('Departure', 'Berangkat'),
    section: l('Start', 'Awal'),
    tone: 'day',
  },
  {
    id: 'coast',
    at: 1 / 6,
    time: '15:15',
    place: l('The Coast', 'Pesisir'),
    section: l('About', 'Tentang'),
    tone: 'day',
  },
  {
    id: 'viaduct',
    at: 2 / 6,
    time: '16:30',
    place: l('The Viaduct', 'Jembatan'),
    section: l('Experience', 'Pengalaman'),
    tone: 'dusk',
  },
  {
    id: 'sea-crossing',
    at: 3 / 6,
    time: '17:45',
    place: l('Sea Crossing', 'Lintas Laut'),
    section: l('Projects', 'Proyek'),
    tone: 'dusk',
  },
  {
    id: 'cedar-town',
    at: 4 / 6,
    time: '18:45',
    place: l('Cedar Town', 'Kota Cemara'),
    section: l('Leadership & Awards', 'Kepemimpinan & Penghargaan'),
    tone: 'night',
  },
  {
    id: 'overlook',
    at: 5 / 6,
    time: '19:45',
    place: l('Twilight Ridge', 'Puncak Senja'),
    section: l('Skills & Education', 'Keahlian & Pendidikan'),
    tone: 'night',
  },
  {
    id: 'terminal',
    at: 1,
    time: '21:00',
    place: l('Terminal Station', 'Stasiun Akhir'),
    section: l('Contact', 'Kontak'),
    tone: 'night',
  },
];

export const journey = {
  hero: {
    subtitle: l(
      'Electrical Engineering, Universitas Indonesia',
      'Teknik Elektro, Universitas Indonesia',
    ),
    line: l(
      'Control systems, industrial automation, full-stack software, and forecasting.',
      'Sistem kendali, otomasi industri, perangkat lunak full-stack, dan prakiraan.',
    ),
  },
  about: {
    heading: l('About', 'Tentang'),
    paragraphs: [
      l(
        'Fourth-semester Electrical Engineering undergraduate at Universitas Indonesia working where physical infrastructure meets software: SCADA telemetry and alarms, automation, full-stack web platforms, and time-series forecasting.',
        'Mahasiswa semester 4 Teknik Elektro Universitas Indonesia yang bekerja di titik temu infrastruktur fisik dan perangkat lunak: telemetri dan alarm SCADA, otomasi, platform web full-stack, serta prakiraan deret waktu.',
      ),
      l(
        'Ships production systems end to end — from race-condition-safe ticketing and national competition platforms to industrial observability frameworks and embedded hardware.',
        'Membangun sistem produksi secara menyeluruh — dari platform tiket tahan race-condition dan situs kompetisi nasional hingga kerangka pemantauan industri dan perangkat tertanam.',
      ),
      l(
        'Outside code and circuits, I have led an 11-member research team, directed a 3-competition flagship event from zero, and guided a 30-person Scout contingent through Typhoon Khanun in South Korea.',
        'Di luar kode dan rangkaian, saya pernah memimpin tim riset 11 analis, mengarahkan acara unggulan 3 kompetisi dari nol, dan memimpin kontingen Pramuka 30 orang melewati Topan Khanun di Korea Selatan.',
      ),
    ],
  },
  experience: {
    heading: l('Experience', 'Pengalaman'),
    roles: [
      {
        period: l('Jun – Aug 2026', 'Jun – Agu 2026'),
        title: l('SCADA & Automation Engineer Intern', 'Magang Insinyur SCADA & Otomasi'),
        org: 'PT PGAS Telekomunikasi Nusantara',
        summary: l(
          'Automated telemetry collection and alarm notification across 3 platforms (Wonderware, Reliance, Zabbix) on national gas transmission infrastructure.',
          'Mengotomatiskan pengumpulan telemetri dan notifikasi alarm di 3 platform (Wonderware, Reliance, Zabbix) pada infrastruktur transmisi gas nasional.',
        ),
        highlights: [
          l(
            'Improved control-room fault visibility by automating telemetry ingestion and alerting pipelines.',
            'Memperjelas visibilitas gangguan ruang kendali lewat otomasi pengumpulan telemetri dan alur notifikasi.',
          ),
          l(
            'Traced end-to-end telemetry paths from field metering stations to the control room across pressure, flow, temperature, and alarm thresholds.',
            'Menelusuri jalur telemetri dari stasiun meter lapangan ke ruang kendali untuk tekanan, aliran, suhu, dan ambang alarm.',
          ),
        ],
        tags: ['Wonderware', 'Reliance', 'Zabbix', 'Python'],
        projectId: 'ot-observability-lab',
      },
      {
        period: l('Aug 2026 – Present', 'Agu 2026 – Sekarang'),
        current: true,
        title: l('Teaching Assistant, Advanced Mathematics 2', 'Asisten Dosen, Matematika Teknik 2'),
        org: 'Fakultas Teknik UI',
        summary: l(
          'Supporting 50 engineering students through Laplace, Fourier, and z-transforms alongside ordinary and partial differential equations.',
          'Mendampingi 50 mahasiswa teknik dalam transformasi Laplace, Fourier, dan z serta persamaan diferensial biasa dan parsial.',
        ),
        highlights: [
          l(
            'Leads weekly problem-solving sessions, office hours, and structured assignment grading.',
            'Memimpin sesi latihan mingguan, tanya jawab, dan penilaian tugas terstruktur.',
          ),
        ],
      },
      {
        period: l('Aug 2025 – Jun 2026', 'Agu 2025 – Jun 2026'),
        title: l('Teaching Assistant, Computational Thinking', 'Asisten Dosen, Computational Thinking'),
        org: 'Fakultas Teknik UI',
        summary: l(
          'Two consecutive terms co-delivering weekly Python algorithmic lectures with 2 lecturers for all FTUI engineering majors.',
          'Dua periode berturut-turut ikut membawakan kuliah mingguan algoritmik Python bersama 2 dosen untuk seluruh jurusan teknik FTUI.',
        ),
        highlights: [
          l(
            'Mentored students in algorithmic problem solving and graded weekly Python assignments.',
            'Membimbing pemecahan masalah algoritmik dan menilai tugas Python mingguan dengan umpan balik terstruktur.',
          ),
        ],
        tags: ['Python'],
      },
      {
        period: l('Feb – Dec 2025', 'Feb – Des 2025'),
        title: l('Software Engineer', 'Software Engineer'),
        org: 'EXERCISE FTUI 2025',
        summary: l(
          'Built and shipped full-stack websites for clients inside and outside the Faculty of Engineering UI.',
          'Membangun dan merilis situs full-stack untuk klien di dalam maupun luar Fakultas Teknik UI.',
        ),
        highlights: [
          l(
            'Translated client briefs into build specs and shipped through code review, revisions, and deployment handover.',
            'Mengubah kebutuhan klien menjadi spesifikasi teknis dan merilis lewat code review, revisi, serta serah terima deployment.',
          ),
        ],
        tags: ['React', 'Next.js', 'Node.js', 'Tailwind CSS'],
      },
    ] as RoleEntry[],
  },
  projectsSection: {
    heading: l('Selected Work', 'Karya Pilihan'),
    lead: l(
      'Eight systems across web platforms, data & ML, and hardware automation. Select any stop to inspect the build.',
      'Delapan sistem di bidang platform web, data & ML, serta perangkat keras & otomasi. Pilih karya mana saja untuk melihat detailnya.',
    ),
  },
  leadership: {
    heading: l('Leadership & Recognition', 'Kepemimpinan & Penghargaan'),
    roles: [
      {
        period: l('Jan 2026 – Present', 'Jan 2026 – Sekarang'),
        current: true,
        title: l('Head of Research & Development', 'Kepala Riset & Pengembangan'),
        org: 'IME FTUI 2026',
        badge: l('Best BPH 2026', 'BPH Terbaik 2026'),
        summary: l(
          'Leads 11 analysts advising 12 divisions with quarterly HRE and Gap Analysis e-reports reaching 150+ staff.',
          'Memimpin 11 analis yang menasihati 12 divisi lewat e-report HRE dan Gap Analysis kuartalan untuk 150+ staf.',
        ),
        highlights: [],
      },
      {
        period: l('Jun – Sep 2026', 'Jun – Sep 2026'),
        title: l('Lead Developer', 'Lead Developer'),
        org: 'NEST UI 2026',
        summary: l(
          'Led the registration and judging platform serving 200 registrants across 3 national competitions and 3 stages each.',
          'Memimpin platform pendaftaran dan penjurian bagi 200 pendaftar pada 3 kompetisi nasional dengan masing-masing 3 tahap.',
        ),
        highlights: [],
        projectId: 'nest-ui-2026',
      },
      {
        period: l('Apr – Sep 2025', 'Apr – Sep 2025'),
        title: l('Director of Events', 'Direktur Acara'),
        org: 'EXERTION UI 2025',
        summary: l(
          'Built the first flagship event from zero — 3 competitions and 150+ participants, owning rules, judging, and event-day operations.',
          'Membangun acara unggulan pertama dari nol — 3 kompetisi dan 150+ peserta, memegang aturan, penjurian, dan operasional hari-H.',
        ),
        highlights: [],
      },
      {
        period: l('Aug 2023', 'Agu 2023'),
        title: l('Contingent Team Leader', 'Ketua Kontingen'),
        org: l('25th World Scout Jamboree, South Korea', '25th World Scout Jamboree, Korea Selatan'),
        summary: l(
          'Guided a 30-person contingent among 43,000 participants through a heatwave and short-notice evacuation to Seoul ahead of Typhoon Khanun.',
          'Memimpin kontingen 30 orang di antara 43.000 peserta melewati gelombang panas dan evakuasi mendadak ke Seoul sebelum Topan Khanun.',
        ),
        highlights: [],
      },
    ] as RoleEntry[],
    awards: [
      {
        title: l('1st Runner-Up', 'Juara 2'),
        detail: l('ProtoTech Competition, The Sandbox 2.0 · IEEE ITB SB', 'ProtoTech Competition, The Sandbox 2.0 · IEEE ITB SB'),
        year: '2025',
      },
      {
        title: l('Best Presentation', 'Presentasi Terbaik'),
        detail: l('ProtoTech Competition, The Sandbox 2.0 · IEEE ITB SB', 'ProtoTech Competition, The Sandbox 2.0 · IEEE ITB SB'),
        year: '2025',
      },
      {
        title: l('Best BPH', 'BPH Terbaik'),
        detail: l('R&D Division, Ikatan Mahasiswa Elektro FTUI', 'Divisi Litbang, Ikatan Mahasiswa Elektro FTUI'),
        year: '2026',
      },
      {
        title: l('Finalist, UI Hackathon', 'Finalis, UI Hackathon'),
        detail: l('Universitas Indonesia', 'Universitas Indonesia'),
        year: '2026',
      },
    ] as AwardEntry[],
  },
  skillsAndEducation: {
    heading: l('Skills & Education', 'Keahlian & Pendidikan'),
    education: {
      degree: l('B.Eng. Electrical Engineering', 'S1 Teknik Elektro'),
      school: 'Universitas Indonesia',
      period: l('Aug 2024 – Present · 4th Semester', 'Agu 2024 – Sekarang · Semester 4'),
      coursework: l(
        'Circuit Analysis · Signals & Systems · Power Systems · Numerical Methods · Advanced Programming & Algorithms',
        'Analisis Rangkaian · Sinyal & Sistem · Sistem Tenaga · Metode Numerik · Pemrograman Lanjut & Algoritma',
      ),
    },
    groups: [
      {
        label: l('Programming', 'Pemrograman'),
        items: 'Python · TypeScript · JavaScript · C/C++ · MATLAB',
      },
      {
        label: l('Frameworks & Tools', 'Framework & Alat'),
        items: 'React · Next.js · FastAPI · Tailwind CSS · Supabase · PostgreSQL · Git · Docker · Arduino',
      },
      {
        label: l('Forecasting & Systems', 'Prakiraan & Sistem'),
        items: l(
          'Time-series forecasting · Rolling-origin backtesting · SCADA/OT monitoring · pandas · REST APIs',
          'Prakiraan deret waktu · Backtesting rolling-origin · Pemantauan SCADA/OT · pandas · REST API',
        ),
      },
      {
        label: l('Languages', 'Bahasa'),
        items: l(
          'Bahasa Indonesia (native) · English (professional)',
          'Bahasa Indonesia (asli) · Inggris (profesional)',
        ),
      },
    ] as SkillGroup[],
  },
  contact: {
    heading: l('End of the Line', 'Akhir Perjalanan'),
    note: l(
      'Have a project, an engineering challenge, or just want to say hello? Reach out in English or Bahasa Indonesia.',
      'Punya proyek, tantangan rekayasa, atau sekadar menyapa? Hubungi saya dalam bahasa Indonesia atau Inggris.',
    ),
  },
};
