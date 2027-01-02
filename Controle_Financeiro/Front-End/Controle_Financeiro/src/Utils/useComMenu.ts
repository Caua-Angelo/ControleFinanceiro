import { useEmailPendente } from "./emailPendente";
import { contaAberta } from "./token";

/** Se a página aparece com o menu do site. Com o e-mail por confirmar, a API recusa as consultas dele, então não aparece. */
export function useComMenu(): boolean {
  const emailPendente = useEmailPendente();
  return contaAberta() !== null && !emailPendente;
}
