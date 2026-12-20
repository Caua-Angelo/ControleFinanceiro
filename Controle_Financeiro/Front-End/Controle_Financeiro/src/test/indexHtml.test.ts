import { describe, expect, it } from "vitest";
import { existe, lerArquivo } from "./arquivos";

const html = lerArquivo("index.html");

describe("index.html", () => {
  it("tem o título Octapod", () => {
    expect(html).toMatch(/<title>Octapod<\/title>/);
  });

  it("declara o idioma pt-BR", () => {
    expect(html).toMatch(/<html lang="pt-BR">/);
  });

  it("aponta o favicon para um SVG que existe em public/", () => {
    const icone = html.match(/<link rel="icon" type="image\/svg\+xml" href="\/([^"]+)"/)?.[1];
    expect(icone).toBe("favicon.svg");
    expect(existe(`public/${icone}`)).toBe(true);
  });
});
