import type { Metadata } from 'next';
import { Barlow_Condensed, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './beta.css';

const barlowCondensed = Barlow_Condensed({
  weight: ['700', '800', '900'],
  style: ['normal', 'italic'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-w-display',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  weight: ['400', '500', '600', '700', '800'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-w-sans',
});

const jetBrainsMono = JetBrains_Mono({
  weight: ['400', '500', '700'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-w-mono',
});

export const metadata: Metadata = {
  title: '2026 Wrapped Beta — Shreyaan Vashishtha | sv7.dev',
  description:
    'Interactive 2026 Wrapped edition of Shreyaan Vashishtha’s mechanical & aerospace engineering portfolio.',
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
      className={`${barlowCondensed.variable} ${plusJakartaSans.variable} ${jetBrainsMono.variable} wrapped-root relative min-h-[100dvh] overflow-x-clip selection:bg-[#7df2f8] selection:text-[#121215]`}
    >
      {children}
    </div>
  );
}
