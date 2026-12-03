import type { Metadata } from 'next';
import { Barlow_Condensed, Plus_Jakarta_Sans } from 'next/font/google';
import './beta.css';

const barlowCondensed = Barlow_Condensed({
  weight: ['700', '800', '900'],
  style: ['normal', 'italic'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-beta-display',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  weight: ['400', '500', '600', '700', '800'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-beta-sans',
});

export const metadata: Metadata = {
  title: 'Beta Preview — Shreyaan Vashishtha | sv7.dev',
  description:
    'Beta visual edition of sv7.dev — Mechanical & Aerospace Engineering portfolio of Shreyaan Vashishtha.',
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
      className={`${barlowCondensed.variable} ${plusJakartaSans.variable} beta-root relative min-h-screen overflow-x-hidden selection:bg-[#7af0f8] selection:text-[#0e0e11]`}
    >
      {/* Persistent subtle analog film grain texture */}
      <div aria-hidden="true" className="fixed inset-0 z-[1] beta-grain-overlay" />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
