import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";

import { SecoesEmAbas, type Secao } from "./SecoesEmAbas";

const secao = (id: string, titulo: string): Secao => ({ id, titulo, curto: titulo, resumo: `Sobre ${titulo}`, icone: null, conteudo: <p>Conteúdo de {titulo}</p> });
const SECOES = [secao("um", "Um"), secao("dois", "Dois"), secao("tres", "Três")];

function Tela() {
  const [ativa, setAtiva] = useState("um");
  return <SecoesEmAbas rotulo="Seções" secoes={SECOES} ativa={ativa} onTrocar={setAtiva} topo={<p>Topo</p>} />;
}

describe("SecoesEmAbas", () => {
  it("mostra só o conteúdo da seção escolhida, ligado ao card dela", async () => {
    render(<Tela />);
    expect(screen.getByText("Topo")).toBeInTheDocument();
    expect(screen.getByRole("tablist", { name: "Seções" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("tab", { name: "Dois" }));

    expect(screen.getByRole("tab", { selected: true })).toHaveAccessibleName("Dois");
    expect(screen.getByRole("tabpanel")).toHaveAccessibleName("Dois");
    expect(screen.getByText("Conteúdo de Dois")).toBeVisible();
    expect(screen.getByText("Conteúdo de Um")).not.toBeVisible();
  });

  it.each([
    ["{ArrowDown}", "Dois"],
    ["{ArrowRight}", "Dois"],
    ["{ArrowUp}", "Três"],
    ["{ArrowLeft}", "Três"],
    ["{End}", "Três"],
    ["{End}{ArrowDown}", "Um"],
    ["{End}{Home}", "Um"],
  ])("a tecla %s leva o foco e a seção para %s", async (teclas, titulo) => {
    render(<Tela />);
    await userEvent.tab();
    await userEvent.keyboard(teclas);

    expect(screen.getByRole("tab", { name: titulo })).toHaveFocus();
    expect(screen.getByRole("tabpanel")).toHaveAccessibleName(titulo);
  });
});
