import { Newsreader, Plus_Jakarta_Sans } from 'next/font/google';

export const display = Newsreader({
  subsets: ['latin'],
  axes: ['opsz'],
  variable: '--font-display',
  display: 'swap',
});

export const body = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

export const fontVars = `${display.variable} ${body.variable}`;
