import { useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import toast from "react-hot-toast";
import { bloquearConta, desbloquearConta, desconectarConta, excluirContaDoUsuario } from "../Services/AdminUsuariosService";
import type { ContaResponse } from "../Types/ContaResponse";
import { mensagemErroApi } from "../Utils/mensagemErroApi";
import { useDialogo } from "../Utils/useDialogo";
import { CampoSenha } from "./CampoSenha";

export type AcaoNaConta = "desconectar" | "bloquear" | "desbloquear" | "excluir";

const ACOES = {
  desconectar: {
    titulo: "Desconectar?",
    texto: (nome: string) => `${nome} sai da conta em todos os aparelhos e pode entrar de novo.`,
    botao: "Desconectar",
    feito: "Conta desconectada",
    falha: "Não foi possível desconectar a conta. Tente de novo.",
  },
  bloquear: {
    titulo: "Bloquear a conta?",
    texto: (nome: string) => `${nome} sai da conta em todos os aparelhos e não consegue entrar até você desbloquear. Os dados continuam guardados.`,
    botao: "Bloquear",
    feito: "Conta bloqueada",
    falha: "Não foi possível bloquear a conta. Tente de novo.",
  },
  desbloquear: {
    titulo: "Desbloquear a conta?",
    texto: (nome: string) => `${nome} volta a conseguir entrar.`,
    botao: "Desbloquear",
    feito: "Conta desbloqueada",
    falha: "Não foi possível desbloquear a conta. Tente de novo.",
  },
  excluir: {
    titulo: "Excluir a conta?",
    texto: (nome: string) => `A conta de ${nome} e tudo que é dela serão apagados.`,
    botao: "Excluir conta",
    feito: "Conta excluída",
    falha: "Não foi possível excluir a conta. Tente de novo.",
  },
};

const CAMPO = "w-full rounded-lg border border-borda bg-superficie px-3 py-2 text-texto focus:border-tinta focus:outline-none focus:ring-2 focus:ring-tinta/30";

interface ModalAcaoContaProps {
  conta: ContaResponse;
  acao: AcaoNaConta;
  onFechar: () => void;
  /** Só é chamado quando a API concluiu a ação. */
  onFeito: () => void;
}

/** Confirma uma ação do dono do site na conta de outra pessoa. Excluir pede também o e-mail dela e a senha do dono. */
export function ModalAcaoConta({ conta, acao, onFechar, onFeito }: ModalAcaoContaProps) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [fazendo, setFazendo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const cancelar = useRef<HTMLButtonElement>(null);
  const campoEmail = useRef<HTMLInputElement>(null);
  const excluir = acao === "excluir";
  const { dialogo, fechar } = useDialogo({ onFechar, ocupado: fazendo, focoInicial: excluir ? campoEmail : cancelar });

  const textos = ACOES[acao];
  const perigo = excluir || acao === "bloquear";
  const pronto = !excluir || (email.trim().toLowerCase() === conta.email.toLowerCase() && senha !== "");

  const agir = () => {
    if (acao === "desconectar") return desconectarConta(conta.id);
    if (acao === "bloquear") return bloquearConta(conta.id);
    if (acao === "desbloquear") return desbloquearConta(conta.id);
    return excluirContaDoUsuario(conta.id, email.trim(), senha);
  };

  async function aoConfirmar(evento: FormEvent) {
    evento.preventDefault();
    if (!pronto || fazendo) return;
    setFazendo(true);
    setErro(null);
    try {
      await agir();
      toast.success(textos.feito);
      onFeito();
      onFechar();
    } catch (falha) {
      setErro(mensagemErroApi(falha, textos.falha));
      setSenha("");
      setFazendo(false);
    }
  }

  return createPortal(
    <div
      ref={dialogo}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-acao-conta"
      aria-describedby="texto-acao-conta"
      className="fixed inset-0 z-1010 flex items-center justify-center overflow-y-auto bg-abismo/55 p-3 outline-none backdrop-blur-sm sm:p-5"
    >
      <form onSubmit={(evento) => void aoConfirmar(evento)} className="w-full max-w-md space-y-4 rounded-2xl bg-superficie p-6 text-sm text-texto shadow-xl">
        <h2 id="titulo-acao-conta" className="titulo-degrade text-xl font-bold tracking-tight">
          {textos.titulo}
        </h2>
        <p id="texto-acao-conta" className="wrap-anywhere">
          {textos.texto(conta.nome)}
          {excluir && <strong> Não dá para desfazer.</strong>}
        </p>
        {excluir && (
          <>
            <div>
              <label htmlFor="email-da-conta" className="mb-1 block font-medium wrap-anywhere">
                Digite {conta.email} para confirmar
              </label>
              <input
                ref={campoEmail}
                id="email-da-conta"
                type="text"
                inputMode="email"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                value={email}
                onChange={(evento) => setEmail(evento.target.value)}
                className={CAMPO}
              />
            </div>
            <div>
              <label htmlFor="sua-senha" className="mb-1 block font-medium">
                Sua senha
              </label>
              <CampoSenha id="sua-senha" autoComplete="current-password" value={senha} onChange={(evento) => setSenha(evento.target.value)} className={CAMPO} />
            </div>
          </>
        )}
        {erro && (
          <p role="alert" className="text-despesa">
            {erro}
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-3">
          <button
            ref={cancelar}
            type="button"
            onClick={fechar}
            disabled={fazendo}
            className="botao-contorno alvo-toque rounded-lg border border-borda px-4 py-2 font-semibold transition hover:bg-espuma disabled:cursor-not-allowed disabled:opacity-50"
          >
            {erro ? "Fechar" : "Cancelar"}
          </button>
          <button
            type="submit"
            disabled={!pronto || fazendo}
            className={`alvo-toque rounded-lg px-4 py-2 font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
              perigo ? "botao-contorno border border-despesa text-despesa hover:bg-despesa/5" : "botao-cheio bg-tinta text-white hover:bg-tinta-escura"
            }`}
          >
            {fazendo ? "Aguarde..." : textos.botao}
          </button>
        </div>
      </form>
    </div>,
    document.body,
  );
}
