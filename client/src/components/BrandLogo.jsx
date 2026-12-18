export default function BrandLogo({ size = 'md', tone = 'dark' }) {
  const iconSize = size === 'sm' ? 'w-6 h-6' : 'w-7 h-7'
  const textSize = size === 'sm' ? 'text-lg' : 'text-xl'
  const textClass = tone === 'light' ? 'text-white' : 'text-slate-900'
  const accentClass = tone === 'light' ? 'text-teal-300' : 'text-teal-700'

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className={`${iconSize} shrink-0`}
      >
        <rect width="32" height="32" rx="7" className="fill-slate-900" />
        <path
          d="M10 8V24M10 16.5L19.5 8M14 13L21.5 24"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="22.5" cy="8.5" r="2.5" className="fill-teal-500" />
      </svg>
      <span className={`${textSize} font-bold tracking-tight ${textClass}`}>
        Kary<span className={accentClass}>vo</span>
      </span>
    </span>
  )
}
