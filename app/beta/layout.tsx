import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './beta.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  weight: ['400', '500', '600', '700', '800'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-zine-sans',
});

const jetBrainsMono = JetBrains_Mono({
  weight: ['400', '500', '700'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-zine-mono',
});

export const metadata: Metadata = {
  title: 'Beta — Shreyaan Vashishtha | sv7.dev',
  description:
    'Editorial & Systems Beta of sv7.dev — Mechanical & Aerospace Engineering portfolio of Shreyaan Vashishtha.',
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
      className={`${plusJakartaSans.variable} ${jetBrainsMono.variable} beta-zine-root relative min-h-screen overflow-x-clip selection:bg-[#C4F82A] selection:text-[#111111]`}
    >
      {children}
    </div>
  );
}
