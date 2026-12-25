import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { cores } from "../src/theme/cores";
import { NOME_MARCA } from "../src/theme/marca";

type Icone = { src: string; sizes: string; type: string; purpose: string };

const manifesto = JSON.parse(readFileSync("public/manifest.webmanifest", "utf-8"));
const icones: Icone[] = manifesto.icons;
const pagina = readFileSync("index.html", "utf-8");
const ICONE_IPHONE = "/icones/octapod-iphone-180.png";

/** Lê o cabeçalho do PNG: largura, altura e se o formato guarda transparência (tipos de cor 4 e 6). */
function lerPng(caminho: string) {
  const arquivo = readFileSync(`public${caminho}`);
  expect(arquivo.toString("latin1", 1, 4)).toBe("PNG");
  return {
    tamanho: `${arquivo.readUInt32BE(16)}x${arquivo.readUInt32BE(20)}`,
    transparencia: [4, 6].includes(arquivo.readUInt8(25)),
  };
}

describe("manifest.webmanifest", () => {
  it("abre o Resumo em janela própria, com o nome e as cores da marca", () => {
    expect(manifesto).toMatchObject({
      name: NOME_MARCA,
      short_name: NOME_MARCA,
      id: "/",
      start_url: "/",
      scope: "/",
      display: "standalone",
      background_color: cores.abismo,
      theme_color: cores.abismo,
    });
  });

  it("tem os tamanhos que o Chrome pede e um ícone para recorte", () => {
    expect(icones.map((i) => `${i.sizes} ${i.purpose}`)).toEqual(["192x192 any", "512x512 any", "512x512 maskable"]);
  });

  it.each(icones)("o arquivo $src tem o tamanho declarado", ({ src, sizes }) => {
    expect(lerPng(src).tamanho).toBe(sizes);
  });

  it("o ícone para recorte tem fundo até a borda", () => {
    const recorte = icones.find((i) => i.purpose === "maskable")!;
    expect(lerPng(recorte.src).transparencia).toBe(false);
  });
});

describe("index.html", () => {
  it("aponta para o manifesto", () => {
    expect(pagina).toContain('<link rel="manifest" href="/manifest.webmanifest" />');
  });

  it("dá ao iPhone o nome e um ícone de 180px sem transparência", () => {
    expect(pagina).toContain(`<meta name="apple-mobile-web-app-title" content="${NOME_MARCA}" />`);
    expect(pagina).toContain(`<link rel="apple-touch-icon" href="${ICONE_IPHONE}" />`);
    expect(lerPng(ICONE_IPHONE)).toEqual({ tamanho: "180x180", transparencia: false });
  });

  it("usa na barra do aparelho a mesma cor do manifesto", () => {
    expect(pagina).toContain(`<meta name="theme-color" content="${manifesto.theme_color}" />`);
  });
});
