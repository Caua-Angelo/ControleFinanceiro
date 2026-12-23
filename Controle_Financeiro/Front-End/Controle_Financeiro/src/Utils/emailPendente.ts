import { useSyncExternalStore } from "react";

// Aviso de que falta confirmar o e-mail da conta, guardado junto com o token.
// Só decide o que a tela mostra: quem bloqueia de verdade é a API.

const CHAVE_EMAIL_PENDENTE = "email-pendente";

const ouvintes = new Set<() => void>();

export function lerEmailPendente(): boolean {
  return localStorage.getItem(CHAVE_EMAIL_PENDENTE) === "1";
}

export function definirEmailPendente(pendente: boolean) {
  if (pendente) localStorage.setItem(CHAVE_EMAIL_PENDENTE, "1");
  else localStorage.removeItem(CHAVE_EMAIL_PENDENTE);
  ouvintes.forEach((ouvinte) => ouvinte());
}

function assinar(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  window.addEventListener("storage", ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
    window.removeEventListener("storage", ouvinte);
  };
}

export function useEmailPendente(): boolean {
  return useSyncExternalStore(assinar, lerEmailPendente, () => false);
}
