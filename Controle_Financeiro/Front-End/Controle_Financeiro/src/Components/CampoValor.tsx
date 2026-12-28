import type { InputHTMLAttributes, Ref } from "react";
import { atributosDoValor } from "../Utils/valorEmReais";

type Propriedades = Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type" | "inputMode"> & {
  id: string;
  ref?: Ref<HTMLInputElement>;
  /** O valor sem o "R$", como "1.234,56", ou vazio. É o que o `lerValor` lê. */
  valor: string;
  onMudar: (valor: string) => void;
};

/**
 * Campo em reais que se formata ao digitar, como nos apps de banco: os dois últimos algarismos são os centavos, e
 * 1, 2, 0, 0, 0 e 0 vira "R$ 1.200,00". Um valor colado é lido como está escrito. No celular, abre o teclado numérico.
 */
export function CampoValor({ valor, onMudar, placeholder = "R$ 0,00", ...resto }: Propriedades) {
  return <input {...resto} placeholder={placeholder} {...atributosDoValor(valor, onMudar)} />;
}
