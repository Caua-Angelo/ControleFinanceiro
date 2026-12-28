import { describe, expect, it } from "vitest";
import { camposQueFaltam } from "./camposQueFaltam";

describe("camposQueFaltam", () => {
  it.each([
    [[true, false, false], "Falta preencher: descrição."],
    [[true, true, false], "Falta preencher: descrição e valor."],
    [[true, true, true], "Falta preencher: descrição, valor e data."],
  ])("diz só os campos vazios (%j)", ([descricao, valor, data], texto) => {
    expect(camposQueFaltam([["descrição", descricao], ["valor", valor], ["data", data]])).toBe(texto);
  });
});
