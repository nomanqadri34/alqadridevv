import { Anton, Caveat_Brush } from 'next/font/google';

/* Used only on the About page, so they are not part of the global font set. */
export const ticketFont = Anton({ subsets: ['latin'], weight: '400', variable: '--font-ticket', display: 'swap' });
export const scriptFont = Caveat_Brush({ subsets: ['latin'], weight: '400', variable: '--font-script', display: 'swap' });
