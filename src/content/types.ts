export type Lang = 'en' | 'id';
export type L = Record<Lang, string>;

export type StopId =
  | 'departure'
  | 'coast'
  | 'viaduct'
  | 'sea-crossing'
  | 'cedar-town'
  | 'overlook'
  | 'terminal';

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

export type StopMeta = {
  id: StopId;
  /** Scroll progress center [0..1] where this stop is framed cleanly. */
  at: number;
  time: string;
  place: L;
  section: L;
  /** Light tone of the backdrop at this stop so UI picks matching contrast. */
  tone: 'day' | 'dusk' | 'night';
};
