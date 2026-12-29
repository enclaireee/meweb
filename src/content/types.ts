export type Lang = 'en' | 'id';
export type L = Record<Lang, string>;

export type ChapterId =
  | 'sky'
  | 'work'
  | 'experience'
  | 'leadership'
  | 'skills'
  | 'contact';

export type ProjectGroup = 'web' | 'data' | 'hardware';

export type Project = {
  id: string;
  title: L;
  period: L;
  role: L;
  summary: L;
  facts: L[];
  tags: string[];
  group: ProjectGroup;
  links: { label: L; href: string }[];
  media: { src: string; alt: L }[];
};

export type RoleEntry = {
  period: L;
  current?: boolean;
  title: L;
  org: string | L;
  badge?: L;
  summary: L;
  highlights: L[];
  tags?: string[];
  projectId?: string;
};

export type AwardEntry = {
  title: L;
  detail: L;
  year: string;
};

export type SkillGroup = {
  label: L;
  items: string | L;
};

export type ChapterMeta = {
  id: ChapterId;
  shortLabel: L;
  section: L;
  tone: 'sky' | 'forest' | 'valley' | 'dusk' | 'ridge' | 'night';
};
