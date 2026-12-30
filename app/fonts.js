import { Inter, Orbitron, Instrument_Serif } from 'next/font/google';

export const brand = Orbitron({ subsets: ['latin'], weight: ['500', '600', '700', '800'], variable: '--font-orbitron', display: 'swap' });
export const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });

export const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-serif', display: 'swap' });
export const fontVars = `${brand.variable} ${inter.variable} ${serif.variable}`;
