import type { Metadata } from 'next';
import { Barlow_Condensed, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './beta.css';

const barlowCondensed = Barlow_Condensed({
  weight: ['700', '800', '900'],
  style: ['normal', 'italic'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-p-display',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  weight: ['400', '500', '600', '700', '800'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-p-sans',
});

const jetBrainsMono = JetBrains_Mono({
  weight: ['400', '500', '700'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-p-mono',
});

export const metadata: Metadata = {
  title: 'Beta — Shreyaan Vashishtha | sv7.dev',
  description:
    'Beta visual portfolio of Shreyaan Vashishtha — Mechanical & Aerospace Engineering at HKUST.',
  robots: {
    index: false,
    follow: true,
  },
};

export default function BetaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`${barlowCondensed.variable} ${plusJakartaSans.variable} ${jetBrainsMono.variable} beta-portfolio-root relative min-h-screen overflow-x-clip selection:bg-[#7df2f8] selection:text-[#111114]`}
    >
      {children}
    </div>
  );
}
