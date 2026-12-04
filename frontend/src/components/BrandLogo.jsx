export default function BrandLogo({ size = 'md', showTagline = false, inverted = false }) {
  const sizes = {
    sm: { box: 'h-7 w-7', text: 'text-lg sm:text-xl' },
    md: { box: 'h-8 w-8 sm:h-9 sm:w-9', text: 'text-xl sm:text-3xl' },
    lg: { box: 'h-11 w-11', text: 'text-3xl sm:text-4xl' },
  }[size];

  return (
    <div className="inline-flex items-center gap-2 sm:gap-2.5 select-none">
      <div
        className={`${sizes.box} rounded-md bg-pulse-red flex items-center justify-center shadow-sm flex-shrink-0`}
      >
        <svg viewBox="0 0 64 64" className="h-5/6 w-5/6" fill="none" aria-hidden="true">
          <path
            d="M11 49V15h13c7.5 0 12 4 12 10.3 0 4.6-2.4 8-6.7 9.4L37 49h-8l-6.4-11H18.5v11H11zm7.5-17.2h4.7c3.4 0 5.3-1.7 5.3-4.6 0-2.9-1.9-4.5-5.3-4.5h-4.7v9.1z"
            fill="#FFFFFF"
          />
          <circle cx="50" cy="43" r="5" fill="#FFFFFF" />
          <path
            d="M44 26h4l3-7 3 13 2.5-6H60"
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div className="leading-none">
        <div
          className={`font-serif font-black tracking-tight ${sizes.text} ${
            inverted ? 'text-white' : 'text-slate-950 dark:text-white'
          }`}
        >
          Rozana <span className="text-pulse-red">Update</span>
        </div>
        {showTagline && (
          <p
            className={`mt-0.5 text-[10px] sm:text-[11px] font-medium tracking-wide uppercase ${
              inverted ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            Har Din Ki Khabar, Sabse Pehle.
          </p>
        )}
      </div>
    </div>
  );
}
