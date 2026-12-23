import { Link } from "react-router-dom";
import { Marca } from "../Components/Marca";

export function NaoEncontradaPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-oceano px-4 py-8">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-6 text-center">
        <Marca tamanho={56} className="justify-center flex-col mb-4 text-abismo" textoClassName="text-2xl" />
        <h1 className="text-xl font-semibold text-abismo">Página não encontrada</h1>
        <p className="text-texto-suave text-sm mt-1">Confira o endereço ou volte para o início.</p>
        <Link to="/" className="mt-5 block w-full bg-tinta text-white py-2 rounded-lg font-semibold hover:bg-tinta-escura transition">
          Ir para o início
        </Link>
      </div>
    </div>
  );
}
