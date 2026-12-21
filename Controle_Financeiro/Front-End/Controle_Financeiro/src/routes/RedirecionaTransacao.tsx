import { Navigate, useSearchParams } from "react-router-dom";

/** O endereço antigo /transacao abre a aba Transações do Resumo, mantendo ?lista= (ex.: parceladas). */
export function RedirecionaTransacao() {
  const [parametros] = useSearchParams();
  const destino = new URLSearchParams({ aba: "transacoes" });
  const lista = parametros.get("lista");
  if (lista) destino.set("lista", lista);
  return <Navigate to={`/?${destino.toString()}`} replace />;
}
