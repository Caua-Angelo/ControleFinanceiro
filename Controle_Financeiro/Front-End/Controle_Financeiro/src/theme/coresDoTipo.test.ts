import { describe, expect, it } from "vitest";
import { Finalidade } from "../Types/Finalidade";
import { TipoTransacao } from "../Types/TipoTransacao";
import { classeTextoDoTipo, grupoDoLancamento } from "./coresDoTipo";

describe("cores por tipo de lançamento", () => {
  it("usa verde para receita, vermelho para despesa e azul para investimento", () => {
    expect(classeTextoDoTipo(TipoTransacao.Receita)).toBe("text-receita");
    expect(classeTextoDoTipo(TipoTransacao.Despesa)).toBe("text-despesa");
    expect(classeTextoDoTipo(TipoTransacao.Investimento)).toBe("text-investimento");
  });

  it("trata despesa com categoria de investimento como investimento", () => {
    expect(grupoDoLancamento(TipoTransacao.Despesa, Finalidade.Investimento)).toBe("investimento");
    expect(grupoDoLancamento(TipoTransacao.Despesa, Finalidade.Despesa)).toBe("despesa");
  });
});
