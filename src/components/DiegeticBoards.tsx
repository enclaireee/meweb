'use client';

import {
  getProject,
  journey,
  profile,
  projects,
  ui,
  type Lang,
  type Project,
  type ProjectGroup,
} from '@/content';
import {
  ArrowDownIcon,
  ArrowRightIcon,
  CopyIcon,
  DownloadIcon,
  ExternalIcon,
} from './Icons';

export type BoardDomKey =
  | 'departureSign'
  | 'aboutBoard'
  | 'carriagePlaque'
  | 'projectsBoard'
  | 'villageBoard'
  | 'timetableBoard'
  | 'terminalBoard'
  | 'nakazuri-0'
  | 'nakazuri-1'
  | 'nakazuri-2'
  | 'nakazuri-3';

/** Exact CSS pixel sizes aligned to CSS_SCALE = 150 so exterior boards render at 1:1 native Retina scale. */
export const BOARD_CSS_DIMS: Record<BoardDomKey, { w: number; h: number }> = {
  departureSign: { w: 870, h: 548 },
  aboutBoard: { w: 810, h: 622 },
  carriagePlaque: { w: 760, h: 522 },
  projectsBoard: { w: 915, h: 682 },
  villageBoard: { w: 900, h: 645 },
  timetableBoard: { w: 855, h: 630 },
  terminalBoard: { w: 855, h: 608 },
  'nakazuri-0': { w: 220, h: 297 },
  'nakazuri-1': { w: 220, h: 297 },
  'nakazuri-2': { w: 220, h: 297 },
  'nakazuri-3': { w: 220, h: 297 },
};

export type DiegeticBoardsProps = {
  lang: Lang;
  selectedRoleIdx: number;
  activeGroup: 'all' | ProjectGroup;
  copiedEmail: boolean;
  onJumpStop: (idx: number) => void;
  onSelectRole: (idx: number) => void;
  onSetGroup: (group: 'all' | ProjectGroup) => void;
  onOpenProject: (project: Project) => void;
  onCopyEmail: () => void;
};

/** Subtle archival double-hairline inner mat + four tiny brass corner rivets. */
function ArchivalFrameChrome({
  variant,
  children,
  className = '',
}: {
  variant: 'cotton' | 'washi';
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`relative flex h-full w-full flex-col overflow-hidden text-[#0f1924] select-text ${
        variant === 'cotton' ? 'paper-board-cotton' : 'paper-board-washi'
      } ${className}`}
    >
      {/* Archival double-hairline printed frame border */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 border border-[#0f1924]/22"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[21px] border border-[#0f1924]/10"
      />
      {/* Four tiny brass corner pinheads */}
      {[
        'top-7 left-7',
        'top-7 right-7',
        'bottom-7 left-7',
        'bottom-7 right-7',
      ].map((pos) => (
        <span
          key={pos}
          aria-hidden="true"
          className={`pointer-events-none absolute ${pos} size-2 rounded-full bg-gradient-to-br from-[#eed08c] via-[#c79942] to-[#8a631d] shadow-[0_1px_2px_rgba(15,25,36,0.35)]`}
        />
      ))}
      <div className="relative z-10 flex h-full w-full flex-col px-12 py-10">
        {children}
      </div>
    </div>
  );
}

const GROUPS: ('all' | ProjectGroup)[] = ['all', 'web', 'data', 'hardware'];

export function renderDiegeticBoard(
  key: BoardDomKey,
  props: DiegeticBoardsProps,
): React.ReactNode {
  const {
    lang,
    selectedRoleIdx,
    activeGroup,
    copiedEmail,
    onJumpStop,
    onSelectRole,
    onSetGroup,
    onOpenProject,
    onCopyEmail,
  } = props;

  // ---- Stop 0: Departure Bluff Monument ----
  if (key === 'departureSign') {
    return (
      <ArchivalFrameChrome variant="cotton">
        <p className="text-[14px] font-bold tracking-[0.14em] text-[#b83c22] uppercase">
          {lang === 'en'
            ? 'Coastal Paper Line · 14:00 Departure'
            : 'Jalur Pesisir Kertas · 14:00 Berangkat'}
        </p>

        <h1 className="font-editorial mt-3 text-[66px] leading-[1.01] font-medium tracking-[-0.025em] text-[#0f1924]">
          Muhammad
          <br />
          Fatih Zamzami
        </h1>

        <div className="my-5 h-px w-full bg-[#0f1924]/20" />

        <p className="text-[22px] font-semibold tracking-tight text-[#1b4734]">
          {journey.hero.subtitle[lang]}
        </p>
        <p className="mt-2 max-w-[92%] text-[19px] leading-[1.5] font-medium text-[#243444]">
          {journey.hero.line[lang]}
        </p>

        <div className="mt-auto flex items-center gap-4 pt-5">
          <button
            type="button"
            onClick={() => onJumpStop(1)}
            className="inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-[#b83c22] px-7 py-3.5 text-[17px] font-semibold text-[#fdf8ee] shadow-[0_3px_10px_rgba(184,60,34,0.28)] transition-colors hover:bg-[#0f1924] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b83c22]"
          >
            <span>{ui.scrollCue[lang]}</span>
            <ArrowDownIcon className="size-4" />
          </button>

          <button
            type="button"
            onClick={() => onJumpStop(3)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#0f1924]/30 bg-[#0f1924]/[0.03] px-6 py-3 text-[17px] font-semibold text-[#0f1924] transition-colors hover:border-[#b83c22] hover:bg-[#b83c22]/8 hover:text-[#b83c22] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b83c22]"
          >
            <span>{ui.nav.work[lang]}</span>
            <ArrowRightIcon className="size-4" />
          </button>
        </div>
      </ArchivalFrameChrome>
    );
  }

  // ---- Stop 1: The Coast — About Board ----
  if (key === 'aboutBoard') {
    return (
      <ArchivalFrameChrome variant="cotton">
        <p className="text-[14px] font-bold tracking-[0.14em] text-[#b83c22] uppercase">
          {lang === 'en' ? '15:15 · The Coast' : '15:15 · Pesisir'}
        </p>
        <h2 className="font-editorial mt-2 text-[56px] leading-[1.06] font-medium tracking-[-0.02em] text-[#0f1924]">
          {journey.about.heading[lang]}
        </h2>

        <div className="my-5 h-px w-full bg-[#0f1924]/20" />

        <div className="flex flex-col gap-5">
          {journey.about.paragraphs.map((p, idx) => (
            <p
              key={idx}
              className={
                idx === 0
                  ? 'text-[20px] leading-[1.52] font-semibold text-[#0f1924]'
                  : 'text-[18.5px] leading-[1.56] font-medium text-[#223242]'
              }
            >
              {p[lang]}
            </p>
          ))}
        </div>
      </ArchivalFrameChrome>
    );
  }

  // ---- Stop 2a: 4 Swinging Overhead Nakazuri Experience Posters ----
  if (key.startsWith('nakazuri-')) {
    const idx = Number(key.split('-')[1] ?? 0);
    const role = journey.experience.roles[idx] ?? journey.experience.roles[0]!;
    const active = idx === selectedRoleIdx;
    const shortLabels = [
      { org: 'PT PGAS', sub: 'SCADA & Automation' },
      { org: 'FTUI · Math 2', sub: lang === 'en' ? 'Teaching Assistant' : 'Asisten Dosen' },
      { org: 'FTUI · Comp. Thinking', sub: lang === 'en' ? 'Teaching Assistant' : 'Asisten Dosen' },
      { org: 'EXERCISE FTUI', sub: 'Software Engineer' },
    ];
    const info = shortLabels[idx]!;
    return (
      <button
        type="button"
        onClick={() => onSelectRole(idx)}
        className={`paper-board-cotton relative flex h-full w-full cursor-pointer flex-col items-center justify-between overflow-hidden border-2 p-3 text-center transition-all ${
          active
            ? 'border-[#b83c22] shadow-[0_0_0_2px_rgba(184,60,34,0.22)]'
            : 'border-[#0f1924]/25 hover:border-[#b83c22]'
        }`}
      >
        <div
          className={`w-full py-2 text-[13px] font-bold tracking-[0.16em] text-[#fdf8ee] ${
            active ? 'bg-[#b83c22]' : 'bg-[#1b4734]'
          }`}
        >
          0{idx + 1}
        </div>

        <div className="my-auto flex flex-col items-center px-1">
          <span className="font-editorial text-[21px] leading-[1.15] font-semibold text-[#0f1924]">
            {info.org}
          </span>
          <span
            className={`mt-2 text-[13px] font-semibold ${
              active ? 'text-[#b83c22]' : 'text-[#243444]'
            }`}
          >
            {info.sub}
          </span>
          <div className="my-3 h-px w-20 bg-[#0f1924]/22" />
          <span className="text-[12px] font-semibold tabular-nums text-[#354352]">
            {role.period[lang]}
          </span>
        </div>

        {active ? (
          <span className="mb-1 inline-flex size-12 items-center justify-center rounded-full border-2 border-[#b83c22] text-[10px] font-extrabold tracking-wider text-[#b83c22]">
            {lang === 'en' ? 'ACTIVE' : 'AKTIF'}
          </span>
        ) : (
          <span className="mb-2 text-[10.5px] font-bold tracking-wider text-[#434d59] uppercase">
            {lang === 'en' ? 'Click to read' : 'Klik baca'}
          </span>
        )}
      </button>
    );
  }

  // ---- Stop 2b: Framed Wooden Carriage Plaque (Experience) ----
  if (key === 'carriagePlaque') {
    const role = journey.experience.roles[selectedRoleIdx] ?? journey.experience.roles[0]!;
    const tabLabels = [
      'PGAS · SCADA',
      lang === 'en' ? 'Adv. Math TA' : 'Asdos Mattek 2',
      lang === 'en' ? 'Comp. Thinking TA' : 'Asdos CT',
      'EXERCISE FTUI',
    ];
    const orgText = typeof role.org === 'string' ? role.org : role.org[lang];
    return (
      <ArchivalFrameChrome variant="cotton">
        <p className="text-[12.5px] font-bold tracking-[0.14em] text-[#b83c22] uppercase">
          {lang === 'en'
            ? '16:30 · Inside Carriage · The Viaduct'
            : '16:30 · Dalam Gerbong · Jembatan'}
        </p>
        <h2 className="font-editorial mt-1 text-[44px] leading-[1.06] font-medium text-[#0f1924]">
          {journey.experience.heading[lang]}
        </h2>

        {/* Role Selector Tabs */}
        <div className="mt-3 flex flex-wrap gap-2 border-b border-[#0f1924]/18 pb-3.5" role="tablist">
          {tabLabels.map((lbl, i) => {
            const on = i === selectedRoleIdx;
            return (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => onSelectRole(i)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
                  on
                    ? 'bg-[#0f1924] text-[#fdf8ee]'
                    : 'border border-[#0f1924]/24 text-[#1e2d3b] hover:border-[#b83c22] hover:text-[#b83c22]'
                }`}
              >
                {lbl}
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex flex-1 flex-col">
          <h3 className="font-editorial text-[29px] leading-[1.16] font-semibold text-[#0f1924]">
            {role.title[lang]}
          </h3>
          <p className="mt-1 text-[15px] font-semibold text-[#1b4734]">
            {orgText} <span className="mx-1.5 text-[#0f1924]/35">·</span>{' '}
            <span className="tabular-nums text-[#344454]">{role.period[lang]}</span>
          </p>

          <p className="mt-3 text-[16.5px] leading-[1.52] font-medium text-[#1c2b3a]">
            {role.summary[lang]}
          </p>

          {role.highlights.length > 0 && (
            <p className="mt-2.5 flex gap-2 text-[15px] leading-[1.48] font-medium text-[#2c3b4a]">
              <span className="font-bold text-[#b83c22]">•</span>
              <span>{role.highlights[0]![lang]}</span>
            </p>
          )}

          {role.projectId && (
            <div className="mt-auto pt-4">
              <button
                type="button"
                onClick={() => {
                  const proj = getProject(role.projectId!);
                  if (proj) onOpenProject(proj);
                }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#b83c22] px-5 py-2.5 text-[14.5px] font-semibold text-[#fdf8ee] transition-colors hover:bg-[#0f1924]"
              >
                <span>{ui.projects.related[lang]}</span>
                <ArrowRightIcon className="size-3.5" />
              </button>
            </div>
          )}
        </div>
      </ArchivalFrameChrome>
    );
  }

  // ---- Stop 3: Sea Crossing Sunset Pier Gallery (Selected Work — All 8 Projects!) ----
  if (key === 'projectsBoard') {
    const list =
      activeGroup === 'all' ? projects : projects.filter((pr) => pr.group === activeGroup);

    return (
      <ArchivalFrameChrome variant="cotton">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[13px] font-bold tracking-[0.14em] text-[#b83c22] uppercase">
              {lang === 'en' ? '17:45 · Sea Crossing Gallery' : '17:45 · Galeri Lintas Laut'}
            </p>
            <h2 className="font-editorial mt-1 text-[48px] leading-[1.05] font-medium text-[#0f1924]">
              {journey.projectsSection.heading[lang]}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2 pb-1">
            {GROUPS.map((g) => {
              const on = activeGroup === g;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => onSetGroup(g)}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[13.5px] font-semibold transition-colors ${
                    on
                      ? 'bg-[#0f1924] text-[#fdf8ee]'
                      : 'border border-[#0f1924]/25 text-[#1f2e3d] hover:border-[#b83c22] hover:text-[#b83c22]'
                  }`}
                >
                  {g === 'all' ? ui.projects.all[lang] : ui.projects.groups[g][lang]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 grid flex-1 grid-cols-2 content-start gap-3.5">
          {list.map((proj) => {
            const full = proj.title[lang];
            const cut = full.indexOf(': ');
            const shortName = cut > 0 ? full.slice(0, cut) : full;
            const sub = cut > 0 ? full.slice(cut + 2) : proj.summary[lang];
            const dotCol =
              proj.group === 'web'
                ? 'bg-[#1b4734]'
                : proj.group === 'data'
                  ? 'bg-[#a87420]'
                  : 'bg-[#b83c22]';

            return (
              <button
                key={proj.id}
                type="button"
                onClick={() => onOpenProject(proj)}
                className="group flex h-[112px] cursor-pointer flex-col justify-between rounded-lg border border-[#0f1924]/22 bg-[#0f1924]/[0.025] px-4 py-2.5 text-left transition-all hover:border-[#b83c22] hover:bg-[#b83c22]/[0.07]"
              >
                <div className="flex w-full items-center justify-between gap-2 text-[12px] font-semibold text-[#3a4856]">
                  <span className="flex items-center gap-1.5">
                    <span className={`size-2 rounded-full ${dotCol}`} />
                    <span>{ui.projects.groups[proj.group][lang]}</span>
                  </span>
                  <span className="tabular-nums">{proj.period[lang]}</span>
                </div>

                <div className="flex w-full items-baseline justify-between gap-2">
                  <span className="font-editorial min-w-0 text-[20px] leading-[1.14] font-semibold text-[#0f1924] transition-colors group-hover:text-[#b83c22]">
                    {shortName}
                  </span>
                  <ArrowRightIcon className="size-3.5 shrink-0 text-[#0f1924]/60 transition-transform group-hover:translate-x-0.5 group-hover:text-[#b83c22]" />
                </div>

                <p className="w-full truncate text-[12.5px] leading-[1.3] font-medium text-[#293949]">
                  {sub}
                </p>
              </button>
            );
          })}
        </div>
      </ArchivalFrameChrome>
    );
  }

  // ---- Stop 4: Paper Lantern Village Backlit Shoji Board (Leadership & Awards) ----
  if (key === 'villageBoard') {
    return (
      <ArchivalFrameChrome variant="washi">
        <p className="text-[13px] font-bold tracking-[0.14em] text-[#b83c22] uppercase">
          {lang === 'en' ? '18:45 · Paper Lantern Village' : '18:45 · Desa Lentera Kertas'}
        </p>
        <h2 className="font-editorial mt-1 text-[46px] leading-[1.05] font-medium text-[#0f1924]">
          {journey.leadership.heading[lang]}
        </h2>

        <div className="my-4 h-px w-full bg-[#0f1924]/22" />

        <div className="grid flex-1 grid-cols-[1.35fr_1fr] gap-7">
          {/* Left column: 4 Leadership roles */}
          <ul className="flex flex-col justify-between gap-3">
            {journey.leadership.roles.map((r, i) => {
              const org = typeof r.org === 'string' ? r.org : r.org[lang];
              return (
                <li key={i} className="flex flex-col">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-editorial text-[21px] leading-snug font-semibold text-[#0f1924]">
                      {r.title[lang]}
                    </span>
                    <span className="text-[12.5px] font-semibold tabular-nums text-[#1b4734]">
                      {org} · {r.period[lang]}
                    </span>
                  </div>
                  <p className="mt-1 text-[13.5px] leading-[1.42] font-medium text-[#223242]">
                    {r.summary[lang]}
                  </p>
                  {r.projectId && (
                    <button
                      type="button"
                      onClick={() => {
                        const proj = getProject(r.projectId!);
                        if (proj) onOpenProject(proj);
                      }}
                      className="mt-1.5 inline-flex w-fit cursor-pointer items-center gap-1.5 text-[12.5px] font-bold text-[#b83c22] underline underline-offset-4 hover:text-[#0f1924]"
                    >
                      <span>{ui.projects.related[lang]}</span>
                      <ArrowRightIcon className="size-3" />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>

          {/* Right column: 4 Awards separated by shoji muntin */}
          <ul className="flex flex-col justify-between gap-3 border-l border-[#0f1924]/22 pl-6">
            {journey.leadership.awards.map((a, i) => (
              <li key={i} className="flex flex-col">
                <span className="text-[12.5px] font-bold tabular-nums tracking-wider text-[#b83c22]">
                  {a.year}
                </span>
                <span className="font-editorial mt-0.5 text-[22px] leading-snug font-semibold text-[#0f1924]">
                  {a.title[lang]}
                </span>
                <p className="mt-0.5 text-[13.5px] leading-[1.4] font-medium text-[#263646]">
                  {a.detail[lang]}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </ArchivalFrameChrome>
    );
  }

  // ---- Stop 5: Twilight Ridge Station Timetable (Skills & Education) ----
  if (key === 'timetableBoard') {
    const ed = journey.skillsAndEducation.education;
    return (
      <ArchivalFrameChrome variant="washi">
        <p className="text-[13px] font-bold tracking-[0.14em] text-[#b83c22] uppercase">
          {lang === 'en' ? '19:45 · Twilight Ridge Timetable' : '19:45 · Jadwal Puncak Senja'}
        </p>
        <h2 className="font-editorial mt-1 text-[46px] leading-[1.05] font-medium text-[#0f1924]">
          {journey.skillsAndEducation.heading[lang]}
        </h2>

        {/* Featured Education Station Band */}
        <div className="mt-4 rounded-sm border border-[#1b4734]/35 bg-[#1b4734]/[0.07] px-5 py-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-editorial text-[26px] leading-tight font-semibold text-[#0f1924]">
              {ed.degree[lang]}
            </h3>
            <span className="text-[14px] font-bold tabular-nums text-[#1b4734]">
              {ed.period[lang]}
            </span>
          </div>
          <p className="mt-0.5 text-[15.5px] font-semibold text-[#1b4734]">{ed.school}</p>
          <p className="mt-1.5 text-[14.5px] leading-[1.45] font-medium text-[#223242]">
            {ed.coursework[lang]}
          </p>
        </div>

        {/* Ruled Railway Timetable Schedule for Skills */}
        <dl className="mt-5 flex flex-1 flex-col justify-between divide-y divide-[#0f1924]/18">
          {journey.skillsAndEducation.groups.map((g, i) => (
            <div key={i} className="grid grid-cols-[200px_1fr] items-baseline gap-4 py-3 first:pt-1">
              <dt className="text-[15px] font-bold text-[#b83c22]">{g.label[lang]}</dt>
              <dd className="text-[17px] leading-[1.45] font-medium text-[#0f1924]">
                {typeof g.items === 'string' ? g.items : g.items[lang]}
              </dd>
            </div>
          ))}
        </dl>
      </ArchivalFrameChrome>
    );
  }

  // ---- Stop 6: Night Terminal Station Illuminated Dispatch Window (Contact) ----
  return (
    <ArchivalFrameChrome variant="washi">
      {/* Classic Japanese Eki-meihyo green station header band */}
      <div className="-mx-2 flex items-center justify-between bg-[#1b4734] px-5 py-3 text-[14px] font-semibold tracking-wide text-[#fdf8ee]">
        <span>
          {lang === 'en' ? '21:00 · SEASIDE TERMINAL STATION' : '21:00 · STASIUN AKHIR PESISIR'}
        </span>
        <span>{profile.location[lang]}</span>
      </div>

      <h2 className="font-editorial mt-5 text-[54px] leading-[1.04] font-medium text-[#0f1924]">
        {journey.contact.heading[lang]}
      </h2>
      <p className="mt-2.5 max-w-[92%] text-[19px] leading-[1.5] font-medium text-[#223242]">
        {journey.contact.note[lang]}
      </p>

      {/* Email dispatch row */}
      <div className="my-5 flex items-center justify-between gap-4 border-y border-[#0f1924]/22 py-4">
        <a
          href={`mailto:${profile.contact.email}`}
          className="font-editorial text-[29px] font-semibold text-[#0f1924] underline decoration-[#b83c22]/60 underline-offset-4 transition-colors hover:text-[#b83c22]"
        >
          {profile.contact.email}
        </a>

        <button
          type="button"
          onClick={onCopyEmail}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#0f1924]/30 px-5 py-2.5 text-[15px] font-semibold text-[#0f1924] transition-colors hover:border-[#b83c22] hover:text-[#b83c22]"
        >
          <CopyIcon copied={copiedEmail} className="size-4" />
          <span>{copiedEmail ? ui.contact.copied[lang] : ui.contact.copy[lang]}</span>
        </button>
      </div>

      {/* Primary dispatch stamps */}
      <div className="flex flex-wrap items-center gap-3.5">
        <a
          href={profile.contact.cv}
          download="CV_Muhammad_Fatih_Zamzami.pdf"
          className="inline-flex items-center gap-2 rounded-full bg-[#b83c22] px-6 py-3.5 text-[16px] font-semibold text-[#fdf8ee] shadow-[0_3px_10px_rgba(184,60,34,0.28)] transition-colors hover:bg-[#0f1924]"
        >
          <DownloadIcon className="size-4" />
          <span>{ui.contact.cv[lang]}</span>
        </a>

        <a
          href={profile.contact.github}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-full border-2 border-[#0f1924]/30 px-5 py-3 text-[16px] font-semibold text-[#0f1924] transition-colors hover:border-[#b83c22] hover:text-[#b83c22]"
        >
          <span>{ui.contact.github[lang]}</span>
          <ExternalIcon />
        </a>

        <a
          href={profile.contact.linkedin}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-full border-2 border-[#0f1924]/30 px-5 py-3 text-[16px] font-semibold text-[#0f1924] transition-colors hover:border-[#b83c22] hover:text-[#b83c22]"
        >
          <span>{ui.contact.linkedin[lang]}</span>
          <ExternalIcon />
        </a>
      </div>

      <div className="mt-auto pt-4">
        <button
          type="button"
          onClick={() => onJumpStop(0)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#0f1924]/25 px-4 py-2 text-[14px] font-semibold text-[#2a3949] transition-colors hover:border-[#b83c22] hover:text-[#b83c22]"
        >
          <span>{ui.contact.backToTop[lang]} ↑</span>
        </button>
      </div>
    </ArchivalFrameChrome>
  );
}
