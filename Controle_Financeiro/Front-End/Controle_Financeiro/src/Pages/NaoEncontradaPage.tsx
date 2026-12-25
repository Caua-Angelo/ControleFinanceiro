import { useTitulo } from "../Utils/useTitulo";
import { Link } from "react-router-dom";
import { Marca } from "../Components/Marca";
import { TelaCentral } from "../Components/TelaCentral";

export function NaoEncontradaPage() {
  useTitulo("Página não encontrada");
  return (
    <TelaCentral>
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-6 text-center">
        <Marca tamanho={56} className="justify-center flex-col mb-4 text-abismo" textoClassName="text-2xl" />
        <h1 className="titulo-degrade mx-auto text-xl font-semibold">Página não encontrada</h1>
        <p className="text-texto-suave text-sm mt-1">Confira o endereço ou volte para o início.</p>
        <Link to="/" className="botao-cheio mt-5 block w-full bg-tinta text-white py-2 rounded-lg font-semibold hover:bg-tinta-escura transition">
          Ir para o início
        </Link>
      </div>
    </TelaCentral>
  );
}
