// Nome do número da conta no token: o .NET grava o endereço inteiro, e outras versões, o nome curto.
const CAMPOS_DA_CONTA = ["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier", "nameid"];

function lerConteudo(token: string): Record<string, unknown> | null {
  try {
    const partes = token.split(".");
    if (partes.length !== 3) return null;

    // Converte Base64URL para Base64 antes de decodificar.
    const base64 = partes[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=")));
  } catch {
    return null;
  }
}

export function tokenExpirado(token: string): boolean {
  const validade = lerConteudo(token)?.exp;
  // Margem de 30 segundos para evitar requisições no limite da expiração.
  return typeof validade !== "number" || validade * 1000 <= Date.now() + 30_000;
}

/** Número da conta que está aberta neste navegador, ou nulo sem um login válido. */
export function contaAberta(): string | null {
  const token = localStorage.getItem("token");
  if (!token || tokenExpirado(token)) return null;

  const conteudo = lerConteudo(token);
  const conta = CAMPOS_DA_CONTA.map((campo) => conteudo?.[campo]).find((valor) => typeof valor === "string" && valor !== "");
  return (conta as string | undefined) ?? null;
}
