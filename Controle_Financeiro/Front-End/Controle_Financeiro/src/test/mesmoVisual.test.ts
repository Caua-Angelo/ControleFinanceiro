import { expect, it } from "vitest";

import { BOTAO_DE_PERIGO, BOTAO_PRINCIPAL, BOTAO_PRINCIPAL_LARGO, BOTAO_SECUNDARIO, CLASSE_CAMPO, opcaoCurta, opcaoEmCaixa } from "../Components/pecas";
import { lerArquivo, listarArquivos } from "./arquivos";

// Botão, campo, janela e opção escolhida têm uma medida só, em Components/pecas.ts e Components/Janela.tsx.
const TELAS = listarArquivos("src", (arquivo) => arquivo.endsWith(".tsx") && !arquivo.includes(".test.") && !/\/(test|reactBits)\//.test(arquivo));
const telasCom = (achar: RegExp, fora: string[] = []) => TELAS.filter((tela) => !fora.some((nome) => tela.endsWith(`/${nome}.tsx`)) && achar.test(lerArquivo(tela)));

it("o botão principal tem 40px, a mesma letra e os mesmos cantos do que fica ao lado dele", () => {
  for (const botao of [BOTAO_PRINCIPAL, BOTAO_PRINCIPAL_LARGO, BOTAO_SECUNDARIO, BOTAO_DE_PERIGO]) {
    expect(botao.split(" ")).toEqual(expect.arrayContaining(["min-h-10", "rounded-lg", "text-sm", "font-semibold", "px-4"]));
  }
});

it("nenhuma tela desenha o próprio botão principal", () => {
  // O botão da conta, no topo, é um círculo com as iniciais.
  expect(telasCom(/botao-cheio/, ["layout"])).toEqual([]);
});

it("o botão só ocupa a largura toda no login, no cadastro e nas telas de senha e de e-mail", () => {
  expect(telasCom(/BOTAO_PRINCIPAL_LARGO/).map((tela) => tela.split("/").pop())).toEqual([
    "ModalConfirmarEmail.tsx",
    "ConfirmarEmailPage.tsx",
    "EsqueciSenhaPage.tsx",
    "LoginPage.tsx",
    "RedefinirSenhaPage.tsx",
    "RegisterPage.tsx",
  ]);
});

it("o campo tem 46px, e no celular a letra de 16px, para o iPhone não aproximar a tela", () => {
  expect(CLASSE_CAMPO.split(" ")).toEqual(expect.arrayContaining(["min-h-[46px]", "rounded-xl", "text-base", "sm:text-sm"]));
});

it("nenhuma tela desenha o próprio campo", () => {
  // O campo da simulação fica num painel azul, com o símbolo da moeda dentro; o da paginação é pequeno.
  const campos = TELAS.filter((tela) => !/CamposDaSimulacao|Paginacao/.test(tela)).flatMap((tela) =>
    [...lerArquivo(tela).matchAll(/<(?:input|select|textarea)\b[^>]*?className="([^"]*)"/g)].map(([, classes]) => `${tela}: ${classes}`),
  );
  expect(campos.filter((campo) => /border-borda/.test(campo))).toEqual([]);
});

it("toda janela usa o fundo, o X e o título da peça única", () => {
  expect(telasCom(/bg-abismo\/\d+[^"`]*(?:inset-0|backdrop)|inset-0[^"`]*bg-abismo/, ["Janela"])).toEqual([]);
});

it("a opção escolhida é roxa, e nunca verde, vermelha ou azul", () => {
  expect(opcaoCurta(true)).toContain("bg-tinta");
  expect(opcaoEmCaixa(true).split(" ")).toEqual(expect.arrayContaining(["border-tinta", "bg-tinta/10"]));
  for (const classes of [opcaoCurta(true), opcaoEmCaixa(true)]) expect(classes).not.toMatch(/receita|despesa|investimento/);
  expect(telasCom(/selecionado\s*\?\s*"[^"]*(?:receita|despesa|investimento)/)).toEqual([]);
});

it("nenhuma lista vazia tem caixa em volta", () => {
  expect(telasCom(/border-dashed(?![^"`]*border-borda" \/>)[^"`]*text-center|text-center[^"`]*border-dashed/)).toEqual([]);
});
