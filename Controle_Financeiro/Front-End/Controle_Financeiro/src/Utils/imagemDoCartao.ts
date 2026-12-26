import nubank from "../assets/Cartoes/Cartao-Nubank.webp";
import santander from "../assets/Cartoes/Cartao-Santander.webp";
import bradesco from "../assets/Cartoes/Cartao-Bradesco.webp";
import inter from "../assets/Cartoes/Cartao-Inter.webp";
import amazonPrime from "../assets/Cartoes/Cartao-Amazon-Prime.webp";
import bancoBrasil from "../assets/Cartoes/Cartao-Banco-Brasil.webp";
import caixa from "../assets/Cartoes/Cartao-Caixa.webp";

/** Cartões com imagem no projeto; `imagem` é o nome guardado no cadastro do cartão. */
export const CARTOES_DISPONIVEIS = [
  { nome: "Nubank", imagem: "nubank.png", src: nubank },
  { nome: "Santander", imagem: "santander.png", src: santander },
  { nome: "Bradesco", imagem: "bradesco.png", src: bradesco },
  { nome: "Inter", imagem: "inter.png", src: inter },
  { nome: "Amazon Prime", imagem: "amazon-prime.png", src: amazonPrime },
  { nome: "Banco do Brasil", imagem: "banco-do-brasil.png", src: bancoBrasil },
  { nome: "Caixa", imagem: "caixa.png", src: caixa },
];

/** Imagem do cartão pelo nome guardado no cadastro; sem imagem conhecida, `undefined`. */
export function imagemDoCartao(imagem: string | null | undefined) {
  if (!imagem) return undefined;

  return CARTOES_DISPONIVEIS.find((cartao) => cartao.imagem === imagem)?.src;
}
