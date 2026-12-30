import type { Project } from '../types';

export const komatUnpar2025: Project = {
  id: 'komat-unpar-2025',
  title: {
    en: 'KOMAT UNPAR 2025: Competition Website',
    id: 'KOMAT UNPAR 2025: Situs Kompetisi',
  },
  period: { en: 'Mar 2025 to Aug 2025', id: 'Mar 2025 sampai Agu 2025' },
  role: { en: 'Full-stack developer', id: 'Pengembang full-stack' },
  summary: {
    en: 'Full-stack website for a national mathematics competition, covering participant registration and payment.',
    id: 'Situs full-stack untuk kompetisi matematika nasional, mencakup pendaftaran dan pembayaran peserta.',
  },
  facts: [
    {
      en: 'Responsive frontend for competition participants.',
      id: 'Antarmuka responsif untuk peserta kompetisi.',
    },
    {
      en: 'Admin dashboard with registration and payment systems.',
      id: 'Dasbor admin dengan sistem pendaftaran dan pembayaran.',
    },
    {
      en: 'Deployed on Vercel with continuous delivery from GitHub.',
      id: 'Dideploy di Vercel dengan continuous delivery dari GitHub.',
    },
  ],
  tags: ['Next.js 15', 'Tailwind CSS v4', 'Framer Motion', 'Vercel'],
  group: 'web',
  links: [],
  media: [],
};
