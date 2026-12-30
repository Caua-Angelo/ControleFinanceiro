import { describe, expect, it } from "vitest";

import { lerArquivo } from "../test/arquivos";

const css = lerArquivo("src/index.css");
const regra = (nome: string) => css.slice(css.indexOf(`@utility ${nome} {`)).split("\n}")[0];

describe("preenchimento da barra da receita", () => {
  const barra = regra("enche-parte");

  it("usa uma progressão suave e sem ressalto", () => {
    expect(barra).toContain("animation: encher 0.72s cubic-bezier(0.22, 1, 0.36, 1) calc(0.08s + var(--ordem) * 0.3s) backwards;");
    expect(barra).not.toContain("encher-e-quicar");
  });

  it("termina a sequência das três partes em menos de 2 segundos", () => {
    const preenchimento = barra.match(/animation: encher ([\d.]+)s cubic-bezier\([^)]*\) calc\(([\d.]+)s \+ var\(--ordem\) \* ([\d.]+)s\)/);
    expect(preenchimento).not.toBeNull();

    const [, duracao, atrasoInicial, intervalo] = preenchimento!;
    expect(Number(atrasoInicial) + 2 * Number(intervalo) + Number(duracao)).toBeLessThan(2);
  });

  it("só anima quando o aparelho não pede movimento reduzido", () => {
    expect(barra).toMatch(/@media \(prefers-reduced-motion: no-preference\) \{/);
  });

  it("faz os rótulos aparecerem junto das respectivas partes", () => {
    expect(barra).toContain("animation: surgir 0.22s ease-out calc(0.28s + var(--ordem) * 0.3s) backwards;");
  });
});
