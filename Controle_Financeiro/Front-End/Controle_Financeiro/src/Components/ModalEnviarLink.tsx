import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { enviarLinkParaConta, type TipoDeLink } from "../Services/AdminUsuariosService";
import type { ContaResponse } from "../Types/ContaResponse";
import { mensagemErroApi } from "../Utils/mensagemErroApi";
import { useDialogo } from "../Utils/useDialogo";
import { BotoesDaJanela } from "./BotoesDaJanela";
import { Janela } from "./Janela";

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
      toast.success(`Link enviado para ${conta.email}.`);
      onFechar();
    } catch (error) {
      setErro(mensagemErroApi(error, "Não foi possível enviar o link. Tente de novo."));
      setEnviando(false);
    }
  };

  return (
    <Janela dialogo={dialogo} descritaPor="texto-enviar-link" titulo={titulo}>
        <p id="texto-enviar-link" className="wrap-anywhere">
          {conta.nome} vai receber o link em <strong>{conta.email}</strong>.
        </p>
        <BotoesDaJanela
          cancelarRef={cancelar}
          onCancelar={fechar}
          rotuloCancelar={erro ? "Fechar" : "Cancelar"}
          ocupado={enviando}
          rotuloOcupado="Enviando..."
          rotulo="Enviar"
          onPrincipal={() => void enviar()}
          erro={erro}
        />
    </Janela>
  );
}
