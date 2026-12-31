import type { L, ProjectGroup } from './types';

const l = (en: string, id: string): L => ({ en, id });

export const ui = {
  site: {
    title: l('Muhammad Fatih Zamzami', 'Muhammad Fatih Zamzami'),
    description: l(
      'Muhammad Fatih Zamzami, Electrical Engineering student at Universitas Indonesia. Projects in SCADA automation, full-stack web apps, and demand forecasting.',
      'Muhammad Fatih Zamzami, mahasiswa Teknik Elektro Universitas Indonesia. Proyek di bidang otomasi SCADA, aplikasi web full-stack, dan prakiraan permintaan.',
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
    cvShort: l('CV', 'CV'),
    language: l('Switch language', 'Ganti bahasa'),
    dockShort: {
      work: l('Work', 'Karya'),
      experience: l('Experience', 'Pengalaman'),
      leadership: l('Leadership', 'Organisasi'),
      skills: l('Skills', 'Keahlian'),
      contact: l('Contact', 'Kontak'),
    },
  },
  hero: {
    explore: l('Explore', 'Jelajahi'),
    scrollHint: l('Scroll to explore', 'Gulir untuk menjelajah'),
  },
  experience: {
    panHint: l('Scroll or pick a role', 'Gulir atau pilih peran'),
    stepOf: l('of', 'dari'),
  },
  projects: {
    all: l('All', 'Semua'),
    groups: {
      web: l('Web', 'Web'),
      data: l('Data & ML', 'Data & ML'),
      hardware: l('Hardware', 'Perangkat Keras'),
    } as Record<ProjectGroup, L>,
    inspect: l('Details', 'Detail'),
    close: l('Close', 'Tutup'),
    prev: l('Previous', 'Sebelumnya'),
    next: l('Next', 'Berikutnya'),
    role: l('Role', 'Peran'),
    period: l('Period', 'Periode'),
    stack: l('Built with', 'Dibuat dengan'),
    highlights: l('Highlights', 'Ringkasan'),
    related: l('View project', 'Lihat proyek'),
    now: l('Current', 'Kini'),
    countSuffix: l('projects', 'proyek'),
    indexList: l('All plates', 'Semua karya'),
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
    backToTop: l('Back to top', 'Kembali ke atas'),
  },
  notFound: {
    title: l('Page not found', 'Halaman tidak ditemukan'),
    body: l(
      "This page doesn't exist or has moved.",
      'Halaman ini tidak ada atau sudah dipindahkan.',
    ),
    home: l('Back to home', 'Kembali ke beranda'),
  },
};
