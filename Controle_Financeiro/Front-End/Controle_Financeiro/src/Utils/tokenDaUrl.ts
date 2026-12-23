/** Token dos links enviados por e-mail. Vem no fragmento da URL, que não chega ao servidor nem aos logs. */
export function lerTokenDaUrl(): string {
  return new URLSearchParams(window.location.hash.replace(/^#/, "")).get("token") ?? "";
}

/** O token não fica na barra de endereço nem no histórico depois de lido. */
export function limparTokenDaUrl(): void {
  if (window.location.hash) {
    window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
  }
}
