import { Literata, Mona_Sans } from 'next/font/google';

// One set of font instances for every root document (the [lang] layout and global-not-found), so a page never
// preloads a face it does not use. Type T1 (Build decisions e):
// Display: Literata, a book serif whose optical-size axis sharpens the cut as it grows (name, headings, titles).
// Body: Mona Sans, with its width axis, so the label role can be set wide like title-block lettering.
export const display = Literata({ subsets: ['latin'], axes: ['opsz'], variable: '--font-display', display: 'swap' });
// T1 has no display italics; beats not yet rolled out still ask for them. Own instance (one call with both styles
// breaks Turbopack dev), not preloaded: it loads only where a beat still uses it.
export const displayItalic = Literata({ subsets: ['latin'], weight: '600', style: 'italic', variable: '--font-display-italic', display: 'swap', preload: false });
export const body = Mona_Sans({ subsets: ['latin'], axes: ['wdth'], variable: '--font-body', display: 'swap' });

export const fontVars = `${display.variable} ${displayItalic.variable} ${body.variable}`;
