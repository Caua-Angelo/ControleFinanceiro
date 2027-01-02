import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Link, MemoryRouter, useNavigate } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { AbrirNoTopo } from "./AbrirNoTopo";

const rolar = vi.fn();
beforeEach(() => vi.stubGlobal("scrollTo", rolar));
afterEach(() => {
  vi.unstubAllGlobals();
  rolar.mockClear();
});

function Voltar() {
  const navigate = useNavigate();
  return <button onClick={() => navigate(-1)}>Voltar</button>;
}

it("trocar de aba ou de tela vai para o topo; trocar o mês, a lista ou voltar, não", async () => {
  render(
    <MemoryRouter initialEntries={["/?aba=transacoes"]}>
      <AbrirNoTopo />
      <Link to="/?aba=transacoes&mes=2026-11&lista=parceladas">Novembro</Link>
      <Link to="/?aba=analise">Análise</Link>
      <Link to="/perfil">Perfil</Link>
      <Link to="/perfil?secao=senha">Senha</Link>
      <Voltar />
    </MemoryRouter>,
  );
  expect(rolar).not.toHaveBeenCalled();

  await userEvent.click(screen.getByText("Novembro"));
  expect(rolar).not.toHaveBeenCalled();

  await userEvent.click(screen.getByText("Análise"));
  expect(rolar).toHaveBeenCalledExactlyOnceWith(0, 0);

  await userEvent.click(screen.getByText("Perfil"));
  expect(rolar).toHaveBeenCalledTimes(2);

  await userEvent.click(screen.getByText("Senha"));
  await userEvent.click(screen.getByText("Voltar"));
  await userEvent.click(screen.getByText("Voltar"));
  expect(rolar).toHaveBeenCalledTimes(2);
});
