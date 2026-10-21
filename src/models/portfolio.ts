// ─── Personal Info ──────────────────────────

export type PersonalInfo = {
  readonly avatar: string;
  readonly description: string;
  readonly location: string;
  readonly name: string;
  readonly subtitle: string;
  readonly tagline: string;
  readonly title: string;
};

// ─── Contact ────────────────────────────────

export type ContactInfo = {
  readonly email: string;
  readonly phone: string;
  readonly skype: string;
  readonly telegram: string;
  readonly viber: string;
  readonly whatsapp: string;
};

export type SocialLink = {
  readonly icon: string;
  readonly id: string;
  readonly label: string;
  readonly url: string;
};

// ─── Skills ─────────────────────────────────

export type Skill = {
  readonly level: number;
  readonly name: string;
};

export type SkillCategory = {
  readonly icon: string;
  readonly id: string;
  readonly skills: readonly Skill[];
  readonly title: string;
};

// ─── Experience ─────────────────────────────

export type ExperienceEntry = {
  readonly achievements: readonly string[];
  readonly company: string;
  readonly description: string;
  readonly id: string;
  readonly location: string;
  readonly period: string;
  readonly role: string;
  readonly tech: readonly string[];
  readonly client?: string;
  readonly url?: string;
};

// ─── Clients ────────────────────────────────

export type Client = {
  readonly id: string;
  readonly name: string;
  readonly url: string;
};

// ─── Portfolio ──────────────────────────────

export type PortfolioFilter = {
  readonly id: string;
  readonly label: string;
};

export type PortfolioItem = {
  readonly description: string;
  readonly filter: string;
  readonly id: string;
  readonly image: string;
  readonly tags: readonly string[];
  readonly title: string;
  readonly url: string;
};

// ─── Certifications ─────────────────────────

export type Certification = {
  readonly id: string;
  readonly issuer: string;
  readonly name: string;
};

// ─── Stats ──────────────────────────────────

export type Stat = {
  readonly id: string;
  readonly label: string;
  readonly suffix: string;
  readonly value: number;
};

// ─── Soft Skills ────────────────────────────

export type SoftSkill = {
  readonly icon: string;
  readonly id: string;
  readonly label: string;
};

// ─── Languages ──────────────────────────────

export type Language = {
  readonly id: string;
  readonly level: string;
  readonly name: string;
};

// ─── Testimonials ───────────────────────────

export type Testimonial = {
  readonly avatar: string;
  readonly company: string;
  readonly id: string;
  readonly name: string;
  readonly role: string;
  readonly text: string;
};

// ─── Star Wars Quotes ───────────────────────

export type SWQuote = {
  readonly author: string;
  readonly text: string;
};

// ─── Section Titles ─────────────────────────

export type SectionTitle = {
  readonly subtitle: string;
  readonly title: string;
};

export type SectionTitles = {
  readonly [key: string]: SectionTitle;
};
