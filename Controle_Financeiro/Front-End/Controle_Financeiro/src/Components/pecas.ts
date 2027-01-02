import { CLASSE_CAMPO_COM_ERRO } from "../Utils/useErrosDosCampos";

// A medida de cada peça do site, também escrita no DESIGN.md. Tela nova usa estas classes em vez de repetir as do Tailwind.

/** Campo de texto, valor, data e escolha, sem a largura. A letra de 16px no celular evita que o iPhone aproxime a tela ao tocar nele. */
export const CAMPO_SEM_LARGURA = `min-h-[46px] rounded-xl border border-borda bg-superficie px-3.5 py-2.5 text-base text-texto shadow-sm outline-none transition placeholder:text-texto-suave focus:border-tinta focus:ring-4 focus:ring-tinta/15 disabled:cursor-not-allowed disabled:bg-espuma sm:text-sm ${CLASSE_CAMPO_COM_ERRO}`;
export const CLASSE_CAMPO = `w-full ${CAMPO_SEM_LARGURA}`;
export const CLASSE_ROTULO = "mb-1.5 block text-sm font-semibold text-texto-suave";

/** Letra, altura e cantos do botão principal e dos que ficam ao lado dele. */
const BOTAO =
  "min-h-10 items-center justify-center gap-1.5 rounded-lg border px-4 py-2 text-center text-sm font-semibold transition focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta focus-visible:ring-offset-2 focus-visible:ring-offset-superficie disabled:cursor-not-allowed disabled:opacity-50";
const PRINCIPAL = `botao-cheio ${BOTAO} border-transparent bg-tinta text-white hover:bg-tinta-escura`;
const SECUNDARIO = `botao-contorno ${BOTAO} border-borda bg-superficie text-texto hover:bg-espuma`;

/** A ação principal de uma tela ou janela. */
export const BOTAO_PRINCIPAL = `inline-flex ${PRINCIPAL}`;
/** "Cancelar" e as outras ações ao lado da principal. */
export const BOTAO_SECUNDARIO = `inline-flex ${SECUNDARIO}`;
/** Ação sem volta. */
export const BOTAO_DE_PERIGO = `inline-flex botao-contorno [--contorno:var(--color-despesa)] ${BOTAO} border-despesa bg-superficie text-despesa hover:bg-despesa/10`;
/** Na largura toda: só no login, no cadastro e nas telas de senha e de e-mail. */
export const BOTAO_PRINCIPAL_LARGO = `flex w-full ${PRINCIPAL}`;
export const BOTAO_SECUNDARIO_LARGO = `flex w-full ${SECUNDARIO}`;

/** Opção em caixa, como o cartão e a forma de pagamento. */
export const opcaoEmCaixa = (escolhida: boolean) =>
  escolhida ? "border-tinta bg-tinta/10 text-texto ring-2 ring-tinta/30" : "border-borda bg-superficie text-texto hover:border-tinta hover:bg-tinta/5";
/** Opção curta, como "Parceladas" e "3m". */
export const opcaoCurta = (escolhida: boolean) => (escolhida ? "bg-tinta text-white" : "bg-espuma text-texto hover:bg-borda");
