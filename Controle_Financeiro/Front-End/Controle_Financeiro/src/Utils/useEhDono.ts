import { useEffect, useState } from "react";
import { buscarCommitDaApi } from "../Services/VersaoService";

/** Diz se a conta logada é a do dono. Só ela recebe a versão da API; para as outras a resposta é 404. */
export function useEhDono(): boolean {
  const [ehDono, setEhDono] = useState(false);

  useEffect(() => {
    let ativo = true;
    buscarCommitDaApi().then(
      () => ativo && setEhDono(true),
      () => {}, // Sem resposta, o atalho da versão só não aparece.
    );
    return () => {
      ativo = false;
    };
  }, []);

  return ehDono;
}
