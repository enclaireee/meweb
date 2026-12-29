export function ArrowRightIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={`${className} shrink-0 fill-none stroke-current`} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 8h10" />
      <path d="m9 4 4 4-4 4" />
    </svg>
  );
}

export function ArrowLeftIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={`${className} shrink-0 fill-none stroke-current`} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 8H3" />
      <path d="m7 4-4 4 4 4" />
    </svg>
  );
}

export function ArrowDownIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={`${className} shrink-0 fill-none stroke-current`} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 3v10" />
      <path d="m4.5 9.5 3.5 3.5 3.5-3.5" />
    </svg>
  );
}

export function CloseIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={`${className} shrink-0 fill-none stroke-current`} strokeWidth="1.6" strokeLinecap="round">
      <path d="m4 4 8 8M12 4l-8 8" />
    </svg>
  );
}

export function DownloadIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={`${className} shrink-0 fill-none stroke-current`} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 2.5v7.5" />
      <path d="m5 7.5 3 3 3-3" />
      <path d="M3 13h10" />
    </svg>
  );
}

export function SoundIcon({ on, className = 'size-4' }: { on: boolean; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={`${className} shrink-0 fill-none stroke-current`} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.5 6.2H5l3.5-2.7v9L5 9.8H2.5Z" />
      {on ? (
        <>
          <path d="M11 5.6a3.4 3.4 0 0 1 0 4.8" />
          <path d="M13.1 3.8a6 6 0 0 1 0 8.4" />
        </>
      ) : (
        <path d="m11 6 3 4m0-4-3 4" />
      )}
    </svg>
  );
}

export function WindowIcon({ inside, className = 'size-4' }: { inside: boolean; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={`${className} shrink-0 fill-none stroke-current`} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3" width="12" height="10" rx="2" />
      {inside ? (
        <>
          <path d="M2 9.5h12" />
          <path d="M6.5 3v6.5" />
        </>
      ) : (
        <>
          <path d="M2 10c2.2-1.2 4.3-1.2 6.5 0s4 .8 5.5-.4" />
          <circle cx="10.8" cy="6.2" r="1.2" />
        </>
      )}
    </svg>
  );
}

export function CopyIcon({ copied, className = 'size-4' }: { copied: boolean; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={`${className} shrink-0 fill-none stroke-current`} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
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

export function ExternalIcon({ className = 'size-3.5' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={`${className} shrink-0 fill-none stroke-current`} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6.5 3.5h6v6" />
      <path d="m12.5 3.5-7 7" />
      <path d="M11 10.5v2a1 1 0 0 1-1 1H3.5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h2" />
    </svg>
  );
}
