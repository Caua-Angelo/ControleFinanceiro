import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { responder } from "./servidor";

let pasta: string;

beforeAll(() => {
  pasta = mkdtempSync(join(tmpdir(), "octapod-"));
  writeFileSync(join(pasta, "index.html"), "<title>Octapod</title>");
  writeFileSync(join(pasta, "robots.txt"), "User-agent: *");
});
afterAll(() => rmSync(pasta, { recursive: true }));

const abrir = (caminho: string, metodo = "GET") => responder(pasta, { "/metas": [{ id: 1 }] }, metodo, caminho);

describe("servidor do Lighthouse", () => {
  it.each(["/", "/login", "/cartao", "/nao-existe.js", "/../../etc/passwd"])("%s abre a página, já com o login fictício", (caminho) => {
    const { tipo, corpo } = abrir(caminho);
    expect(tipo).toContain("text/html");
    expect(corpo).toBe('<title>Octapod</title><script src="/login-ficticio.js"></script>');
  });

  it("entrega os arquivos do build como estão", () => {
    expect(abrir("/robots.txt").corpo.toString()).toBe("User-agent: *");
  });

  it("um arquivo de /assets que não existe responde 404, e não a página", () => {
    expect(abrir("/assets/antigo.js").status).toBe(404);
  });

  it("não entra na conta quando a tela medida é o login ou a página Conheça", () => {
    expect(abrir("/login-ficticio.js").corpo).toContain('if (!["/login","/conheca"].includes(location.pathname))');
  });

  it("responde à API só com os dados fictícios", () => {
    expect(abrir("/api/metas")).toMatchObject({ status: 200, corpo: '[{"id":1}]' });
    expect(abrir("/api/outra").status).toBe(404);
    expect(abrir("/api/metas", "DELETE").status).toBe(404);
  });
});
