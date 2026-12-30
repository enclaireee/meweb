import type { Project } from '../types';

export const nestUi2026: Project = {
  id: 'nest-ui-2026',
  title: {
    en: 'NEST UI 2026: Competition Registration Platform',
    id: 'NEST UI 2026: Platform Pendaftaran Kompetisi',
  },
  period: { en: 'Jun 2026 to Sep 2026', id: 'Jun 2026 sampai Sep 2026' },
  role: { en: 'Lead developer', id: 'Lead developer' },
  summary: {
    en: 'Registration and judging platform for a national competition, with multi-step team sign-up and an admin dashboard.',
    id: 'Platform pendaftaran dan penjurian untuk kompetisi nasional, dengan pendaftaran tim bertahap dan dasbor admin.',
  },
  facts: [
    {
      en: 'Multi-step team registration with per-competition team-size rules.',
      id: 'Pendaftaran tim bertahap dengan aturan ukuran tim per kompetisi.',
    },
    {
      en: 'Postgres-enforced duplicate prevention and collision-free registration codes.',
      id: 'Pencegahan duplikasi dan kode pendaftaran bebas tabrakan yang dijaga di Postgres.',
    },
    {
      en: 'Handles semifinalist submissions, finalist mode, Resend emails, and an admin dashboard with verification, exports, and login lockouts.',
      id: 'Menangani pengumpulan semifinalis, mode finalis, email lewat Resend, serta dasbor admin dengan verifikasi, ekspor data, dan kunci login.',
    },
  ],
  tags: ['Next.js', 'Supabase Auth', 'Tailwind CSS', 'Framer Motion', 'Resend'],
  group: 'web',
  links: [],
  media: [],
};
