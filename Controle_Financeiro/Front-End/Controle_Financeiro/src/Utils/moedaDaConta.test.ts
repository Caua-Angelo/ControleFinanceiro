import { beforeEach, describe, expect, it, vi } from "vitest";

import { getUsuarioLogado, salvarMoeda } from "../Services/UsuarioService";
import { definirMoeda, moedaAtual } from "./moeda";
import { escolherMoeda, sincronizarMoeda } from "./moedaDaConta";

vi.mock("../Services/UsuarioService", () => ({ getUsuarioLogado: vi.fn(), salvarMoeda: vi.fn() }));

const ANA = { id: 1, nome: "Ana", dataNascimento: null, email: "ana@exemplo.test", emailConfirmado: true };

describe("sincronizarMoeda", () => {
  beforeEach(() => vi.clearAllMocks());

  it("aplica a moeda da conta e diz que mudou", async () => {
    vi.mocked(getUsuarioLogado).mockResolvedValue({ ...ANA, moeda: "USD" });

    expect(await sincronizarMoeda()).toBe(true);
    expect(moedaAtual()).toBe("USD");
  });

  it("não muda nada quando a conta já está na moeda da tela", async () => {
    definirMoeda("EUR");
    vi.mocked(getUsuarioLogado).mockResolvedValue({ ...ANA, moeda: "EUR" });

    expect(await sincronizarMoeda()).toBe(false);
    expect(moedaAtual()).toBe("EUR");
  });

  it("conta que nunca escolheu, ou com moeda desconhecida, fica no real", async () => {
    definirMoeda("GBP");
    vi.mocked(getUsuarioLogado).mockResolvedValue({ ...ANA, moeda: null });
    await sincronizarMoeda();
    expect(moedaAtual()).toBe("BRL");

    definirMoeda("GBP");
    vi.mocked(getUsuarioLogado).mockResolvedValue({ ...ANA, moeda: "JPY" });
    await sincronizarMoeda();
    expect(moedaAtual()).toBe("BRL");
  });

  it("com a API antiga ou fora do ar, fica a moeda deste navegador", async () => {
    definirMoeda("USD");
    vi.mocked(getUsuarioLogado).mockResolvedValue(ANA);
    expect(await sincronizarMoeda()).toBe(false);

    vi.mocked(getUsuarioLogado).mockRejectedValue(new Error("fora do ar"));
    expect(await sincronizarMoeda()).toBe(false);

    expect(moedaAtual()).toBe("USD");
  });
});

describe("escolherMoeda", () => {
  beforeEach(() => vi.clearAllMocks());

  it("troca a tela e grava na conta", async () => {
    vi.mocked(salvarMoeda).mockResolvedValue();

    await escolherMoeda("EUR");

    expect(moedaAtual()).toBe("EUR");
    expect(salvarMoeda).toHaveBeenCalledExactlyOnceWith("EUR");
  });

  it("se não gravar, volta para a moeda de antes", async () => {
    definirMoeda("USD");
    vi.mocked(salvarMoeda).mockRejectedValue(new Error("fora do ar"));

    await expect(escolherMoeda("GBP")).rejects.toThrow("fora do ar");

    expect(moedaAtual()).toBe("USD");
  });
});
