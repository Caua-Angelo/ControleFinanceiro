import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { buscarCommitDaApi } from "../Services/VersaoService";

/** Atalho para /versao. Só a conta do dono recebe a versão da API; para as outras ela responde 404. */
export function BotaoVersao() {
  const [ehDono, setEhDono] = useState(false);

  useEffect(() => {
    let ativo = true;
    buscarCommitDaApi().then(
      () => ativo && setEhDono(true),
      () => {}, // Sem resposta, o botão só não aparece.
    );
    return () => {
      ativo = false;
    };
  }, []);

  if (!ehDono) return null;

  return (
    <Link
      to="/versao"
      className="rounded-lg border border-borda px-3 py-2 text-sm font-bold text-abismo transition hover:bg-espuma focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta/20"
    >
      Versão
    </Link>
  );
}
