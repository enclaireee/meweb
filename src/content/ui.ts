import type { L, ProjectGroup } from './types';

const l = (en: string, id: string): L => ({ en, id });

export const ui = {
  site: {
    title: l('Muhammad Fatih Zamzami', 'Muhammad Fatih Zamzami'),
    description: l(
      'Portfolio of Muhammad Fatih Zamzami — Electrical Engineering at Universitas Indonesia, SCADA & industrial automation, full-stack software, and time-series forecasting.',
      'Portofolio Muhammad Fatih Zamzami — Teknik Elektro Universitas Indonesia, SCADA & otomasi industri, perangkat lunak full-stack, dan prakiraan deret waktu.',
    ),
  },
  nav: {
    label: l('Primary navigation', 'Navigasi utama'),
    railLabel: l('World chapters', 'Babak dunia'),
    skip: l('Skip to content', 'Lewati ke konten'),
    work: l('Work', 'Karya'),
    experience: l('Experience', 'Pengalaman'),
    leadership: l('Leadership', 'Kepemimpinan'),
    skills: l('Skills', 'Keahlian'),
    contact: l('Contact', 'Kontak'),
    cv: l('Download CV', 'Unduh CV'),
    language: l('Switch language', 'Ganti bahasa'),
  },
  hero: {
    explore: l('Explore', 'Jelajahi'),
    scrollHint: l('Scroll through the layers', 'Gulir menembus lapisan'),
  },
  experience: {
    panHint: l('Scroll or select a landmark', 'Gulir atau pilih titik pandang'),
    stepOf: l('of', 'dari'),
  },
  projects: {
    all: l('All', 'Semua'),
    groups: {
      web: l('Web', 'Web'),
      data: l('Data & ML', 'Data & ML'),
      hardware: l('Hardware', 'Perangkat Keras'),
    } as Record<ProjectGroup, L>,
    inspect: l('Inspect', 'Lihat'),
    close: l('Close dossier', 'Tutup detail'),
    prev: l('Previous', 'Sebelumnya'),
    next: l('Next', 'Berikutnya'),
    role: l('Role', 'Peran'),
    period: l('Period', 'Periode'),
    stack: l('Built with', 'Dibuat dengan'),
    highlights: l('Key highlights', 'Sorotan utama'),
    related: l('Inspect project', 'Lihat proyeknya'),
    now: l('Current', 'Kini'),
    countSuffix: l('builds', 'karya'),
  },
  leadership: {
    rolesTab: l('Leadership', 'Kepemimpinan'),
    awardsTab: l('Recognition', 'Penghargaan'),
  },
  contact: {
    email: l('Email', 'Email'),
    linkedin: l('LinkedIn', 'LinkedIn'),
    github: l('GitHub', 'GitHub'),
    cv: l('Download CV', 'Unduh CV'),
    copy: l('Copy email', 'Salin email'),
    copied: l('Copied', 'Disalin'),
    backToTop: l('Back to sky', 'Kembali ke atas'),
  },
  notFound: {
    title: l('Uncharted layer', 'Lapisan tak ditemukan'),
    body: l(
      'This page does not exist or has moved. Return to the main paper stage.',
      'Halaman ini tidak ada atau telah dipindahkan. Kembali ke panggung utama.',
    ),
    home: l('Return to sky', 'Kembali ke beranda'),
  },
};
