import Link from 'next/link';

interface BrandLogoProps {
  href?: string;
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
}

export function BrandLogo({
  href = '/',
  size = 'md',
  showTagline = false,
}: BrandLogoProps) {
  const iconSizes = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10 sm:h-11 sm:w-11',
    lg: 'h-12 w-12',
  }[size];

  const textSizes = {
    sm: 'text-base',
    md: 'text-lg sm:text-[21px]',
    lg: 'text-2xl',
  }[size];

  return (
    <Link
      href={href}
      className="group inline-flex shrink-0 items-center gap-3 focus:outline-none"
    >
      <img
        src="/images/logo-vetcare.png"
        alt="VetCare Pro"
        className={`${iconSizes} shrink-0 rounded-xl object-contain transition-transform duration-200 group-hover:scale-[1.03]`}
      />
      <span className="flex flex-col leading-none">
        <span className={`${textSizes} tracking-[-0.025em] text-slate-950`}>
          <span className="font-bold">VetCare</span>{' '}
          <span className="bg-gradient-to-r from-sky-600 to-cyan-500 bg-clip-text font-extrabold text-transparent">
            Pro
          </span>
        </span>
        {showTagline && (
          <span className="mt-1 hidden text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400 sm:block">
            Clinic OS
          </span>
        )}
      </span>
    </Link>
  );
}
