'use client';
import { useEffect, useRef, useState } from 'react';
import { enterLane, exitLane, subscribeFrame, useLane } from '@/engine';
import { profile, ui } from '@/content';
import { useLang, useT } from './lang';

/* ---------- Icons ---------- */
function DoorIcon() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className="size-3.5 shrink-0 fill-none stroke-current" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 14V7a4 4 0 0 1 8 0v7" />
      <path d="M2.5 14h11" />
      <circle cx="8" cy="8.5" r="1.1" className="fill-current stroke-none" />
    </svg>
  );
}

function MountainIcon() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className="hidden size-3.5 shrink-0 fill-none stroke-current sm:block" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1.5 13 6.2 4.5 9.2 9.5l1.8-2.8L14.5 13Z" />
    </svg>
  );
}

function SoundIcon({ on }: { on: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className="size-3.5 shrink-0 fill-none stroke-current" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.5 6.2H5l3.5-2.7v9L5 9.8H2.5Z" />
      {on ? (
        <>
          <path d="M11 5.6a3.4 3.4 0 0 1 0 4.8" />
          <path d="M13 3.8a6 6 0 0 1 0 8.4" />
        </>
      ) : (
        <path d="m11 6 3 4m0-4-3 4" />
      )}
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className="size-3.5 shrink-0 fill-none stroke-current transition-transform duration-150 group-hover:translate-y-0.5 motion-reduce:transition-none" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 2.5v8" />
      <path d="m4.75 7.75 3.25 3.25 3.25-3.25" />
      <path d="M3 13.25h10" />
    </svg>
  );
}

// Drawing-sheet chrome (Build decisions e): hairline boxes on a dark scrim, the nav role, the accent only for focus
// and the active state. Every target is at least 44 px tall.
const box =
  'nav-box pointer-events-auto inline-flex min-h-11 items-center gap-2 border border-drafting/35 px-3.5 role-nav text-drafting transition-colors duration-150 hover:border-drafting/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-datum motion-reduce:transition-none';
const tabBtn =
  'pointer-events-auto inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 px-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-datum';

export function Nav() {
  const t = useT();
  const { lang, toggle } = useLang();
  const lane = useLane();
  const [sound, setSound] = useState(false); // off by default; starts only on a click
  const audio = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    if (!sound) return a.pause();
    // Wind outside the mountain (beats 0-1 and the projects lane), cavern hum inside.
    return subscribeFrame((f) => {
      const src = f.lane === 'main' && f.beat >= 2 ? '/audio/inside.mp3' : '/audio/outside.mp3';
      if (a.src.endsWith(src) && !a.paused) return;
      if (!a.src.endsWith(src)) a.src = src;
      a.play().catch(() => {});
    });
  }, [sound]);

  const cv = profile.contact.cv;
  const inMain = lane === 'main';
  return (
    <nav data-chrome aria-label={t(ui.nav.label)} className="world-nav pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-end gap-2 sm:gap-3">
      <a href="#content" className={`${box} sr-only focus:not-sr-only`}>
        {t(ui.nav.skip)}
      </a>

      {cv && (
        <a href={cv} download="CV_Muhammad_Fatih_Zamzami.pdf" className={`${box} group mr-auto`}>
          <DownloadIcon />
          <span>{t(ui.contact.cvShort)}</span>
        </a>
      )}

      <button type="button" className={`${box} cursor-pointer`} onClick={() => (inMain ? enterLane('projects') : exitLane())}>
        {inMain ? (
          <>
            <DoorIcon />
            <span>{t(ui.nav.projects)}</span>
          </>
        ) : (
          <>
            <span aria-hidden>←</span>
            <MountainIcon />
            <span className="hidden sm:inline">{t(ui.nav.exitProjects)}</span>
            <span className="sm:hidden">{t(ui.nav.back)}</span>
          </>
        )}
      </button>

      {/* Language and sound share one box, split by a hairline. */}
      <div role="group" aria-label={t(ui.nav.settings)} className="nav-box pointer-events-auto flex min-h-11 items-center border border-drafting/35 role-nav text-drafting">
        <button type="button" className={tabBtn} onClick={toggle} aria-label={t(ui.nav.language)} title={t(ui.nav.language)}>
          <span aria-hidden className={lang === 'en' ? 'nav-on' : 'text-gr-400'}>EN</span>
          <span aria-hidden className="text-gr-500">/</span>
          <span aria-hidden className={lang === 'id' ? 'nav-on' : 'text-gr-400'}>ID</span>
        </button>
        <span aria-hidden className="h-5 w-px bg-drafting/30" />
        <button
          type="button"
          className={`${tabBtn} ${sound ? 'text-datum' : 'text-gr-300'}`}
          aria-pressed={sound}
          aria-label={t(ui.nav.sound)}
          title={t(sound ? ui.nav.soundOn : ui.nav.soundOff)}
          onClick={() => setSound(!sound)}
        >
          <SoundIcon on={sound} />
        </button>
      </div>

      <audio ref={audio} loop preload="none" />
    </nav>
  );
}
