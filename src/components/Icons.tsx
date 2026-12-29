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
