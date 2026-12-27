export function IconBell() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 9a6 6 0 1 1 12 0c0 4 1.5 5.5 1.5 5.5H4.5S6 13 6 9Z" stroke="#3f6d4a" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M10 18.5a2 2 0 0 0 4 0" stroke="#3f6d4a" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export function IconSearch() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" stroke="#8a8178" strokeWidth="1.8" />
      <path d="M16 16.5 20 20.5" stroke="#8a8178" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export function IconHeart({ filled }: { filled?: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill={filled ? '#e36b6b' : 'none'} aria-hidden="true">
      <path d="M12 20s-7-4.4-7-9.2C5 8 6.8 6.5 9 6.5c1.3 0 2.4.6 3 1.6.6-1 1.7-1.6 3-1.6 2.2 0 4 1.5 4 4.3C19 15.6 12 20 12 20Z" stroke={filled ? '#e36b6b' : '#8a8178'} strokeWidth="1.7" />
    </svg>
  )
}

export function IconClock() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8" stroke="#8a8178" strokeWidth="1.8" />
      <path d="M12 8v4.5l3 1.5" stroke="#8a8178" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export function IconStar() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="#e0a93a" aria-hidden="true">
      <path d="m12 3.5 2.4 5 5.5.8-4 3.9.9 5.5L12 16.8 7.2 18.7l.9-5.5-4-3.9 5.5-.8L12 3.5Z" />
    </svg>
  )
}

export function IconLock() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="6" y="11" width="12" height="9" rx="2" stroke="#8a8178" strokeWidth="1.8" />
      <path d="M8.5 11V8.5a3.5 3.5 0 0 1 7 0V11" stroke="#8a8178" strokeWidth="1.8" />
    </svg>
  )
}

export function IconPencil() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 20h4l10.5-10.5-4-4L4 16v4Z" stroke="#c47a62" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="m13.5 6.5 4 4" stroke="#c47a62" strokeWidth="1.8" />
    </svg>
  )
}

export function IconTrash() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 7h14M9 7V5h6v2M8 7l.8 12h6.4L16 7" stroke="#c4513f" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export function IconClip() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M8 12.5 14.2 6.3a3 3 0 0 1 4.2 4.2l-8 8a4.2 4.2 0 0 1-6-6l8.2-8.2" stroke="#8a8178" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export function IconSend() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 12 20 5l-4.5 14-3.2-5.3L4 12Z" fill="white" />
    </svg>
  )
}

export function IconSparkles() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="#f0c56a" aria-hidden="true">
      <path d="M12 2.5 13.2 8 18.5 9.2 13.2 10.4 12 16 10.8 10.4 5.5 9.2 10.8 8 12 2.5Z" />
      <path d="M18.5 14.5 19.1 17l2.4.6-2.4.6-.6 2.5-.6-2.5-2.4-.6 2.4-.6.6-2.5Z" />
    </svg>
  )
}

export function IconInfo() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" stroke="#2c2a28" strokeWidth="1.7" />
      <path d="M12 11v5" stroke="#2c2a28" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="12" cy="8" r="1" fill="#2c2a28" />
    </svg>
  )
}

export function IconCalendar() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="4" y="6" width="16" height="14" rx="3" stroke="#e08a62" strokeWidth="1.8" />
      <path d="M8 4v4M16 4v4M4 10h16" stroke="#e08a62" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export function IconRepeat() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7 7h9a4 4 0 0 1 0 8H9" stroke="#e08a62" strokeWidth="1.8" strokeLinecap="round" />
      <path d="m9 4-3 3 3 3M15 20l3-3-3-3" stroke="#e08a62" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function IconClipboard() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="6" y="5" width="12" height="15" rx="2" stroke="#e08a62" strokeWidth="1.8" />
      <path d="M9 5.5V4.8A1.8 1.8 0 0 1 10.8 3h2.4A1.8 1.8 0 0 1 15 4.8v.7" stroke="#e08a62" strokeWidth="1.8" />
      <path d="M9 11h6M9 15h4" stroke="#e08a62" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export function IconShare() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 4v10" stroke="#2c2a28" strokeWidth="1.8" strokeLinecap="round" />
      <path d="m8 8 4-4 4 4" stroke="#2c2a28" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 13v5a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-5" stroke="#2c2a28" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}
