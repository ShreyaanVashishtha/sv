'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Profile, ContactSettings } from '@/types/content';
import { copyToClipboard } from '@/lib/clipboard';
import { X, Send, Check, Copy, CheckCircle2, AlertCircle, ArrowUpRight } from 'lucide-react';

interface BetaCalloutBannerProps {
  profile: Profile;
  contactSettings?: ContactSettings;
  externalOpen: boolean;
  onExternalClose: () => void;
  onOpen: () => void;
}

export function BetaCalloutBanner({
  profile,
  contactSettings,
  externalOpen,
  onExternalClose,
  onOpen,
}: BetaCalloutBannerProps) {
  const [mounted, setMounted] = useState(false);
  const [copied, setCopied] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!externalOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onExternalClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [externalOpen, onExternalClose]);

  const displayEmail = contactSettings?.publicDisplayEmail || profile.email || 'contact@sv7.dev';

  const handleCopy = async () => {
    const ok = await copyToClipboard(displayEmail);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setErrorMsg('Please fill in all required fields.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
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
        setErrorMsg(json.error || 'Failed to send message.');
      }
    } catch {
      setErrorMsg('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="callout" className="bg-[#F6F6F6] pb-16 px-5 md:px-6">
      <div className="max-w-[1360px] mx-auto">
        <div className="relative overflow-hidden rounded-[28px] bg-[#121215] p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Subtle geometric corner accent lines */}
          <svg
            aria-hidden="true"
            viewBox="0 0 180 120"
            className="hidden md:block absolute right-6 top-0 w-44 h-28 text-[#C4F82A] opacity-25 pointer-events-none"
            fill="none"
          >
            <path d="M180 0 L60 120" stroke="currentColor" strokeWidth="2" />
            <path d="M180 35 L95 120" stroke="#2E5BFF" strokeWidth="2" />
            <path d="M180 70 L130 120" stroke="#FF4F38" strokeWidth="2" />
          </svg>

          <div className="relative z-10 max-w-2xl space-y-2">
            <span className="font-zine-mono text-xs uppercase tracking-[0.08em] text-[#C4F82A] block">
              Direct Inquiries &amp; Collaboration
            </span>
            <h2 className="zine-h2 text-white">Get in Touch</h2>
            <p className="text-sm sm:text-base text-[#A1A1AA] leading-relaxed">
              Interested in mechanical engineering internships, Astrix rocketry, submersible hull systems, or technical collaboration? Reach out directly.
            </p>
          </div>

          <div className="relative z-10 flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="rounded-full bg-[#1c1c21] hover:bg-[#27272a] border border-white/15 text-white font-zine-mono text-xs px-5 py-3.5 inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#C4F82A]" />
                  <span className="text-[#C4F82A]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>{displayEmail}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onOpen}
              className="rounded-full bg-white text-[#111111] font-bold px-7 py-3.5 text-sm inline-flex items-center gap-2 hover:bg-[#C4F82A] transition-all active:scale-95 cursor-pointer"
            >
              <span>Send a Message</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Contact Composer Modal */}
      {mounted &&
        externalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="presentation"
            onClick={onExternalClose}
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md"
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="zine-contact-title"
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg rounded-[24px] bg-[#121215] border border-white/[0.16] p-6 sm:p-8 text-white zine-drawer-in"
            >
              <button
                type="button"
                onClick={onExternalClose}
                aria-label="Close contact form"
                className="absolute top-5 right-5 w-9 h-9 rounded-full bg-[#1c1c21] hover:bg-[#C4F82A] text-white hover:text-[#111111] border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <span className="font-zine-mono text-[11px] uppercase tracking-[0.08em] text-[#C4F82A] block mb-2">
                Direct Message // {displayEmail}
              </span>
              <h3 id="zine-contact-title" className="text-2xl font-extrabold tracking-tight mb-5">
                {contactSettings?.formTitle || 'Send a Message'}
              </h3>

              {submitted ? (
                <div className="p-6 rounded-2xl bg-[#09090b] border border-[#C4F82A]/40 text-center space-y-3">
                  <CheckCircle2 className="w-8 h-8 text-[#C4F82A] mx-auto" />
                  <h4 className="font-bold text-base">Message Delivered</h4>
                  <p className="text-xs text-[#A1A1AA]">
                    Thanks for reaching out. I typically respond within 24–48 hours.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="rounded-full bg-[#1c1c21] text-white text-xs font-semibold px-4 py-2"
                  >
                    Send Another
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="font-zine-mono text-[11px] uppercase tracking-[0.08em] text-[#A1A1AA] block mb-1.5">
                        Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#09090b] border border-white/15 text-sm text-white focus:outline-none focus:border-[#C4F82A]"
                      />
                    </div>
                    <div>
                      <label className="font-zine-mono text-[11px] uppercase tracking-[0.08em] text-[#A1A1AA] block mb-1.5">
                        Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#09090b] border border-white/15 text-sm text-white focus:outline-none focus:border-[#C4F82A]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-zine-mono text-[11px] uppercase tracking-[0.08em] text-[#A1A1AA] block mb-1.5">
                      {contactSettings?.subjectLabel || 'Subject / Topic'}
                    </label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder={
                        contactSettings?.subjectPlaceholder ||
                        'e.g. Astrix Rocketry, Project Aquanaut, Internship Inquiry'
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#09090b] border border-white/15 text-sm text-white focus:outline-none focus:border-[#C4F82A]"
                    />
                  </div>

                  <div>
                    <label className="font-zine-mono text-[11px] uppercase tracking-[0.08em] text-[#A1A1AA] block mb-1.5">
                      {contactSettings?.messageLabel || 'Your Message'} *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={
                        contactSettings?.messagePlaceholder ||
                        'Tell me about your project or inquiry...'
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#09090b] border border-white/15 text-sm text-white focus:outline-none focus:border-[#C4F82A] resize-y"
                    />
                  </div>

                  {errorMsg && (
                    <div className="flex items-center gap-2 text-xs text-[#FF4F38] bg-[#FF4F38]/10 border border-[#FF4F38]/30 px-3.5 py-2.5 rounded-xl font-zine-mono">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="rounded-full bg-[#C4F82A] text-[#111111] font-bold px-6 py-3 text-sm inline-flex items-center gap-2 disabled:opacity-60 active:scale-95 transition-all cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                    </button>
                    <span className="font-zine-mono text-[11px] text-[#A1A1AA]">
                      {contactSettings?.responseDisclaimer || 'Replies within 24–48h'}
                    </span>
                  </div>
                </form>
              )}
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
