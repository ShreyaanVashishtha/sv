import { getContent } from '@/lib/content';
import { BetaNavbar } from '@/components/beta/BetaNavbar';
import { BetaHero } from '@/components/beta/BetaHero';
import { BetaProjectsSection } from '@/components/beta/BetaProjectsSection';
import { BetaSkillsSection } from '@/components/beta/BetaSkillsSection';
import { BetaExperienceSection } from '@/components/beta/BetaExperienceSection';
import { BetaEducationSection } from '@/components/beta/BetaEducationSection';
import { BetaContactSection } from '@/components/beta/BetaContactSection';
import { BetaFooter } from '@/components/beta/BetaFooter';
import { AnimateIn } from '@/components/AnimateIn';

export const dynamic = 'force-dynamic';

export default async function BetaHomePage() {
  const data = await getContent();

  const visibility = data.settings?.sectionVisibility || {
    heroMetrics: true,
    projects: true,
    skills: true,
    experience: true,
    education: true,
    certifications: true,
    terminalCard: false,
    contact: true,
  };

  const headings = data.settings?.headings || {
    projectsEyebrow: 'Selected Works',
    projectsTitle: 'Featured Projects & Systems',
    projectsSubtitle:
      'Autonomous underwater vehicles, experimental rocketry recovery mechanisms, UAV airframes, and precision CAD assemblies.',
    skillsEyebrow: 'Core Capabilities',
    skillsTitle: 'Engineering Stack & Disciplines',
    skillsSubtitle:
      'Core engineering tools, CAD assemblies, aerodynamic mechanisms, and computational frameworks applied across aerospace and marine systems.',
    experienceEyebrow: 'Track Record',
    experienceTitle: 'Experience & Milestones',
    experienceSubtitle:
      'Engineering teams, UAV hardware prototyping, pedagogical mentorship, and technical leadership.',
    educationEyebrow: 'Academic Background',
    educationTitle: 'Education & Honors',
    educationSubtitle:
      'Undergraduate mechanical engineering at HKUST and certified credentials.',
    certificationsEyebrow: 'Standardized Credentials',
    certificationsTitle: 'Exams & Certifications',
    contactEyebrow: 'Get in Touch',
    contactTitle: 'Get in Touch',
    contactSubtitle:
      'Interested in aerospace engineering, Astrix rocketry, submersible systems, or technical collaboration? Reach out directly.',
  };

  const defaultOrder = ['projects', 'skills', 'experience', 'education', 'contact'];
  const userOrder =
    data.settings?.sectionOrder && data.settings.sectionOrder.length > 0
      ? data.settings.sectionOrder
      : defaultOrder;
  const missingSections = defaultOrder.filter((key) => !userOrder.includes(key));
  const sectionOrder = [...userOrder, ...missingSections];

  const renderSection = (key: string) => {
    switch (key) {
      case 'projects':
        return visibility.projects ? (
          <AnimateIn key="projects">
            <BetaProjectsSection
              projects={data.projects}
              eyebrow={headings.projectsEyebrow}
              title={headings.projectsTitle}
              subtitle={headings.projectsSubtitle}
              showImages={data.settings?.showProjectImages !== false}
            />
          </AnimateIn>
        ) : null;
      case 'skills':
        return visibility.skills ? (
          <AnimateIn key="skills">
            <BetaSkillsSection
              skills={data.skills}
              eyebrow={headings.skillsEyebrow}
              title={headings.skillsTitle}
              subtitle={headings.skillsSubtitle}
            />
          </AnimateIn>
        ) : null;
      case 'experience':
        return visibility.experience ? (
          <AnimateIn key="experience">
            <BetaExperienceSection
              experience={data.experience}
              eyebrow={headings.experienceEyebrow}
              title={headings.experienceTitle}
              subtitle={headings.experienceSubtitle}
            />
          </AnimateIn>
        ) : null;
      case 'education':
        return visibility.education ? (
          <AnimateIn key="education">
            <BetaEducationSection
              education={data.education || []}
              certifications={visibility.certifications ? data.certifications || [] : []}
              eyebrow={headings.educationEyebrow}
              title={headings.educationTitle}
              subtitle={headings.educationSubtitle}
              certificationsTitle={headings.certificationsTitle}
            />
          </AnimateIn>
        ) : null;
      case 'contact':
        return visibility.contact ? (
          <AnimateIn key="contact">
            <BetaContactSection
              profile={data.profile}
              socials={data.socials}
              contactMessage={data.settings.contactMessage}
              eyebrow={headings.contactEyebrow}
              title={headings.contactTitle}
              subtitle={headings.contactSubtitle}
              contactSettings={data.settings?.contact}
            />
          </AnimateIn>
        ) : null;
      default:
        return null;
    }
  };

  return (
    <main className="relative min-h-screen flex flex-col justify-between">
      <BetaNavbar siteName={data.settings.siteName} headerSettings={data.settings?.header} />

      <BetaHero
        profile={data.profile}
        socials={data.socials}
        showMetrics={visibility.heroMetrics}
        heroSettings={data.settings?.hero}
        contactSettings={data.settings?.contact}
      />

      {sectionOrder.map((sectionKey) => renderSection(sectionKey))}

      <BetaFooter
        siteName={data.settings.siteName}
        footerNote={data.settings.footerNote}
        footerSettings={data.settings?.footer}
      />
    </main>
  );
}
