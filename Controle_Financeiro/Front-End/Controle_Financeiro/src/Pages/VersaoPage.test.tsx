import { act, render, screen, within } from "@testing-library/react";
import { AxiosError } from "axios";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as versao from "../Services/VersaoService";
import { VersaoPage } from "./VersaoPage";

vi.mock("../Services/VersaoService", async (original) => ({
  ...(await original<typeof versao>()),
  buscarCommitDaApi: vi.fn(),
  buscarCommitDoSite: vi.fn(),
  buscarMudanca: vi.fn(),
  temMudancaPendente: vi.fn(),
}));

const nova = { commit: "novo", titulo: "Limita tentativas de login", pr: 75, data: "2026-12-23T08:32:55Z" };
const antiga = { commit: "velho", titulo: "Testa o isolamento", pr: 74, data: "2026-12-23T00:01:26Z" };

function erroDaApi(status: number) {
  return new AxiosError(String(status), "ERR_BAD_REQUEST", undefined, null, {
    data: {},
    status,
    statusText: "",
    headers: {},
    config: {} as never,
  });
}

async function abrir() {
  render(
    <MemoryRouter initialEntries={["/versao"]}>
      <Routes>
        <Route path="/versao" element={<VersaoPage />} />
        <Route path="/" element={<p>Visão geral aberta</p>} />
      </Routes>
    </MemoryRouter>,
  );
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0);
  });
}

beforeEach(() => {
  vi.useFakeTimers({ now: new Date("2026-12-23T08:35:00Z") });
  vi.mocked(versao.buscarCommitDaApi).mockReset().mockResolvedValue("novo");
  vi.mocked(versao.buscarCommitDoSite).mockReset().mockResolvedValue("novo");
  vi.mocked(versao.buscarMudanca)
    .mockReset()
    .mockImplementation(async (referencia) => (referencia === "velho" ? antiga : nova));
  vi.mocked(versao.temMudancaPendente)
    .mockReset()
    .mockImplementation(async (publicado, main) => publicado !== main);
});

afterEach(() => {
  vi.useRealTimers();
});

describe("VersaoPage", () => {
  it("mostra que tudo está em produção", async () => {
    await abrir();

    expect(screen.getByRole("status")).toHaveTextContent("Tudo em produção");
    expect(within(screen.getByRole("listitem", { name: "API" })).getByText("Atualizado")).toBeInTheDocument();
    expect(within(screen.getByRole("listitem", { name: "Site" })).getByText(/^PR 75, /)).toBeInTheDocument();
  });

  it("o ícone do Octapod volta para a Visão geral", async () => {
    await abrir();

    const link = screen.getByRole("link", { name: "Voltar para a Visão geral" });
    expect(within(link).getByRole("img", { name: "Octapod" })).toBeInTheDocument();
    await act(async () => link.click());

    expect(screen.getByText("Visão geral aberta")).toBeInTheDocument();
  });

  it("com a API atrasada, avisa e atualiza sozinha quando o Render termina", async () => {
    vi.mocked(versao.buscarCommitDaApi).mockResolvedValueOnce("velho");
    await abrir();

    expect(screen.getByRole("status")).toHaveTextContent("A API ainda não atualizou");
    const api = within(screen.getByRole("listitem", { name: "API" }));
    expect(api.getByText("Atualizando")).toBeInTheDocument();
    expect(api.getByText("Testa o isolamento")).toBeInTheDocument();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(15_000);
    });

    expect(screen.getByRole("status")).toHaveTextContent("Tudo em produção");
  });

  it("depois de 15 minutos sem atualizar, avisa que a publicação pode ter falhado", async () => {
    vi.setSystemTime(new Date("2026-12-23T08:50:00Z"));
    vi.mocked(versao.buscarCommitDaApi).mockResolvedValue("velho");
    await abrir();

    expect(screen.getByRole("status")).toHaveTextContent("A API está desatualizada");
    expect(screen.getByRole("status")).toHaveTextContent("Veja os deploys no painel: Render.");
    expect(within(screen.getByRole("listitem", { name: "API" })).getByText("Desatualizado")).toBeInTheDocument();
  });

  it("enquanto espera, não repete as consultas ao GitHub", async () => {
    vi.mocked(versao.buscarCommitDaApi).mockResolvedValue("velho");
    await abrir();
    const consultas = vi.mocked(versao.buscarMudanca).mock.calls.length;

    for (let i = 0; i < 4; i++) {
      await act(async () => {
        await vi.advanceTimersByTimeAsync(15_000);
      });
    }

    expect(vi.mocked(versao.buscarCommitDaApi).mock.calls.length).toBe(5);
    expect(versao.buscarMudanca).toHaveBeenCalledTimes(consultas);
  });

  it("para outro usuário, mostra página não encontrada e não consulta mais nada", async () => {
    vi.mocked(versao.buscarCommitDaApi).mockRejectedValue(erroDaApi(404));
    await abrir();

    expect(screen.getByRole("heading", { name: "Página não encontrada" })).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/vers[aã]o|produção/i);
    expect(versao.buscarMudanca).not.toHaveBeenCalled();
    expect(versao.buscarCommitDoSite).not.toHaveBeenCalled();
  });

  it("se a API não responde, oferece tentar de novo", async () => {
    vi.mocked(versao.buscarCommitDaApi).mockRejectedValueOnce(new AxiosError("Network Error"));
    await abrir();
    expect(screen.getByRole("alert")).toHaveTextContent("Não foi possível carregar a página");

    await act(async () => {
      screen.getByRole("button", { name: "Tentar de novo" }).click();
      await vi.advanceTimersByTimeAsync(0);
    });

    expect(screen.getByRole("status")).toHaveTextContent("Tudo em produção");
  });

  it("se o GitHub não responde, não diz que está tudo atualizado", async () => {
    vi.mocked(versao.buscarMudanca).mockRejectedValue(new Error("403"));
    await abrir();

    expect(screen.getByRole("status")).toHaveTextContent("Não deu para conferir tudo");
    expect(screen.getAllByText("Não conferido")).toHaveLength(2);
  });
});
