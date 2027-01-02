import type { InputHTMLAttributes, Ref } from "react";
import { valorOculto } from "../Utils/formatarValor";
import { simboloDaMoeda } from "../Utils/moeda";
import { atributosDoValor } from "../Utils/valorEmReais";

type Propriedades = Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type" | "inputMode"> & {
  id: string;
  ref?: Ref<HTMLInputElement>;
  /** O valor sem o símbolo da moeda, como "1.234,56", ou vazio. É o que o `lerValor` lê. */
  valor: string;
  onMudar: (valor: string) => void;
  /** Com os valores escondidos: mostra "R$ ••••" no lugar do valor. O que for digitado começa um valor novo. */
  escondido?: boolean;
};

/**
 * Campo de valor, na moeda da conta, que se formata ao digitar, como nos apps de banco: os dois últimos algarismos são os centavos, e
 * 1, 2, 0, 0, 0 e 0 vira "R$ 1.200,00". Um valor colado é lido como está escrito. No celular, abre o teclado numérico.
 */
export function CampoValor({ valor, onMudar, placeholder, escondido = false, ...resto }: Propriedades) {
  return <input {...resto} placeholder={placeholder ?? `${simboloDaMoeda()} 0,00`} {...atributosDoValor(valor, onMudar)} {...(escondido && { value: valorOculto() })} />;
}
