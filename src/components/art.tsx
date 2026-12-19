/** Drawn artwork from the design: no image files needed for these. */

const SHIELD = "M50 6c12 9 25 13 38 14v28c0 24-15 40-38 50C27 88 12 72 12 48V20c13-1 26-5 38-14Z";

export function ShieldBadge({ className = "" }: { className?: string }) {
  return (
    <span className={`grid place-items-center rounded-full bg-linear-to-b from-[#e9fbff] to-[#b4ecf8] ${className}`} aria-hidden>
      <svg viewBox="0 0 100 106" className="w-[52%]">
        <defs>
          <linearGradient id="sh-a" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#5f95ff" /><stop offset="1" stopColor="#1c3fae" /></linearGradient>
          <linearGradient id="sh-b" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#2b59d9" /><stop offset="1" stopColor="#5d9bff" /></linearGradient>
        </defs>
        <path d={SHIELD} fill="#16307f" transform="translate(3 4)" />
        <path d={SHIELD} fill="url(#sh-a)" />
        <path d={SHIELD} fill="url(#sh-b)" transform="translate(10 10) scale(.8)" />
        <path d="m32 51 13 13 24-26" fill="none" stroke="#e3f4ff" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

export function KeyShield({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-grid place-items-center rounded-full bg-linear-to-br from-[#c4f5fd] to-[#6fdcf3] ${className}`} aria-hidden>
      <svg viewBox="0 0 100 106" className="w-[58%]">
        <path d={SHIELD} fill="#fff" />
        <circle cx="50" cy="38" r="10" fill="none" stroke="#17224d" strokeWidth="7" />
        <path d="M50 48v26m0-12h9" fill="none" stroke="#17224d" strokeWidth="7" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export function Bolt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 88" className={className} aria-hidden>
      <path d="M42 4 6 48h20L14 84l40-48H34Z" fill="#ffd84a" stroke="#f0a41c" strokeWidth="4" strokeLinejoin="round" />
      <path d="M36 16 17 42h18l-7 22" fill="none" stroke="#fff4bd" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function FirstAidKit({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 280 310" className={className} aria-hidden>
      <defs>
        <linearGradient id="k-lid" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#8da9ff" /><stop offset=".25" stopColor="#6f90f6" /><stop offset="1" stopColor="#5577e4" /></linearGradient>
        <linearGradient id="k-body" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff" /><stop offset=".6" stopColor="#f0f1f5" /><stop offset="1" stopColor="#cfd4e2" /></linearGradient>
        <linearGradient id="k-red" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ff9a8d" /><stop offset="1" stopColor="#e2604f" /></linearGradient>
        <clipPath id="k-clip"><rect x="10" y="48" width="260" height="252" rx="44" /></clipPath>
        <filter id="k-sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="4" dy="7" stdDeviation="5" floodColor="#1a2b5c" floodOpacity=".28" /></filter>
      </defs>
      <path d="M100 52V30q0-18 18-18h44q18 0 18 18v22" fill="none" stroke="#7e9bf7" strokeWidth="16" />
      <path d="M97 50V29q0-19 19-19h45" fill="none" stroke="#a2b9ff" strokeWidth="5" strokeLinecap="round" />
      <g clipPath="url(#k-clip)">
        <rect x="10" y="48" width="260" height="252" fill="url(#k-body)" />
        <rect x="10" y="48" width="260" height="88" fill="url(#k-lid)" />
        <rect x="10" y="134" width="260" height="3" fill="#3854b4" opacity=".55" />
        <rect x="34" y="58" width="150" height="7" rx="3.5" fill="#fff" opacity=".35" />
      </g>
      <g filter="url(#k-sh)">
        <rect x="58" y="122" width="32" height="30" rx="6" fill="#1a2654" /><rect x="190" y="122" width="32" height="30" rx="6" fill="#1a2654" />
        <path d="M127 172q0-8 8-8h12q8 0 8 8v20h20q8 0 8 8v12q0 8-8 8h-20v20q0 8-8 8h-12q-8 0-8-8v-20h-20q-8 0-8-8v-12q0-8 8-8h20Z" fill="url(#k-red)" />
      </g>
    </svg>
  );
}
