import { lazy, type ComponentType } from "react";

/**
 * Componente que fica fora do código da abertura. `baixar()` adianta o download.
 * O `lazy` do React mostra "Carregando..." por um instante mesmo com o código já baixado; aqui ele abre direto.
 */
export function baixarDepois<P>(importar: () => Promise<ComponentType<P>>) {
  let pronto: { default: ComponentType<P> } | undefined;
  const baixar = async () => (pronto ??= { default: await importar() });
  // Um "then" que responde na hora faz o React desenhar sem passar pela espera.
  const naHora = (parte: { default: ComponentType<P> }) => ({ then: (usar: (parte: { default: ComponentType<P> }) => void) => usar(parte) }) as ReturnType<typeof baixar>;
  return Object.assign(lazy(() => (pronto ? naHora(pronto) : baixar())), { baixar });
}
