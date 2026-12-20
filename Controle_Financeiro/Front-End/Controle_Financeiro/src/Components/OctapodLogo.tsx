import { cores } from "../theme/cores";
import { NOME_MARCA } from "../theme/marca";

interface OctapodLogoProps {
  tamanho?: number;
  className?: string;
}

// Mesmo desenho de public/favicon.svg (ícone aprovado da marca).
export function OctapodLogo({ tamanho = 40, className = "" }: OctapodLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={tamanho}
      height={tamanho}
      role="img"
      aria-label={NOME_MARCA}
      className={`shrink-0 ${className}`}
    >
      <rect width="64" height="64" rx="14" fill={cores.abismo} />
      <g fill="none" stroke={cores.tinta} strokeWidth="5" strokeLinecap="round">
        <path d="M19 36 C 14 42 10 46 12 52" />
        <path d="M26 38 C 24 45 22 50 25 55" />
        <path d="M38 38 C 40 45 42 50 39 55" />
        <path d="M45 36 C 50 42 54 46 52 52" />
      </g>
      <path d="M32 9 C 45 9 50 19 50 29 C 50 37 43 40 32 40 C 21 40 14 37 14 29 C 14 19 19 9 32 9 Z" fill={cores.tinta} />
      <circle cx="26" cy="26" r="4.2" fill={cores.branco} />
      <circle cx="38" cy="26" r="4.2" fill={cores.branco} />
      <circle cx="27" cy="27" r="2.2" fill={cores.abismo} />
      <circle cx="39" cy="27" r="2.2" fill={cores.abismo} />
      <path d="M29 33 Q 32 35.5 35 33" fill="none" stroke={cores.abismo} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
