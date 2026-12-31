export function ArrowRightIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={`${className} shrink-0 fill-none stroke-current`} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 8h10" />
      <path d="m9 4 4 4-4 4" />
    </svg>
  );
}

export function ArrowLeftIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={`${className} shrink-0 fill-none stroke-current`} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 8H3" />
      <path d="m7 4-4 4 4 4" />
    </svg>
  );
}

export function ArrowUpIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={`${className} shrink-0 fill-none stroke-current`} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 13V3" />
      <path d="m4.5 6.5 3.5-3.5 3.5 3.5" />
    </svg>
  );
}

export function CloseIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={`${className} shrink-0 fill-none stroke-current`} strokeWidth="1.7" strokeLinecap="round">
      <path d="m4 4 8 8M12 4l-8 8" />
    </svg>
  );
}

export function DownloadIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={`${className} shrink-0 fill-none stroke-current`} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 2.5v7.5" />
      <path d="m5 7.5 3 3 3-3" />
      <path d="M3 13h10" />
    </svg>
  );
}

export function CopyIcon({ copied, className = 'size-4' }: { copied: boolean; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={`${className} shrink-0 fill-none stroke-current`} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {copied ? (
        <path d="m3.5 8.5 3 3 6-7" />
      ) : (
        <>
          <rect x="5.5" y="5.5" width="7.5" height="7.5" rx="1.4" />
          <path d="M10.5 5.5V4a1.2 1.2 0 0 0-1.2-1.2H4A1.2 1.2 0 0 0 2.8 4v5.3A1.2 1.2 0 0 0 4 10.5h1.5" />
        </>
      )}
    </svg>
  );
}

export function MailIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={`${className} shrink-0 fill-none stroke-current`} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3.5" width="12" height="9" rx="1.5" />
      <path d="m2.5 4.5 5.5 4.2 5.5-4.2" />
    </svg>
  );
}

export function ExternalIcon({ className = 'size-3.5' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={`${className} shrink-0 fill-none stroke-current`} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6.5 3.5h6v6" />
      <path d="m12.5 3.5-7 7" />
      <path d="M11 10.5v2a1 1 0 0 1-1 1H3.5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h2" />
    </svg>
  );
}

export function MenuIcon({ open, className = 'size-5' }: { open: boolean; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 20 20" className={`${className} shrink-0 fill-none stroke-current`} strokeWidth="1.8" strokeLinecap="round">
      {open ? (
        <path d="m5 5 10 10M15 5 5 15" />
      ) : (
        <>
          <path d="M3.5 5.5h13" />
          <path d="M3.5 10h13" />
          <path d="M3.5 14.5h13" />
        </>
      )}
    </svg>
  );
}

/** Framed shadowbox plate icon for Work chapter in the mobile dock */
export function DockWorkIcon({ className = 'size-[18px]' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 20 20" className={`${className} shrink-0 fill-none stroke-current`} strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2.75" y="3.75" width="14.5" height="12.5" rx="1.2" />
      <path d="M3 13.5 7.4 9.2l3.1 2.9 2.4-2.1 4.1 3.5" />
      <circle cx="13.5" cy="7.2" r="1.15" />
    </svg>
  );
}

/** Layered valley peaks icon for Experience chapter in the mobile dock */
export function DockValleyIcon({ className = 'size-[18px]' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 20 20" className={`${className} shrink-0 fill-none stroke-current`} strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.5 15.2 7.2 7.4l3.5 4.8 2.4-3.1 4.4 6.1" />
      <path d="M2.5 15.2h15" />
      <circle cx="14.8" cy="5.3" r="1.35" />
    </svg>
  );
}

/** Pleated paper lantern icon for Leadership chapter in the mobile dock */
export function DockLanternIcon({ className = 'size-[18px]' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 20 20" className={`${className} shrink-0 fill-none stroke-current`} strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 2.4v2.1" />
      <path d="M7.5 4.5h5" />
      <rect x="5.6" y="4.5" width="8.8" height="9.4" rx="3.4" />
      <path d="M5.8 9.2h8.4" />
      <path d="M7.6 13.9h4.8" />
      <path d="M10 13.9v3.2" />
    </svg>
  );
}

/** Stacked archival paper swatches icon for Skills chapter in the mobile dock */
export function DockSwatchesIcon({ className = 'size-[18px]' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 20 20" className={`${className} shrink-0 fill-none stroke-current`} strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 3.2 17 7l-7 3.8L3 7l7-3.8Z" />
      <path d="M3 10.4 10 14.2l7-3.8" />
      <path d="M3 13.7 10 17.5l7-3.8" />
    </svg>
  );
}

/** Crescent moon & signal icon for Contact chapter in the mobile dock */
export function DockNightIcon({ className = 'size-[18px]' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 20 20" className={`${className} shrink-0 fill-none stroke-current`} strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15.4 12.6A5.9 5.9 0 0 1 7.4 4.6a6.2 6.2 0 1 0 8 8Z" />
      <path d="M14.2 4.3v2.4M13 5.5h2.4" />
    </svg>
  );
}

/** Compact index list icon for Work plate drawer */
export function IndexListIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={`${className} shrink-0 fill-none stroke-current`} strokeWidth="1.7" strokeLinecap="round">
      <path d="M3 4.2h10M3 8h10M3 11.8h6.5" />
    </svg>
  );
}

/** Downward arrow icon for hero primary CTA */
export function ArrowDownIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={`${className} shrink-0 fill-none stroke-current`} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 3v10" />
      <path d="m4.5 9.5 3.5 3.5 3.5-3.5" />
    </svg>
  );
}

