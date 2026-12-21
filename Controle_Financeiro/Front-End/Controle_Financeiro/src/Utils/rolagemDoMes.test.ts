import { describe, expect, it } from "vitest";
import { rolagemDoMes } from "./rolagemDoMes";

describe("rolagemDoMes", () => {
  // 10 meses de 46px (460px) numa área visível de 230px.
  it("centraliza o mês escolhido", () => {
    expect(rolagemDoMes(5, 10, 460, 230)).toBe(46 * 5 + 23 - 115);
  });

  it("não passa do começo nem do fim", () => {
    expect(rolagemDoMes(0, 10, 460, 230)).toBe(0);
    expect(rolagemDoMes(9, 10, 460, 230)).toBe(230);
  });

  it("vai para o fim quando nenhum mês do gráfico está escolhido", () => {
    expect(rolagemDoMes(-1, 10, 460, 230)).toBe(230);
  });

  it("fica no começo quando tudo cabe", () => {
    expect(rolagemDoMes(3, 4, 200, 300)).toBe(0);
  });
});
