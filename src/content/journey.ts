import type { AwardEntry, ChapterMeta, L, RoleEntry, SkillGroup } from './types';

const l = (en: string, id: string): L => ({ en, id });

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 'sky',
    shortLabel: l('Sky', 'Langit'),
    section: l('Overview', 'Ikhtisar'),
    tone: 'sky',
  },
  {
    id: 'work',
    shortLabel: l('Diorama', 'Diorama'),
    section: l('Selected Work', 'Karya Pilihan'),
    tone: 'forest',
  },
  {
    id: 'experience',
    shortLabel: l('Valley', 'Lembah'),
    section: l('Experience', 'Pengalaman'),
    tone: 'valley',
  },
  {
    id: 'leadership',
    shortLabel: l('Terrace', 'Teras'),
    section: l('Leadership & Awards', 'Kepemimpinan & Penghargaan'),
    tone: 'dusk',
  },
  {
    id: 'skills',
    shortLabel: l('Ridge', 'Punggung'),
    section: l('Skills & Education', 'Keahlian & Pendidikan'),
    tone: 'ridge',
  },
  {
    id: 'contact',
    shortLabel: l('Night', 'Malam'),
    section: l('Contact', 'Kontak'),
    tone: 'night',
  },
];

export const journey = {
  hero: {
    subtitle: l(
      'Electrical Engineering student @ Universitas Indonesia',
      'Mahasiswa Teknik Elektro @ Universitas Indonesia',
    ),
    line: l(
      'I build software that talks to real systems: SCADA telemetry, web apps, and demand forecasting.',
      'Saya membangun perangkat lunak untuk sistem nyata: telemetri SCADA, aplikasi web, dan prakiraan permintaan.',
    ),
  },
  about: {
    heading: l('About', 'Tentang'),
    paragraphs: [
      l(
        "I'm a fourth-semester Electrical Engineering student at Universitas Indonesia. Most of my work sits between hardware and software: SCADA telemetry and alarms, automation, full-stack web apps, and time-series forecasting.",
        'Saya mahasiswa semester 4 Teknik Elektro di Universitas Indonesia. Sebagian besar proyek saya ada di antara perangkat keras dan perangkat lunak: telemetri dan alarm SCADA, otomasi, aplikasi web full-stack, serta prakiraan deret waktu.',
      ),
      l(
        "I build things from scratch and take them to production, whether that's a race-safe ticketing site, a national competition platform, an industrial monitoring setup, or an embedded circuit.",
        'Saya biasa mengerjakan proyek dari awal sampai jalan di produksi, mulai dari situs tiket yang aman dari race condition, platform kompetisi nasional, sistem pemantauan industri, sampai rangkaian perangkat tertanam.',
      ),
      l(
        'Outside of classes and code, I lead an 11-person research team, started a 3-competition flagship event from scratch, and led a 30-person Scout contingent through Typhoon Khanun in South Korea.',
        'Di luar kuliah dan kode, saya memimpin tim riset berisi 11 analis, membangun acara unggulan dengan 3 kompetisi dari nol, dan memimpin kontingen Pramuka 30 orang saat menghadapi Topan Khanun di Korea Selatan.',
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
          'Automated telemetry collection and alarm notifications across Wonderware, Reliance, and Zabbix on national gas transmission infrastructure.',
          'Mengotomatiskan pengumpulan telemetri dan notifikasi alarm di Wonderware, Reliance, dan Zabbix pada infrastruktur transmisi gas nasional.',
        ),
        highlights: [
          l(
            'Automated telemetry ingestion and alerting so control-room operators could spot faults faster.',
            'Mengotomatiskan alur pengumpulan telemetri dan peringatan agar operator ruang kendali lebih cepat mendeteksi gangguan.',
          ),
          l(
            'Traced telemetry paths from field metering stations to the control room across pressure, flow, temperature, and alarm limits.',
            'Menelusuri jalur telemetri dari stasiun meter lapangan ke ruang kendali untuk tekanan, aliran, suhu, dan batas alarm.',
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
          'Helping 50 engineering students work through Laplace, Fourier, and z-transforms, plus ordinary and partial differential equations.',
          'Membantu 50 mahasiswa teknik mempelajari transformasi Laplace, Fourier, dan z, serta persamaan diferensial biasa dan parsial.',
        ),
        highlights: [
          l(
            'Run weekly problem-solving sessions, hold office hours, and grade assignments.',
            'Memimpin sesi latihan mingguan, membuka sesi tanya jawab, dan menilai tugas mahasiswa.',
          ),
        ],
      },
      {
        period: l('Aug 2025 – Jun 2026', 'Agu 2025 – Jun 2026'),
        title: l('Teaching Assistant, Computational Thinking', 'Asisten Dosen, Computational Thinking'),
        org: 'Fakultas Teknik UI',
        summary: l(
          'Co-taught weekly Python algorithm lectures for two consecutive terms with 2 lecturers across all FTUI engineering majors.',
          'Ikut mengajar kuliah mingguan algoritma Python selama dua semester berturut-turut bersama 2 dosen untuk seluruh jurusan teknik di FTUI.',
        ),
        highlights: [
          l(
            'Helped students work through algorithmic problems and graded weekly Python assignments.',
            'Membantu mahasiswa memecahkan soal algoritma dan menilai tugas Python setiap minggu.',
          ),
        ],
        tags: ['Python'],
      },
      {
        period: l('Feb – Dec 2025', 'Feb – Des 2025'),
        title: l('Software Engineer', 'Software Engineer'),
        org: 'EXERCISE FTUI 2025',
        summary: l(
          'Built and shipped full-stack websites for clients inside and outside FTUI.',
          'Membangun dan merilis situs full-stack untuk klien di dalam dan luar FTUI.',
        ),
        highlights: [
          l(
            'Turned client briefs into technical specs and took builds through code review, revisions, and deployment.',
            'Mengubah permintaan klien menjadi spesifikasi teknis, lalu menyelesaikannya lewat code review, revisi, dan deployment.',
          ),
        ],
        tags: ['React', 'Next.js', 'Node.js', 'Tailwind CSS'],
      },
    ] as RoleEntry[],
  },
  projectsSection: {
    heading: l('Selected Work', 'Karya Pilihan'),
    lead: l(
      'Eight projects across web apps, data & ML, and hardware. Open any project for details.',
      'Delapan proyek di bidang web, data & ML, dan perangkat keras. Buka proyek mana saja untuk melihat detailnya.',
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
          'Lead 11 analysts advising 12 divisions with quarterly HRE and Gap Analysis reports for 150+ staff.',
          'Memimpin 11 analis yang mendampingi 12 divisi lewat laporan HRE dan Gap Analysis tiap kuartal untuk 150+ staf.',
        ),
        highlights: [],
      },
      {
        period: l('Jun – Sep 2026', 'Jun – Sep 2026'),
        title: l('Lead Developer', 'Lead Developer'),
        org: 'NEST UI 2026',
        summary: l(
          'Led development of the registration and judging platform for 200 registrants across 3 national competitions (3 stages each).',
          'Memimpin pengembangan platform pendaftaran dan penjurian untuk 200 peserta di 3 kompetisi nasional, masing-masing 3 tahap.',
        ),
        highlights: [],
        projectId: 'nest-ui-2026',
      },
      {
        period: l('Apr – Sep 2025', 'Apr – Sep 2025'),
        title: l('Director of Events', 'Direktur Acara'),
        org: 'EXERTION UI 2025',
        summary: l(
          'Started the first flagship event from scratch with 3 competitions and 150+ participants, handling rules, judging, and event-day operations.',
          'Membangun acara unggulan pertama dari nol dengan 3 kompetisi dan 150+ peserta, menangani aturan, penjurian, dan jalannya acara di hari-H.',
        ),
        highlights: [],
      },
      {
        period: l('Aug 2023', 'Agu 2023'),
        title: l('Contingent Team Leader', 'Ketua Kontingen'),
        org: l('25th World Scout Jamboree, South Korea', '25th World Scout Jamboree, Korea Selatan'),
        summary: l(
          'Led a 30-person contingent among 43,000 participants through a heatwave and a short-notice evacuation to Seoul ahead of Typhoon Khanun.',
          'Memimpin kontingen 30 orang di antara 43.000 peserta melewati gelombang panas dan evakuasi mendadak ke Seoul menjelang Topan Khanun.',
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
    heading: l('Get in Touch', 'Hubungi Saya'),
    note: l(
      'Want to talk about a project, an engineering problem, or just say hi? Email me in English or Bahasa Indonesia.',
      'Mau ngobrol soal proyek, masalah rekayasa, atau sekadar menyapa? Kirim email saja dalam bahasa Indonesia atau Inggris.',
    ),
  },
};
