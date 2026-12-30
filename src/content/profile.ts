import type { L } from './types';

export const profile: {
  name: string;
  bio: L;
  location: L;
  contact: { email: string; linkedin: string; github: string; cv: string };
} = {
  name: 'Muhammad Fatih Zamzami',
  bio: {
    en: 'Electrical Engineering student at Universitas Indonesia working on control systems, industrial automation, and full-stack software.',
    id: 'Mahasiswa Teknik Elektro Universitas Indonesia yang mengerjakan sistem kendali, otomasi industri, dan perangkat lunak full-stack.',
  },
  location: { en: 'Depok, West Java', id: 'Depok, Jawa Barat' },
  // Empty strings are hidden by the UI.
  contact: {
    email: 'muhfatihzamzami@gmail.com',
    linkedin: 'https://www.linkedin.com/in/fatihzamzami/',
    github: 'https://github.com/enclaireee/',
    cv: '/cv.pdf',
  },
};
