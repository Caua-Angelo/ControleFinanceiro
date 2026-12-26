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

  it("escolhe o modo claro ou escuro antes de mostrar a página", () => {
    expect(html).toMatch(/<meta name="theme-color"[\s\S]*<script src="\/tema\.js"><\/script>[\s\S]*<\/head>/);
    expect(existe("public/tema.js")).toBe(true);
    expect(html).toContain("background: var(--color-oceano, #13385e)");
  });

  it("aponta o favicon para um SVG que existe em public/", () => {
    const icone = html.match(/<link rel="icon" type="image\/svg\+xml" href="\/([^"]+)"/)?.[1];
    expect(icone).toBe("favicon.svg");
    expect(existe(`public/${icone}`)).toBe(true);
  });
});
