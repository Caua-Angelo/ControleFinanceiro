import { act, render, screen } from "@testing-library/react";
import { AxiosError } from "axios";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { buscarCommitDaApi } from "../Services/VersaoService";
import { BotaoVersao } from "./BotaoVersao";

vi.mock("../Services/VersaoService", () => ({ buscarCommitDaApi: vi.fn() }));

async function mostrar() {
  render(
    <MemoryRouter>
      <BotaoVersao />
    </MemoryRouter>,
  );
  await act(async () => {});
  expect(buscarCommitDaApi).toHaveBeenCalled();
}

beforeEach(() => {
  vi.mocked(buscarCommitDaApi).mockReset();
});

describe("BotaoVersao", () => {
  // Fora do Render a API responde ao dono com o commit nulo.
  it.each(["abc", null])("para o dono, leva à página da versão (commit %s)", async (commit) => {
    vi.mocked(buscarCommitDaApi).mockResolvedValue(commit);
    await mostrar();

    expect(screen.getByRole("link", { name: "Versão" })).toHaveAttribute("href", "/versao");
  });

  it.each([
    ["outra conta", new AxiosError("404")],
    ["API fora do ar", new AxiosError("Network Error")],
  ])("%s: não mostra nada", async (_, erro) => {
    vi.mocked(buscarCommitDaApi).mockRejectedValue(erro);
    await mostrar();

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});
