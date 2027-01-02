import { Fragment, useEffect, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { RegiaoEscura } from "../theme/RegiaoEscura";
import { useEnderecoDaAba } from "../Utils/enderecoDasAbas";
import { abaDaUrl, ABAS_DO_RESUMO, type IdAbaResumo } from "../Utils/resumo";

const ICONES: Record<IdAbaResumo, ReactNode> = {
  "visao-geral": <path d="M4 11l8-7 8 7v9H4z" />,
  transacoes: <path d="M5 7h14M5 12h14M5 17h9" />,
  cartoes: (
    <>
      <rect x="3" y="6" width="18" height="13" rx="2" />
      <path d="M3 10h18" />
    </>
  ),
  analise: <path d="M5 19v-6M12 19V5M19 19v-9" />,
  investimentos: <path d="M4 17l6-6 4 4 6-8" />,
};

/** O "+" fica no meio, antes desta aba. */
const DEPOIS_DO_MAIS: IdAbaResumo = "cartoes";
/** Campos que abrem o teclado do celular. */
const CAMPO_DE_TEXTO = "textarea, input:not([type=checkbox], [type=radio], [type=button], [type=submit], [type=file], [type=range])";

/** true enquanto a pessoa está num campo de texto, para o menu não subir junto com o teclado. */
function useDigitando() {
  const [digitando, setDigitando] = useState(false);

  useEffect(() => {
    const aoEntrar = (evento: FocusEvent) => setDigitando((evento.target as Element).matches(CAMPO_DE_TEXTO));
    const aoSair = () => setDigitando(false);
    document.addEventListener("focusin", aoEntrar);
    document.addEventListener("focusout", aoSair);
    return () => {
      document.removeEventListener("focusin", aoEntrar);
      document.removeEventListener("focusout", aoSair);
    };
  }, []);

  return digitando;
}

/** Menu do celular, preso embaixo: as abas do Resumo e o "+" no meio. São links, porque uma lista de abas não pode ter o "+" dentro. */
export function MenuDeBaixo() {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const enderecoDaAba = useEnderecoDaAba();
  const digitando = useDigitando();
  const noResumo = pathname === "/";
  const ativa = noResumo ? abaDaUrl(new URLSearchParams(search).get("aba")) : null;

  // O cadastro é do Resumo, que lê este estado. Nas abas dele, abre por cima da atual; nas outras telas, na Visão geral.
  const novaTransacao = () => navigate(noResumo ? `/${search}` : enderecoDaAba("visao-geral"), { replace: noResumo, state: { novaTransacao: true } });

  if (digitando) return null;

  return (
    <RegiaoEscura className="fixed inset-x-0 bottom-0 z-40 border-t border-borda bg-abismo pb-[env(safe-area-inset-bottom)] text-texto">
      <nav aria-label="Menu principal" className="flex items-center px-[4px] py-[6px]">
        {ABAS_DO_RESUMO.map(({ id, nome, curto = nome }) => (
          <Fragment key={id}>
            {id === DEPOIS_DO_MAIS && (
              <button
                type="button"
                aria-label="Nova transação"
                onClick={novaTransacao}
                className="mx-[4px] flex size-[48px] shrink-0 items-center justify-center rounded-full bg-tinta text-white focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta-clara"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" aria-hidden="true" className="size-[24px]">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </button>
            )}
            <Link
              to={enderecoDaAba(id)}
              aria-current={id === ativa ? "page" : undefined}
              className={`flex min-h-[48px] flex-1 basis-auto flex-col items-center justify-center gap-0.5 whitespace-nowrap rounded-lg text-[11px] font-semibold focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta max-[359px]:tracking-tighter ${
                id === ativa ? "text-texto" : "text-texto-suave"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className={`h-[26px] w-[44px] rounded-full p-[2px] transition-colors ${id === ativa ? "bg-marcado text-white" : ""}`}
              >
                {ICONES[id]}
              </svg>
              {curto}
            </Link>
          </Fragment>
        ))}
      </nav>
    </RegiaoEscura>
  );
}
