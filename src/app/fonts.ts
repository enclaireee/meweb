import { Cormorant_Garamond, Source_Sans_3 } from 'next/font/google';

// One set of font instances for every root document (the [lang] layout and global-not-found), so a page never
// preloads a face it does not use.
// Display: Cormorant at 600 over art (500 is too thin on textured paper). Body: Source Sans 3, a humanist sans whose
// open shapes and compact width keep long Indonesian words in bounds and sit well beside Cormorant.
export const display = Cormorant_Garamond({ subsets: ['latin'], weight: ['600', '700'], variable: '--font-display', display: 'swap' });
// Italic as its own instance: one call with both styles breaks Turbopack dev ("queries have exactly one entry").
export const displayItalic = Cormorant_Garamond({ subsets: ['latin'], weight: '600', style: 'italic', variable: '--font-display-italic', display: 'swap' });
export const body = Source_Sans_3({ subsets: ['latin'], weight: ['400', '600'], variable: '--font-body', display: 'swap' });

export const fontVars = `${display.variable} ${displayItalic.variable} ${body.variable}`;
