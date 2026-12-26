import { expect, it } from "vitest";

import { linksDaFonte } from "./adiantarFonte";

it("adianta só a fonte", () => {
  expect(linksDaFonte(["assets/app.js", "assets/sora.woff2", "assets/cartao.png"])).toEqual([
    {
      tag: "link",
      attrs: { rel: "preload", as: "font", type: "font/woff2", crossorigin: true, href: "/assets/sora.woff2" },
      injectTo: "head",
    },
  ]);
});

it("quebra o build se a fonte sumir, em vez de perder a velocidade sem aviso", () => {
  expect(() => linksDaFonte(["assets/app.js"])).toThrow("fonte");
});
