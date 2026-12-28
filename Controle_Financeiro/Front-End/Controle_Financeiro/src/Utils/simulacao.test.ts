import { expect, it } from "vitest";

import { entrarNaConta } from "../test/sessao";
import { esquecerSimulacao, guardarSimulacao, lerCampo, lerSimulacao, PADRAO } from "./simulacao";


it("lê números com ponto, vírgula e sinal, dentro dos limites do campo", () => {
  expect(lerCampo("aporte", "2.500")).toBe(2500);
  expect(lerCampo("carteira", "16.806,35")).toBe(16806.35);
  expect(lerCampo("variacao", "8,5")).toBe(8.5);
  expect(lerCampo("variacao", "8.5")).toBe(8.5);
  expect(lerCampo("variacao", "-3")).toBe(-3);
  expect(lerCampo("variacao", "−3")).toBe(-3);
  expect(lerCampo("aporte", "0")).toBe(0);
});

it("recusa texto, valor vazio e número fora dos limites", () => {
  for (const texto of ["", "abc", "-", "1,2,3"]) expect(lerCampo("aporte", texto), texto).toBeNull();
  expect(lerCampo("aporte", "-1")).toBeNull();
  for (const texto of ["0", "41", "2,5"]) expect(lerCampo("anos", texto), texto).toBeNull();
  expect(lerCampo("variacao", "-51")).toBeNull();
  expect(lerCampo("taxa", "-1")).toBeNull();
});

it("guarda as escolhas de cada conta em separado", () => {
  entrarNaConta("1");
  guardarSimulacao({ ...PADRAO, anos: 10, taxa: 8.5, reinvestir: false });
  entrarNaConta("2");
  expect(lerSimulacao()).toEqual(PADRAO);
  entrarNaConta("1");
  expect(lerSimulacao()).toEqual({ ...PADRAO, anos: 10, taxa: 8.5, reinvestir: false });

  esquecerSimulacao("1");
  expect(lerSimulacao()).toEqual(PADRAO);
});

it("troca só o que estiver inválido pelo padrão", () => {
  entrarNaConta("1");
  localStorage.setItem("simulacao-dividendos-1", JSON.stringify({ anos: 900, variacao: "12", comparar: 3500, aporte: 100, reinvestir: "sim" }));
  expect(lerSimulacao()).toEqual({ ...PADRAO, aporte: 100 });

  localStorage.setItem("simulacao-dividendos-1", "{quebrado");
  expect(lerSimulacao()).toEqual(PADRAO);
});
