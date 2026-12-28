import { useEffect, useRef, useState, type FormEvent } from "react";

const FOCAVEIS = 'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])';

/** Problema de cada campo, pelo id do campo. `false` ou vazio quer dizer que o campo está certo. */
export type ProblemasDosCampos = [id: string, problema: string | false | null | undefined][];

/**
 * Erros mostrados no próprio campo: o campo fica marcado, o motivo aparece embaixo (e o leitor de tela o lê junto com
 * o campo), e o foco vai para o primeiro. O erro de um campo some quando a pessoa o muda.
 */
export function useErrosDosCampos() {
  const [erros, setErros] = useState<Record<string, string>>({});
  // O foco vai depois de desenhar a marca, para o leitor de tela já ler o motivo.
  const paraFocar = useRef<string | null>(null);

  useEffect(() => {
    if (!paraFocar.current) return;
    const campo = document.getElementById(paraFocar.current);
    paraFocar.current = null;
    const focavel = campo?.matches(FOCAVEIS) ? campo : campo?.querySelector<HTMLElement>(FOCAVEIS);
    focavel?.focus();
  });

  /** Marca os campos com problema, na ordem da tela. Devolve true se algum tem. */
  function conferir(problemas: ProblemasDosCampos): boolean {
    const novos = Object.fromEntries(problemas.filter(([, problema]) => problema)) as Record<string, string>;
    setErros(novos);
    paraFocar.current = problemas.find(([, problema]) => problema)?.[0] ?? null;
    return paraFocar.current !== null;
  }

  function limpar(id: string) {
    setErros((atuais) => {
      if (!(id in atuais)) return atuais;
      const resto = { ...atuais };
      delete resto[id];
      return resto;
    });
  }

  /** Para o onChange do formulário: limpa o erro do campo que mudou. */
  const aoMudar = (evento: FormEvent<HTMLElement>) => limpar((evento.target as HTMLElement).id);

  /** Atributos do campo: só existem quando ele tem erro, para não apagar outro aria-describedby. */
  const marcar = (id: string, descricao?: string) =>
    erros[id] ? { "aria-invalid": true as const, "aria-describedby": [descricao, `${id}-erro`].filter(Boolean).join(" ") } : {};

  const mensagem = (id: string) =>
    erros[id] ? (
      <p id={`${id}-erro`} className="mt-1.5 text-sm font-medium text-despesa">
        {erros[id]}
      </p>
    ) : null;

  return { erros, conferir, limpar, aoMudar, marcar, mensagem };
}

/** Borda e anel vermelhos no campo com erro. */
export const CLASSE_CAMPO_COM_ERRO = "aria-invalid:border-despesa aria-invalid:ring-4 aria-invalid:ring-despesa/15";
