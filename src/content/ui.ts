import type { L, ProjectGroup } from './types';

const l = (en: string, id: string): L => ({ en, id });

export const ui = {
  site: {
    title: l('Muhammad Fatih Zamzami', 'Muhammad Fatih Zamzami'),
    description: l(
      'Portfolio of Muhammad Fatih Zamzami — electrical engineering, industrial automation, full-stack software, and forecasting, told as a coastal summer train journey.',
      'Portofolio Muhammad Fatih Zamzami — teknik elektro, otomasi industri, perangkat lunak full-stack, dan prakiraan, dikisahkan lewat perjalanan kereta pesisir musim panas.',
    ),
  },
  nav: {
    label: l('Primary navigation', 'Navigasi utama'),
    routeLabel: l('Journey stops', 'Perhentian perjalanan'),
    skip: l('Skip to content', 'Lewati ke konten'),
    work: l('Projects', 'Proyek'),
    cv: l('CV', 'CV'),
    language: l('Switch language', 'Ganti bahasa'),
    sound: l('Ambient sound', 'Suara latar'),
    soundOn: l('Mute ambient sound', 'Matikan suara latar'),
    soundOff: l('Play ambient sound', 'Putar suara latar'),
    cameraFree: l('Move pointer to look around', 'Gerakkan kursor untuk menoleh'),
  },
  scrollCue: l('Scroll to ride', 'Gulir untuk berangkat'),
  cameraModes: {
    outside: l('Exterior view', 'Sudut luar'),
    inside: l('Inside carriage', 'Di dalam gerbong'),
  },
  projects: {
    all: l('All', 'Semua'),
    groups: {
      web: l('Web Platforms', 'Platform Web'),
      data: l('Data & ML', 'Data & ML'),
      hardware: l('Hardware & OT', 'Perangkat Keras & OT'),
    } as Record<ProjectGroup, L>,
    inspect: l('Inspect project', 'Lihat proyek'),
    close: l('Close project sheet', 'Tutup detail proyek'),
    prev: l('Previous', 'Sebelumnya'),
    next: l('Next', 'Berikutnya'),
    role: l('Role', 'Peran'),
    period: l('Period', 'Periode'),
    stack: l('Built with', 'Dibuat dengan'),
    highlights: l('Key highlights', 'Sorotan utama'),
    related: l('Related project', 'Lihat proyeknya'),
    now: l('Current', 'Kini'),
  },
  contact: {
    email: l('Email', 'Email'),
    linkedin: l('LinkedIn', 'LinkedIn'),
    github: l('GitHub', 'GitHub'),
    cv: l('Download CV', 'Unduh CV'),
    copy: l('Copy email', 'Salin email'),
    copied: l('Copied', 'Disalin'),
    backToTop: l('Ride again', 'Ulangi perjalanan'),
  },
  notFound: {
    title: l('Uncharted stop', 'Perhentian tak ditemukan'),
    body: l(
      'This route does not exist or has moved. Return to the main coastal line.',
      'Rute ini tidak ada atau telah dipindahkan. Kembali ke jalur utama.',
    ),
    home: l('Return to departure', 'Kembali ke awal'),
  },
};
