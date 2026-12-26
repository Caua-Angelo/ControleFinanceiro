import { describe, expect, it } from "vitest";
import { existe, lerArquivo, listarArquivos } from "./arquivos";

const ehTeste = (caminho: string) => /\.test\.tsx?$/.test(caminho) || caminho.startsWith("src/test/");
const codigo = listarArquivos("src", (c) => /\.tsx?$/.test(c) && !ehTeste(c));

describe("identidade visual Octapod", () => {
  it("encontra os arquivos de código do front", () => {
    expect(codigo).toContain("src/Components/layout.tsx");
  });

  // Os componentes copiados do React Bits têm cores próprias; quem usa passa as da paleta.
  it("não tem cor em hex fora de src/theme/cores.ts", () => {
    const comHex = codigo
      .filter((c) => c !== "src/theme/cores.ts" && !c.startsWith("src/Components/reactBits/"))
      .flatMap((c) =>
        lerArquivo(c)
          .split("\n")
          .map((linha, i) => ({ c, i: i + 1, linha }))
          .filter(({ linha }) => /#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![0-9a-fA-F])/.test(linha) && !/^\s*\/\//.test(linha)),
      )
      .map(({ c, i, linha }) => `${c}:${i}: ${linha.trim()}`);

    expect(comHex).toEqual([]);
  });

  // Estas cores não mudam no modo escuro: card branco e letra azul-marinho ficariam errados nele.
  it("usa as cores que acompanham o modo claro e escuro", () => {
    const fixas = /(?<!after:)\bbg-white(?!\/1)|\btext-abismo\b|\bto-white\b|\bborder-(?:t-)?white\b(?!\/[12]0\b)|\b(?:bg|text)-(?:amber|gray|slate|red|green|blue)-(?!500\b)\d+/;
    const comCorFixa = codigo
      .filter((c) => !c.startsWith("src/Components/reactBits/"))
      .flatMap((c) => lerArquivo(c).split("\n").filter((linha) => fixas.test(linha)).map((linha) => `${c}: ${linha.trim()}`));

    expect(comCorFixa).toEqual([]);
  });

  // `cores` é sempre a paleta clara. Só o logo e os arquivos exportados são iguais nos dois modos.
  it("as telas pegam as cores com useCores", () => {
    const comPaletaClara = codigo.filter((c) => /import \{[^}]*\bcores\b[^}]*\} from "[./]*theme\/cores"/.test(lerArquivo(c)));

    expect(comPaletaClara).toEqual(["src/Components/OctapodLogo.tsx", "src/Utils/exportarExcel.ts", "src/Utils/exportarPdf.ts", "src/Utils/tema.ts"]);
  });

  it("tem descrição, título e imagem para o link compartilhado", () => {
    const pagina = new DOMParser().parseFromString(lerArquivo("index.html"), "text/html");
    const conteudo = (seletor: string) => pagina.querySelector(seletor)?.getAttribute("content") ?? "";

    expect(conteudo('meta[name="description"]').length).toBeGreaterThan(50);
    expect(conteudo('meta[property="og:title"]')).toMatch(/^Octapod/);
    expect(conteudo('meta[property="og:description"]')).toBe(conteudo('meta[name="description"]'));
    const imagem = new URL(conteudo('meta[property="og:image"]'));
    expect(existe(`public${imagem.pathname}`)).toBe(true);
  });

  it("toda tela dá um título à aba do navegador", () => {
    const telas = codigo.filter((c) => /^src\/Pages\/[^/]+\.tsx$/.test(c));

    expect(telas.length).toBeGreaterThan(5);
    expect(telas.filter((c) => !lerArquivo(c).includes("useTitulo("))).toEqual([]);
  });

  it("não mostra o nome antigo em nenhuma tela", () => {
    const comNomeAntigo = codigo.filter((c) => /Controle Financeiro/i.test(lerArquivo(c)));

    expect(comNomeAntigo).toEqual([]);
    // O endereço do site na Vercel ainda tem o nome antigo e precisa estar completo na prévia do link.
    const pagina = lerArquivo("index.html").replaceAll("https://controle-financeiro-theta-sooty.vercel.app", "");
    expect(pagina).not.toMatch(/controle[- ]financeiro/i);
  });
});
