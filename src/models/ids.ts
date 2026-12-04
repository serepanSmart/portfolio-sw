import type {
  NAV_ITEMS,
  PORTFOLIO_FILTERS,
  SECTION_LABELS,
  SKILL_CATEGORIES,
  SOCIAL_LINKS,
} from '@/data';

export type NavItemId = (typeof NAV_ITEMS)[number]['id'];

export type SectionId = keyof typeof SECTION_LABELS;

export type SocialIconId = (typeof SOCIAL_LINKS)[number]['icon'];

export type SkillCategoryId = (typeof SKILL_CATEGORIES)[number]['id'];

export type PortfolioFilterId = (typeof PORTFOLIO_FILTERS)[number]['id'];
