'use client';

import React, { useState } from 'react';
import { Profile, Social, ContactSettings } from '@/types/content';
import { copyToClipboard } from '@/lib/clipboard';
import {
  Mail,
  Check,
  Copy,
  Send,
  Github,
  Linkedin,
  Twitter,
  Instagram,
  ArrowUpRight,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

interface BetaContactSectionProps {
  profile: Profile;
  socials: Social[];
  contactMessage?: string;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  contactSettings?: ContactSettings;
}

export function BetaContactSection({
  profile,
  socials,
  contactMessage,
  eyebrow = 'Get in Touch',
  title = 'Get in Touch',
  subtitle,
  contactSettings,
}: BetaContactSectionProps) {
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const formTitle = contactSettings?.formTitle || 'Send a Message';
  const subjectLabel = contactSettings?.subjectLabel || 'Subject / Topic';
  const subjectPlaceholder =
    contactSettings?.subjectPlaceholder || 'e.g. Astrix Rocketry, Project Aquanaut, Engineering Inquiry';
  const messageLabel = contactSettings?.messageLabel || 'Your Message';
  const messagePlaceholder =
    contactSettings?.messagePlaceholder || 'Tell me about your project, inquiry, or question...';
  const submitButtonText = contactSettings?.submitButtonText || 'Send Message';
  const responseDisclaimer =
    contactSettings?.responseDisclaimer || 'Typically replies within 24–48 hours.';
  const displayEmail =
    contactSettings?.publicDisplayEmail || profile.email || 'contact@sv7.dev';

  const handleCopyEmail = async () => {
    const ok = await copyToClipboard(displayEmail);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    if (!cleanName || !cleanEmail || !cleanMessage) {
      setErrorMessage('Please fill in all required fields.');
      return;
    }

    setSubmitting(true);
    setErrorMessage('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          subject: cleanSubject,
          message: cleanMessage,
        }),
      });

      const json = await res.json();
      if (res.ok && json.success) {
        setSubmitted(true);
        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
      } else {
        setErrorMessage(json.error || 'Failed to deliver message. Please try again.');
      }
    } catch {
      setErrorMessage('Network error while delivering message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const activeSocials = (socials || []).filter(
    (s) =>
      s.url !== '#contact' &&
      !s.name.toLowerCase().includes('dispatch') &&
      !s.name.toLowerCase().includes('contact') &&
      !s.name.toLowerCase().includes('message')
  );

  const hasInstagram = activeSocials.some((s) => s.name.toLowerCase().includes('insta'));
  const effectiveSocials = hasInstagram
    ? activeSocials
    : [
        ...activeSocials,
        {
          name: 'Instagram (@sv.snap)',
          url: 'https://www.instagram.com/sv.snap/',
          icon: 'instagram',
        },
      ];

  const renderSocialIcon = (nameOrIcon: string) => {
    const lower = nameOrIcon.toLowerCase();
    if (lower.includes('git')) return <Github className="w-4 h-4 text-[#7af0f8]" />;
    if (lower.includes('link')) return <Linkedin className="w-4 h-4 text-[#8e9bff]" />;
    if (lower.includes('insta')) return <Instagram className="w-4 h-4 text-[#f06d5b]" />;
    if (lower.includes('twit') || lower.includes('x')) return <Twitter className="w-4 h-4" />;
    return <ArrowUpRight className="w-4 h-4 text-zinc-300" />;
  };

  return (
    <section id="contact" className="py-14 md:py-20 border-t border-white/10 relative">
      <div className="max-w-5xl mx-auto px-6">
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-[#7af0f8] uppercase tracking-widest mb-2">
            <MessageSquare className="w-4 h-4" />
            <span>{eyebrow}</span>
          </div>
          <h2 className="beta-display beta-chromatic-text text-3xl sm:text-4xl md:text-5xl text-white">
            {title}
          </h2>
          <p className="text-xs md:text-sm text-zinc-400 mt-2.5 max-w-2xl leading-relaxed">
            {subtitle ||
              contactMessage ||
              'Interested in mechanical engineering internships, Astrix projects, or technical collaboration? Reach out directly.'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Contact Form Card */}
          <div className="lg:col-span-7 beta-card p-6 md:p-8 rounded-3xl">
            <h3 className="text-lg font-bold text-white mb-5 tracking-tight">
              {formTitle}
            </h3>

            {submitted ? (
              <div className="p-6 rounded-2xl bg-[#a6f26b]/10 border border-[#a6f26b]/30 text-center space-y-3">
                <CheckCircle2 className="w-8 h-8 text-[#a6f26b] mx-auto" />
                <h4 className="text-base font-bold text-white">Message Sent</h4>
                <p className="text-xs text-zinc-300">
                  Thank you for reaching out. Your message has been delivered directly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="beta-pill-halo px-4 py-2 rounded-full text-xs mt-2"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono text-zinc-400 uppercase tracking-wider mb-1.5">
                      Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full px-4 py-2.5 rounded-2xl bg-[#0e0e11] border border-white/15 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#7af0f8]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono text-zinc-400 uppercase tracking-wider mb-1.5">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-4 py-2.5 rounded-2xl bg-[#0e0e11] border border-white/15 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#7af0f8]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-zinc-400 uppercase tracking-wider mb-1.5">
                    {subjectLabel}
                  </label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder={subjectPlaceholder}
                    className="w-full px-4 py-2.5 rounded-2xl bg-[#0e0e11] border border-white/15 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#8e9bff]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-zinc-400 uppercase tracking-wider mb-1.5">
                    {messageLabel} *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={messagePlaceholder}
                    className="w-full px-4 py-3 rounded-2xl bg-[#0e0e11] border border-white/15 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#f06d5b] resize-y"
                  />
                </div>

                {errorMessage && (
                  <div className="flex items-center gap-2 text-xs text-[#f06d5b] bg-[#f06d5b]/10 border border-[#f06d5b]/30 px-4 py-2.5 rounded-2xl font-mono">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="beta-pill-primary px-6 py-3 rounded-full text-xs sm:text-sm flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{submitting ? 'Sending...' : submitButtonText}</span>
                  </button>
                  <span className="text-[11px] font-mono text-zinc-400">
                    {responseDisclaimer}
                  </span>
                </div>
              </form>
            )}
          </div>

          {/* Direct Channels & Socials */}
          <div className="lg:col-span-5 space-y-4">
            <div className="beta-card p-6 rounded-3xl space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-white/[0.05] border border-white/10">
                  <Mail className="w-4 h-4 text-[#f06d5b]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Direct Contact</h3>
                  <p className="text-xs text-zinc-400 font-mono">{displayEmail}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="beta-pill-halo w-full py-2.5 px-4 rounded-full text-xs flex items-center justify-center gap-2"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#a6f26b]" />
                    <span className="text-[#a6f26b]">Address Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#7af0f8]" />
                    <span>{contactSettings?.copyAddressText || 'Copy Contact Address'}</span>
                  </>
                )}
              </button>
            </div>

            {effectiveSocials.length > 0 && (
              <div className="beta-card p-6 rounded-3xl space-y-3">
                <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-400">
                  Profiles &amp; Links
                </h3>
                <div className="space-y-2">
                  {effectiveSocials.map((s, idx) => (
                    <a
                      key={idx}
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between px-4 py-2.5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 hover:border-white/25 transition-all text-xs font-medium text-zinc-200 hover:text-white"
                    >
                      <span className="flex items-center gap-2.5">
                        {renderSocialIcon(s.icon || s.name)}
                        <span>{s.name}</span>
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
