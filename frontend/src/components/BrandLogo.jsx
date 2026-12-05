export default function BrandLogo({ size = 'md', showTagline = false, inverted = false }) {
  const sizes = {
    sm: { box: 'h-8 w-8', text: 'text-base sm:text-xl' },
    md: { box: 'h-9 w-9 sm:h-11 sm:w-11', text: 'text-[15px] sm:text-2xl lg:text-[1.75rem]' },
    lg: { box: 'h-12 w-12', text: 'text-2xl sm:text-4xl' },
  }[size];

  return (
    <div className="inline-flex items-center gap-2 sm:gap-3 select-none min-w-0 max-w-full">
      <div
        className={`${sizes.box} rounded-lg overflow-hidden border border-slate-300 dark:border-slate-700 bg-slate-950 shadow-sm flex-shrink-0`}
      >
        <img
          src="/images/rozana-updates-logo.jpg"
          alt="ROZANA UPDATES Logo"
          className="h-full w-full object-cover"
        />
      </div>
      <div className="leading-none min-w-0">
        <div
          className={`font-serif font-black tracking-tight uppercase truncate ${sizes.text} ${
            inverted ? 'text-white' : 'text-slate-950 dark:text-white'
          }`}
        >
          ROZANA <span className="text-pulse-red">UPDATES</span>
        </div>
        {showTagline && (
          <p
            className={`mt-0.5 text-[9px] sm:text-[11px] font-semibold tracking-wide truncate ${
              inverted ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            Get Update, Before the date!
          </p>
        )}
      </div>
    </div>
  );
}
