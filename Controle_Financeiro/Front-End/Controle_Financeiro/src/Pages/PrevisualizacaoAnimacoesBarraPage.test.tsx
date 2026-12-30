import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { lerArquivo } from "../test/arquivos";
import { PrevisualizacaoAnimacoesBarraPage } from "./PrevisualizacaoAnimacoesBarraPage";

const OPCOES = ["sequencial", "continua", "mascara", "entrada", "rotulos"];

describe("PrevisualizacaoAnimacoesBarraPage", () => {
  it("mostra as cinco alternativas com as mesmas partes e valores", () => {
    render(<PrevisualizacaoAnimacoesBarraPage />);

    expect(screen.getAllByRole("article")).toHaveLength(5);
    expect(screen.getByRole("heading", { name: "Animações da barra do resumo" })).toBeInTheDocument();

    for (const opcao of OPCOES) {
      const barra = within(screen.getByTestId(`barra-${opcao}`));
      expect(barra.getByLabelText("Gasto: 53%, R$ 3.318,00")).toBeInTheDocument();
      expect(barra.getByLabelText("Investido: 11%, R$ 700,00")).toBeInTheDocument();
      expect(barra.getByLabelText("Sobrou: 36%, R$ 2.224,70")).toBeInTheDocument();
    }
  });

  it("reinicia as cinco alternativas ao acionar o botão", async () => {
    const user = userEvent.setup();
    render(<PrevisualizacaoAnimacoesBarraPage />);

    const anteriores = OPCOES.map((opcao) => screen.getByTestId(`barra-${opcao}`));
    await user.click(screen.getByRole("button", { name: "Reproduzir todas" }));

    OPCOES.forEach((opcao, indice) => {
      expect(screen.getByTestId(`barra-${opcao}`)).not.toBe(anteriores[indice]);
    });
  });

  it("só aplica movimento quando o aparelho não pede movimento reduzido", () => {
    const css = lerArquivo("src/index.css");
    const inicio = css.indexOf("/* Variantes temporárias da página local de comparação da barra do Resumo. */");
    const fim = css.indexOf("@keyframes previsualizacao-revelar", inicio);
    const regras = css.slice(inicio, fim);

    expect(regras).toContain("@media (prefers-reduced-motion: no-preference)");
    expect(regras).toContain("animation: previsualizacao-revelar 0.72s cubic-bezier(0.22, 1, 0.36, 1) both;");
    expect(regras).toContain(".previsualizacao-continua .previsualizacao-segmentos");
    expect(regras).toContain(".previsualizacao-mascara");
    expect(regras).toContain(".previsualizacao-entrada .previsualizacao-parte");
    expect(regras).toContain(".previsualizacao-legenda");
  });
});
