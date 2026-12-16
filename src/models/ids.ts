export type SectionId =
  | 'about'
  | 'certifications'
  | 'clients'
  | 'contact'
  | 'experience'
  | 'hero'
  | 'portfolio'
  | 'skills';

export type NavItemId = Exclude<SectionId, 'certifications'>;

export type SocialIconId = 'facebook' | 'github' | 'linkedin' | 'telegram';

export type SkillCategoryId =
  | 'ai'
  | 'backend'
  | 'core'
  | 'principles'
  | 'styling'
  | 'testing'
  | 'tools';

export type PortfolioFilterId = 'all' | 'mobile' | 'mpa' | 'spa';
