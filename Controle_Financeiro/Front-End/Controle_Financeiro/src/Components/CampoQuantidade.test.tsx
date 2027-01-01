import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { Finalidade } from "../Types/Finalidade";
import type { TransacaoResponse } from "../Types/TransacaoResponse";
import { useErrosDosCampos } from "../Utils/useErrosDosCampos";
import { CampoQuantidade } from "./CampoQuantidade";

const compra: TransacaoResponse = {
  id: 1,
  descricao: "PETR4",
  valor: 200,
  tipo: 3,
  quantidade: 10,
  data: "2026-10-01",
  categoriaId: 1,
  categoriaDescricao: "Ações e fundos",
  finalidadeCategoria: Finalidade.Investimento,
  usuarioId: 1,
  usuarioNome: "Cauã",
};

function Tela({ valorDaVenda, transacoes = [compra], venda = true }: { valorDaVenda: number | null; transacoes?: TransacaoResponse[]; venda?: boolean }) {
  const [quantidade, setQuantidade] = useState("");
  const erros = useErrosDosCampos();
  return (
    <CampoQuantidade
      id="quantidade"
      className=""
      valor={quantidade}
      onMudar={setQuantidade}
      erros={erros}
      venda={venda ? { transacoes, descricao: "PETR4", data: "2026-12-01", valor: valorDaVenda } : null}
    />
  );
}

const campo = () => screen.getByRole("textbox", { name: /Quantidade/ });

describe("CampoQuantidade", () => {
  it("mostra o preço médio e o lucro da venda antes de salvar", async () => {
    render(<Tela valorDaVenda={250} />);
    await userEvent.type(campo(), "10");
    expect(campo()).toHaveAccessibleDescription(/Preço médio de R\$\s20,00, com 10 na carteira\. Lucro de R\$\s50,00\./);
  });

  it("mostra o prejuízo", async () => {
    render(<Tela valorDaVenda={150} />);
    await userEvent.type(campo(), "10");
    expect(campo()).toHaveAccessibleDescription(/Prejuízo de R\$\s50,00\./);
  });

  it("diz que a venda conta inteira quando falta quantidade numa compra", async () => {
    render(<Tela valorDaVenda={250} transacoes={[{ ...compra, quantidade: null }]} />);
    await userEvent.type(campo(), "10");
    expect(campo()).toHaveAccessibleDescription(/Falta a quantidade em 1 lançamento anterior de PETR4\. Por isso, a venda conta inteira como receita\.$/);
  });

  it("diz quantas a pessoa tinha quando vende mais", async () => {
    render(<Tela valorDaVenda={250} />);
    await userEvent.type(campo(), "11");
    expect(campo()).toHaveAccessibleDescription(/Você tinha 10 de PETR4 nesta data, menos do que a venda\. Por isso, a venda conta inteira como receita\.$/);
  });

  it("na compra, explica para que serve a quantidade", () => {
    render(<Tela valorDaVenda={null} venda={false} />);
    expect(campo()).toHaveAccessibleDescription("Com a quantidade das compras, o site calcula o preço médio e o lucro quando você vender.");
  });
});
