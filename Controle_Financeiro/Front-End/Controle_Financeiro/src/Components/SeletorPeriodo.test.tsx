import { useState } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";

import { SeletorPeriodo } from "./SeletorPeriodo";

const ATALHOS = [
  { nome: "3m", periodo: { de: "2026-09", ate: "2026-11" } },
  { nome: "Tudo", periodo: { de: "2024-02", ate: "2026-11" } },
];

function Tela() {
  const [periodo, setPeriodo] = useState(ATALHOS[0].periodo);
  return (
    <>
      <SeletorPeriodo
        id="teste"
        rotulo="Período do teste"
        periodo={periodo}
        onPeriodo={setPeriodo}
        atalhos={ATALHOS}
        mesDisponivel={(chave) => chave <= "2026-12"}
        dicaIndisponivel="Este mês ainda não começou"
        permiteAnoSeguinte={(ano) => ano < 2027}
      />
      <p>Fora</p>
    </>
  );
}

const botao = () => screen.getByRole("button", { name: /^Período do teste/ });
const painel = () => screen.queryByRole("dialog", { name: "Período do teste" });
const meses = () => screen.getByRole("dialog", { name: "Escolher mês e ano" });

async function abrir() {
  const user = userEvent.setup();
  render(<Tela />);
  await user.click(botao());
  return user;
}

it("mostra o período no botão e troca pelos atalhos, com o painel aberto", async () => {
  const user = await abrir();
  expect(botao()).toHaveTextContent("set/26 a nov/26");
  expect(screen.getByRole("button", { name: "3m" })).toHaveAttribute("aria-pressed", "true");

  await user.click(screen.getByRole("button", { name: "Tudo" }));
  expect(botao()).toHaveTextContent("fev/24 a nov/26");
  expect(painel()).toBeInTheDocument();
  for (const nome of ["3m", "Tudo"]) expect(screen.getByRole("button", { name: nome })).toHaveClass("alvo-toque");
});

it("aceita qualquer intervalo em De e Até, e nenhum atalho fica marcado", async () => {
  const user = await abrir();
  await user.click(document.getElementById("teste-de")!);
  await user.click(within(meses()).getByRole("button", { name: "Ano anterior" }));
  await user.click(within(meses()).getByRole("button", { name: "janeiro de 2025" }));
  await user.click(document.getElementById("teste-ate")!);
  await user.click(within(meses()).getByRole("button", { name: "maio de 2026" }));

  expect(botao()).toHaveTextContent("jan/25 a mai/26");
  expect(screen.queryByRole("button", { pressed: true })).not.toBeInTheDocument();
});

it("explica por que um mês não pode ser escolhido", async () => {
  const user = await abrir();
  await user.click(document.getElementById("teste-de")!);
  await user.hover(within(meses()).getByRole("button", { name: "dezembro de 2026" }).parentElement!);
  expect(within(meses()).getByRole("tooltip")).toHaveTextContent("Vem depois do mês final");
  await user.keyboard("{Escape}");

  await user.click(document.getElementById("teste-ate")!);
  await user.hover(within(meses()).getByRole("button", { name: "agosto de 2026" }).parentElement!);
  expect(within(meses()).getByRole("tooltip")).toHaveTextContent("Vem antes do mês inicial");
  await user.click(within(meses()).getByRole("button", { name: "Próximo ano" }));
  await user.hover(within(meses()).getByRole("button", { name: "janeiro de 2027" }).parentElement!);
  expect(within(meses()).getByRole("tooltip")).toHaveTextContent("Este mês ainda não começou");
});

it("o Esc fecha primeiro a lista de meses e depois o painel, com o foco de volta no botão", async () => {
  const user = await abrir();
  await user.click(document.getElementById("teste-de")!);
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog", { name: "Escolher mês e ano" })).not.toBeInTheDocument();
  expect(painel()).toBeInTheDocument();

  await user.keyboard("{Escape}");
  expect(painel()).not.toBeInTheDocument();
  expect(botao()).toHaveFocus();
});

it("fecha com clique fora", async () => {
  const user = await abrir();
  await user.click(screen.getByText("Fora"));
  expect(painel()).not.toBeInTheDocument();
  expect(botao()).toHaveAttribute("aria-expanded", "false");
});
