// Gastos que a pessoa tirou do resumo do imposto de renda, guardados no navegador, separados por conta.

const chaveDaConta = (usuarioId: number) => `imposto-desmarcados-${usuarioId}`;

/** Valor ausente ou inválido conta como nada desmarcado. */
export function lerDesmarcados(usuarioId: number): Set<string> {
  try {
    const guardado: unknown = JSON.parse(localStorage.getItem(chaveDaConta(usuarioId)) ?? "[]");
    return new Set(Array.isArray(guardado) ? guardado.filter((chave) => typeof chave === "string") : []);
  } catch {
    return new Set();
  }
}

export function guardarDesmarcados(usuarioId: number, desmarcados: ReadonlySet<string>) {
  try {
    localStorage.setItem(chaveDaConta(usuarioId), JSON.stringify([...desmarcados]));
  } catch {
    // Sem localStorage, as marcas valem só enquanto a tela está aberta.
  }
}

export function esquecerDesmarcados(usuarioId: number) {
  localStorage.removeItem(chaveDaConta(usuarioId));
}
