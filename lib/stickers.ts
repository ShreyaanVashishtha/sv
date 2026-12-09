export interface StickerAsset {
  src: string;
  alt: string;
  label: string;
  href?: string;
}

export const STICKER_PATHS = {
  rocket: '/images/stickers/rocket-recovery.png',
  aquanaut: '/images/stickers/aquanaut-sub.png',
  drone: '/images/stickers/uav-drone.png',
  gears: '/images/stickers/mech-gears.png',
  extruder: '/images/stickers/extruder-3d.png',
  caliper: '/images/stickers/vernier-caliper.png',
} as const;

export const HERO_SHOWCASE_STICKERS: StickerAsset[] = [
  {
    src: STICKER_PATHS.aquanaut,
    alt: 'Autonomous underwater vehicle schematic sticker',
    label: 'Aquanaut AUV',
    href: '#projects',
  },
  {
    src: STICKER_PATHS.rocket,
    alt: 'Rocket and parachute recovery system sticker',
    label: 'CanSat Aero',
    href: '#projects',
  },
  {
    src: STICKER_PATHS.drone,
    alt: 'Quadrotor UAV drone airframe sticker',
    label: 'ZeroDrag UAV',
    href: '#projects',
  },
  {
    src: STICKER_PATHS.extruder,
    alt: '3D printer direct-drive extruder and hotend sticker',
    label: 'DFAM & 3D',
    href: '#skills',
  },
];

const PROJECT_STICKER_RULES: Array<{ keywords: string[]; sticker: StickerAsset }> = [
  {
    keywords: ['aquanaut', 'submersible', 'marine', 'hull'],
    sticker: {
      src: STICKER_PATHS.aquanaut,
      alt: 'Submersible hull & marine robotics sticker',
      label: 'Submersible Hull',
    },
  },
  {
    keywords: ['recovery', 'cansat', 'rocket', 'parachute', 'aerospace'],
    sticker: {
      src: STICKER_PATHS.rocket,
      alt: 'Aerospace flight recovery & parachute deployment sticker',
      label: 'Flight Recovery',
    },
  },
  {
    keywords: ['zerodrag', 'uav', 'drone'],
    sticker: {
      src: STICKER_PATHS.drone,
      alt: 'Multi-rotor UAV frame design sticker',
      label: 'UAV Airframe',
    },
  },
  {
    keywords: ['cad', 'tolerance', 'gd&t', 'precision', 'dfam'],
    sticker: {
      src: STICKER_PATHS.caliper,
      alt: 'Precision vernier caliper metrology sticker',
      label: 'GD&T Metrology',
    },
  },
  {
    keywords: ['robot', 'light-tracking', 'vehicle', 'gear', 'mechanism'],
    sticker: {
      src: STICKER_PATHS.gears,
      alt: 'Meshed drivetrain gears mechanism sticker',
      label: 'Kinematics & Drive',
    },
  },
];

const SKILL_STICKER_RULES: Array<{ keywords: string[]; sticker: StickerAsset }> = [
  {
    keywords: ['engineering', 'cad', 'printing', 'additive'],
    sticker: {
      src: STICKER_PATHS.extruder,
      alt: '3D printing extruder and CAD prototyping sticker',
      label: 'CAD & Additive',
    },
  },
  {
    keywords: ['robotics', 'uav', 'systems'],
    sticker: {
      src: STICKER_PATHS.gears,
      alt: 'Mechanical gears and robotics sticker',
      label: 'Mechanisms & UAV',
    },
  },
];

const EXPERIENCE_STICKER_RULES: Array<{ keywords: string[]; sticker: StickerAsset }> = [
  {
    keywords: ['aquanaut'],
    sticker: {
      src: STICKER_PATHS.aquanaut,
      alt: 'Project Aquanaut submersible sticker',
      label: 'Aquanaut',
    },
  },
  {
    keywords: ['cansat', 'descent', 'recovery'],
    sticker: {
      src: STICKER_PATHS.rocket,
      alt: 'CanSat rocket recovery sticker',
      label: 'CanSat & Aero',
    },
  },
  {
    keywords: ['zerodrag', 'uav', 'drone'],
    sticker: {
      src: STICKER_PATHS.drone,
      alt: 'ZeroDrag UAV systems sticker',
      label: 'UAV Prototyping',
    },
  },
  {
    keywords: ['imeche', 'mechanical'],
    sticker: {
      src: STICKER_PATHS.gears,
      alt: 'Mechanical engineering gears sticker',
      label: 'IMechE',
    },
  },
];

function matchSticker(
  haystack: string,
  rules: Array<{ keywords: string[]; sticker: StickerAsset }>,
): StickerAsset | null {
  const normalized = haystack.toLowerCase();
  const hit = rules.find((rule) =>
    rule.keywords.some((kw) => normalized.includes(kw)),
  );
  return hit ? hit.sticker : null;
}

/** Resolve the matching die-cut illustration for a portfolio project card. */
export function getProjectSticker(project: {
  id?: string;
  title?: string;
  category?: string;
  tags?: string[];
}): StickerAsset | null {
  const haystack = [
    project.id,
    project.title,
    project.category,
    ...(project.tags || []),
  ]
    .filter(Boolean)
    .join(' ');
  return matchSticker(haystack, PROJECT_STICKER_RULES);
}

/** Resolve the matching die-cut illustration for a core skill discipline card. */
export function getSkillSticker(category: string): StickerAsset | null {
  return matchSticker(category || '', SKILL_STICKER_RULES);
}

/** Resolve the matching die-cut illustration for an experience milestone row. */
export function getExperienceSticker(role: string, company: string): StickerAsset | null {
  return matchSticker(`${role} ${company}`, EXPERIENCE_STICKER_RULES);
}
