import { useTitulo } from "../Utils/useTitulo";
import { Link } from "react-router-dom";
import { TelaCentral } from "../Components/TelaCentral";
import { BOTAO_PRINCIPAL } from "../Components/pecas";

export function NaoEncontradaPage() {
  useTitulo("Página não encontrada");
  return (
    <TelaCentral tentaculos="direita">
      <div className="pb-[22vh] text-center text-white lg:pb-[10vh] lg:text-left">
        <div className="text-8xl font-bold leading-none tracking-tighter lg:text-9xl">404</div>
        <h1 className="text-white mx-auto mt-3 text-2xl font-bold tracking-tight lg:mx-0 lg:text-3xl">Página não encontrada</h1>
        <p className="mt-2">O endereço pode ter mudado. Suas transações continuam no lugar.</p>
        <Link to="/" className={`${BOTAO_PRINCIPAL} mt-6`}>
          Ir para o início
        </Link>
      </div>
    </TelaCentral>
  );
}
