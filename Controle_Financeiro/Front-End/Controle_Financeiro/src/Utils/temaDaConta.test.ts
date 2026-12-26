import { beforeEach, describe, expect, it, vi } from "vitest";

import { getUsuarioLogado, salvarTema, type UsuarioLogadoResponse } from "../Services/UsuarioService";
import { definirTema, lerEscolha, type Tema } from "./tema";
import { enviarTema, sincronizarTema } from "./temaDaConta";

vi.mock("../Services/UsuarioService", () => ({ getUsuarioLogado: vi.fn(), salvarTema: vi.fn() }));

const conta = (tema?: Tema | null): UsuarioLogadoResponse => ({
  id: 1,
  nome: "Ana",
  dataNascimento: "1996-01-01",
  email: "ana@teste.com",
  emailConfirmado: true,
  tema,
});

function clicar(tema: Tema) {
  definirTema(tema);
  return enviarTema();
}

beforeEach(() => {
  vi.mocked(getUsuarioLogado).mockReset().mockResolvedValue(conta(null));
  vi.mocked(salvarTema).mockReset().mockResolvedValue();
});

describe("tema da conta", () => {
  it.each([null, "claro"] as const)("com %s no navegador, abre no tema da conta", async (local) => {
    if (local) definirTema(local);
    vi.mocked(getUsuarioLogado).mockResolvedValue(conta("escuro"));

    await sincronizarTema();

    expect(document.documentElement.dataset.tema).toBe("escuro");
    expect(lerEscolha()).toBe("escuro");
    expect(salvarTema).not.toHaveBeenCalled();
  });

  it("conta sem tema recebe o que foi escolhido no navegador", async () => {
    definirTema("escuro");

    await sincronizarTema();

    expect(salvarTema).toHaveBeenCalledExactlyOnceWith("escuro");
  });

  it("sem escolha na conta nem no navegador, nada é gravado", async () => {
    await sincronizarTema();

    expect(salvarTema).not.toHaveBeenCalled();
    expect(lerEscolha()).toBeNull();
  });

  it("com a API antiga ou fora do ar, fica o tema do navegador", async () => {
    definirTema("escuro");

    vi.mocked(getUsuarioLogado).mockResolvedValueOnce(conta(undefined));
    await sincronizarTema();
    vi.mocked(getUsuarioLogado).mockRejectedValueOnce(new Error("fora do ar"));
    await sincronizarTema();

    expect(lerEscolha()).toBe("escuro");
    expect(salvarTema).not.toHaveBeenCalled();
  });

  it("escolha que falhou ao gravar vai na próxima abertura, sem voltar ao tema antigo da conta", async () => {
    vi.mocked(getUsuarioLogado).mockResolvedValue(conta("claro"));
    vi.mocked(salvarTema).mockRejectedValueOnce(new Error("fora do ar"));
    await clicar("escuro");

    await sincronizarTema();
    expect(salvarTema).toHaveBeenCalledTimes(2);
    expect(salvarTema).toHaveBeenLastCalledWith("escuro");
    expect(lerEscolha()).toBe("escuro");

    // Já gravou: a abertura seguinte volta a ler a conta.
    await sincronizarTema();
    expect(salvarTema).toHaveBeenCalledTimes(2);
    expect(lerEscolha()).toBe("claro");
  });

  it("clique antes de a resposta chegar vale mais que a conta", async () => {
    let responder!: (usuario: UsuarioLogadoResponse) => void;
    vi.mocked(getUsuarioLogado).mockReturnValue(new Promise((resolve) => (responder = resolve)));
    const abertura = sincronizarTema();

    await clicar("escuro");
    responder(conta("claro"));
    await abertura;

    expect(lerEscolha()).toBe("escuro");
  });

  it("cliques seguidos vão um por vez, e o último é o que fica", async () => {
    let concluir!: () => void;
    vi.mocked(salvarTema).mockReturnValueOnce(new Promise((resolve) => (concluir = resolve)));

    const primeiro = clicar("escuro");
    const segundo = clicar("claro");
    expect(salvarTema).toHaveBeenCalledTimes(1);

    concluir();
    await Promise.all([primeiro, segundo]);
    expect(vi.mocked(salvarTema).mock.calls).toEqual([["escuro"], ["claro"]]);
  });
});
