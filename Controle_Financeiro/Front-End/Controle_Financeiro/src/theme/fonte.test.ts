import { describe, expect, it } from "vitest";
import { existe, lerArquivo } from "../test/arquivos";

const css = lerArquivo("src/index.css");
const pacote = JSON.parse(lerArquivo("package.json")) as {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
};

describe("fonte da marca", () => {
  it("declara a Sora com um arquivo que existe dentro do projeto", () => {
    const fontFace = css.match(/@font-face\s*{[\s\S]*?}/)?.[0] ?? "";
    expect(fontFace).toContain('font-family: "Sora"');
    expect(fontFace).toContain("font-display: swap");

    const url = fontFace.match(/url\("\.\/(assets\/fonts\/[^"]+)"\)/)?.[1];
    expect(url).toBeDefined();
    expect(existe(`src/${url}`)).toBe(true);
  });

  it("guarda a licença da fonte junto do arquivo", () => {
    expect(existe("src/assets/fonts/OFL.txt")).toBe(true);
  });

  it("não busca fonte em servidor externo", () => {
    expect(css).not.toMatch(/url\(["']?https?:/);
    expect(css).not.toMatch(/fonts\.googleapis|fonts\.gstatic/);
  });

  it("não depende de pacote npm de fonte", () => {
    const dependencias = { ...pacote.dependencies, ...pacote.devDependencies };
    expect(Object.keys(dependencias).filter((d) => d.startsWith("@fontsource"))).toEqual([]);
  });
});
