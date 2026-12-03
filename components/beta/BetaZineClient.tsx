'use client';

import React, { useState } from 'react';
import { WebsiteData } from '@/types/content';
import { BetaZineNavbar } from '@/components/beta/BetaZineNavbar';
import { BetaZineHero } from '@/components/beta/BetaZineHero';
import { BetaBentoShowcase } from '@/components/beta/BetaBentoShowcase';
import { BetaEditorialFeed } from '@/components/beta/BetaEditorialFeed';
import { BetaCalloutBanner } from '@/components/beta/BetaCalloutBanner';
import { BetaFloatingDrawer } from '@/components/beta/BetaFloatingDrawer';
import { BetaZineFooter } from '@/components/beta/BetaZineFooter';
import { ZineReveal } from '@/components/beta/ZineReveal';
import { ZineModal, ZineDetailItem } from '@/components/beta/ZineModal';

interface BetaZineClientProps {
  data: WebsiteData;
}

export function BetaZineClient({ data }: BetaZineClientProps) {
  const [selectedDetail, setSelectedDetail] = useState<ZineDetailItem | null>(null);
  const [contactOpen, setContactOpen] = useState(false);

  const aquanautImage = data.projects?.[0]?.imageUrl;

  return (
    <div className="min-h-screen flex flex-col justify-between">
      <BetaZineNavbar
        siteName={data.settings.siteName}
        headerSettings={data.settings.header}
        projects={data.projects || []}
        experience={data.experience || []}
        education={data.education || []}
        certifications={data.certifications || []}
        skills={data.skills || []}
        onOpenDetail={(item) => setSelectedDetail(item)}
      />

      <main id="main-content" className="flex-1">
        <BetaZineHero
          profile={data.profile}
          onOpenContact={() => setContactOpen(true)}
        />

        <ZineReveal>
          <BetaBentoShowcase
            projects={data.projects || []}
            skills={data.skills || []}
            metrics={data.profile?.metrics || []}
            onOpenDetail={(item) => setSelectedDetail(item)}
          />
        </ZineReveal>

        <ZineReveal>
          <BetaEditorialFeed
            projects={data.projects || []}
            experience={data.experience || []}
            education={data.education || []}
            certifications={data.certifications || []}
            onOpenDetail={(item) => setSelectedDetail(item)}
          />
        </ZineReveal>

        <ZineReveal>
          <BetaCalloutBanner
            profile={data.profile}
            contactSettings={data.settings?.contact}
            externalOpen={contactOpen}
            onExternalClose={() => setContactOpen(false)}
            onOpen={() => setContactOpen(true)}
          />
        </ZineReveal>
      </main>

      <BetaZineFooter
        siteName={data.settings.siteName}
        profile={data.profile}
        socials={data.socials || []}
        footerNote={data.settings.footerNote}
        footerSettings={data.settings?.footer}
      />

      <BetaFloatingDrawer
        thumbnailUrl={aquanautImage}
        statusText="ASTRIX // AQUANAUT & CANSAT"
      />

      <ZineModal
        item={selectedDetail}
        onClose={() => setSelectedDetail(null)}
      />
    </div>
  );
}
