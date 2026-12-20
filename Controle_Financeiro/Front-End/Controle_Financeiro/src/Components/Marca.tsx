import { NOME_MARCA } from "../theme/marca";
import { OctapodLogo } from "./OctapodLogo";

interface MarcaProps {
  tamanho?: number;
  className?: string;
  textoClassName?: string;
}

export function Marca({ tamanho = 40, className = "", textoClassName = "text-xl" }: MarcaProps) {
  return (
    <span className={`flex items-center gap-2 ${className}`}>
      <OctapodLogo tamanho={tamanho} />
      <span className={`font-bold tracking-tight ${textoClassName}`} aria-hidden="true">
        {NOME_MARCA}
      </span>
    </span>
  );
}
