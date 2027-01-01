import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import toast from "react-hot-toast";
import { enviarLinkParaConta, type TipoDeLink } from "../Services/AdminUsuariosService";
import type { ContaResponse } from "../Types/ContaResponse";
import { mensagemErroApi } from "../Utils/mensagemErroApi";
import { useDialogo } from "../Utils/useDialogo";

interface ModalEnviarLinkProps {
  conta: ContaResponse;
  tipo: TipoDeLink;
  onFechar: () => void;
}

/** Mostra para quem o link vai antes de enviar. Só fecha sozinha quando o envio deu certo. */
export function ModalEnviarLink({ conta, tipo, onFechar }: ModalEnviarLinkProps) {
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const cancelar = useRef<HTMLButtonElement>(null);
  const { dialogo, fechar } = useDialogo({ onFechar, ocupado: enviando, focoInicial: cancelar });

  const titulo = tipo === "confirmacao" ? "Reenviar a confirmação?" : conta.temSenha ? "Enviar link de nova senha?" : "Enviar link para criar senha?";

  const enviar = async () => {
    setEnviando(true);
    setErro(null);
    try {
      await enviarLinkParaConta(conta.id, tipo);
      toast.success(`Link enviado para ${conta.email}`);
      onFechar();
    } catch (error) {
      setErro(mensagemErroApi(error, "Não foi possível enviar o link. Tente de novo."));
      setEnviando(false);
    }
  };

  return createPortal(
    <div
      ref={dialogo}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-enviar-link"
      aria-describedby="texto-enviar-link"
      className="fixed inset-0 z-1010 flex items-center justify-center overflow-y-auto bg-abismo/55 p-3 outline-none backdrop-blur-sm sm:p-5"
    >
      <div className="w-full max-w-md rounded-2xl bg-superficie p-6 text-sm text-texto shadow-xl">
        <h2 id="titulo-enviar-link" className="titulo-degrade text-xl font-bold tracking-tight">
          {titulo}
        </h2>
        <p id="texto-enviar-link" className="mt-3 wrap-anywhere">
          {conta.nome} vai receber o link em <strong>{conta.email}</strong>.
        </p>
        {erro && (
          <p role="alert" className="mt-3 text-despesa">
            {erro}
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button
            ref={cancelar}
            type="button"
            onClick={fechar}
            disabled={enviando}
            className="botao-contorno alvo-toque rounded-lg border border-borda px-4 py-2 font-semibold transition hover:bg-espuma disabled:cursor-not-allowed disabled:opacity-50"
          >
            {erro ? "Fechar" : "Cancelar"}
          </button>
          <button
            type="button"
            onClick={() => void enviar()}
            disabled={enviando}
            className="botao-cheio alvo-toque rounded-lg bg-tinta px-4 py-2 font-semibold text-white transition hover:bg-tinta-escura disabled:cursor-not-allowed disabled:opacity-50"
          >
            {enviando ? "Enviando..." : "Enviar"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
