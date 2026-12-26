import { useTitulo } from "../Utils/useTitulo";
import { Link } from "react-router-dom";
import { TelaCentral } from "../Components/TelaCentral";

export function NaoEncontradaPage() {
  useTitulo("Página não encontrada");
  return (
    <TelaCentral tentaculos="direita">
      <div className="pb-[22vh] text-center text-white lg:pb-[10vh] lg:text-left">
        <div className="text-8xl font-bold leading-none tracking-tighter lg:text-9xl">404</div>
        <h1 className="titulo-degrade degrade-claro mx-auto mt-3 text-2xl font-bold tracking-tight lg:mx-0 lg:text-3xl">Página não encontrada</h1>
        <p className="mt-2">O endereço pode ter mudado. Seus lançamentos continuam no lugar.</p>
        <Link to="/" className="botao-cheio mt-6 inline-block rounded-lg bg-tinta px-6 py-2.5 font-semibold text-white transition hover:bg-tinta-escura">
          Ir para o início
        </Link>
      </div>
    </TelaCentral>
  );
}
