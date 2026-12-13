export const ui = {
  site: {
    title: {
      en: 'Muhammad Fatih Zamzami | The Hollow Mountain',
      id: 'Muhammad Fatih Zamzami | Gunung Berongga',
    },
    description: {
      en: 'Portfolio of Muhammad Fatih Zamzami: electrical engineering, full-stack development and automation, told as a walk through a paper mountain.',
      id: 'Portofolio Muhammad Fatih Zamzami: teknik elektro, pengembangan full-stack, dan otomasi, dikisahkan sebagai perjalanan di gunung kertas.',
    },
  },
  nav: {
    skip: { en: 'Skip to content', id: 'Lewati ke konten' },
    language: { en: 'Switch language', id: 'Ganti bahasa' },
    soundOn: { en: 'Sound on', id: 'Suara nyala' },
    soundOff: { en: 'Sound off', id: 'Suara mati' },
    enterProjects: { en: 'Work', id: 'Karya' },
    exitProjects: { en: 'Back to the mountain', id: 'Kembali ke gunung' },
    projects: { en: 'Projects', id: 'Proyek' },
    back: { en: 'Back', id: 'Kembali' },
    label: { en: 'Site', id: 'Situs' },
    settings: { en: 'Language and sound', id: 'Bahasa dan suara' },
    sound: { en: 'Ambient sound', id: 'Suara latar' },
  },
  // Section gauge (wayfinding): one tick per section, the projects lane shows its districts.
  gauge: {
    label: { en: 'Sections', id: 'Bagian' },
    lane: { en: 'Districts', id: 'Distrik' },
    top: { en: 'Start', id: 'Awal' },
    about: { en: 'About', id: 'Tentang' },
    education: { en: 'Education', id: 'Pendidikan' },
    experience: { en: 'Experience', id: 'Pengalaman' },
    projects: { en: 'Projects', id: 'Proyek' },
    skills: { en: 'Skills', id: 'Keahlian' },
    awards: { en: 'Awards', id: 'Penghargaan' },
    leadership: { en: 'Leadership', id: 'Kepemimpinan' },
    contact: { en: 'Contact', id: 'Kontak' },
    shell: { en: 'The far side', id: 'Sisi seberang' },
    jump: { en: 'Go to', id: 'Ke' },
  },
  // DRAFT (Build decisions e): drawing-sheet chrome (title block, sheet titles, schedule, 404).
  sheet: {
    role: { en: 'Role', id: 'Peran' },
    org: { en: 'Org', id: 'Organisasi' },
    period: { en: 'Period', id: 'Periode' },
    note: { en: 'Note', id: 'Catatan' },
    sheet: { en: 'Sheet', id: 'Lembar' },
    // A slash, not a word: "Sheet 03 / 10" reads the same in both languages and costs no extra width in ID.
    of: { en: '/', id: '/' },
    drawnBy: { en: 'Drawn by', id: 'Digambar oleh' },
    place: { en: 'Place', id: 'Tempat' },
    // Drawing titles = the scene's place name. b0 to b9.
    titles: {
      b0: { en: 'Outside', id: 'Di Luar' },
      b1: { en: 'Approach', id: 'Mendekat' },
      b2: { en: 'First Fold', id: 'Lipatan Pertama' },
      b3: { en: 'Scale Flip', id: 'Skala Terbalik' },
      b4: { en: 'Inner Sun', id: 'Matahari Dalam' },
      b5: { en: 'Understory', id: 'Lapisan Bawah' },
      b6: { en: 'Lantern Vault', id: 'Kubah Lentera' },
      b7: { en: 'Second Fold', id: 'Lipatan Kedua' },
      b8: { en: 'Seam', id: 'Kampuh' },
      b9: { en: 'Window', id: 'Jendela' },
    },
    // b6 skills as a parts-list schedule.
    schedule: {
      title: { en: 'Parts list', id: 'Daftar bagian' },
      group: { en: 'Group', id: 'Kelompok' },
      parts: { en: 'Parts', id: 'Bagian' },
    },
  },
  // DRAFT (Build decisions e): 404 "sheet not found". src/app/global-not-found.tsx still hardcodes its copy; wire it to ui.notFound.
  notFound: {
    code: { en: '404', id: '404' },
    title: { en: 'Sheet not found', id: 'Lembar tidak ditemukan' },
    body: { en: 'This sheet does not exist, or it has moved. Sheet 01 is the start.', id: 'Lembar ini tidak ada, atau sudah pindah. Lembar 01 adalah awalnya.' },
    link: { en: 'Back to sheet 01', id: 'Kembali ke lembar 01' },
  },
  scroll: { en: 'Scroll', id: 'Gulir' },
  projects: {
    intro: {
      heading: { en: 'Projects', id: 'Proyek' },
      hint: { en: 'Scroll to browse the projects.', id: 'Gulir untuk menjelajahi proyek.' },
    },
    groups: {
      web: { en: 'Web platforms', id: 'Platform web' },
      data: { en: 'Data & ML', id: 'Data & ML' },
      hardware: { en: 'Hardware & automation', id: 'Perangkat keras & otomasi' },
    },
    back: { en: 'Back to the mountain', id: 'Kembali ke gunung' },
    open: { en: 'Open project', id: 'Buka proyek' },
  },
  card: {
    role: { en: 'Role', id: 'Peran' },
    period: { en: 'Period', id: 'Periode' },
    links: { en: 'Links', id: 'Tautan' },
    tags: { en: 'Built with', id: 'Dibuat dengan' },
    groups: {
      web: { en: 'Web platforms', id: 'Platform web' },
      data: { en: 'Data and ML', id: 'Data dan ML' },
      hardware: { en: 'Hardware and automation', id: 'Perangkat keras dan otomasi' },
    },
  },
  roles: {
    now: { en: 'Now', id: 'Kini' },
    project: { en: 'See the project', id: 'Lihat proyeknya' },
    cv: { en: 'CV', id: 'CV' },
  },
  contact: {
    email: { en: 'Email', id: 'Email' },
    linkedin: { en: 'LinkedIn', id: 'LinkedIn' },
    github: { en: 'GitHub', id: 'GitHub' },
    cv: { en: 'Download CV', id: 'Unduh CV' },
    cvShort: { en: 'CV', id: 'CV' },
    copy: { en: 'Copy', id: 'Salin' },
    copied: { en: 'Copied', id: 'Disalin' },
  },
  // Headings for the reduced-motion and no-JS plain page.
  plain: {
    about: { en: 'About', id: 'Tentang' },
    education: { en: 'Education', id: 'Pendidikan' },
    experience: { en: 'Experience', id: 'Pengalaman' },
    skills: { en: 'Skills', id: 'Keahlian' },
    awards: { en: 'Awards', id: 'Penghargaan' },
    projects: { en: 'Projects', id: 'Proyek' },
    contact: { en: 'Contact', id: 'Kontak' },
  },
};
