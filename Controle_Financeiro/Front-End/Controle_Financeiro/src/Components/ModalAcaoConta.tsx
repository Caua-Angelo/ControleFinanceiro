import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { bloquearConta, desbloquearConta, desconectarConta, excluirContaDoUsuario } from "../Services/AdminUsuariosService";
import type { ContaResponse } from "../Types/ContaResponse";
import { mensagemErroApi } from "../Utils/mensagemErroApi";
import { useDialogo } from "../Utils/useDialogo";
import { BotoesDaJanela } from "./BotoesDaJanela";
import { CampoSenha } from "./CampoSenha";
import { CLASSE_CAMPO, CLASSE_ROTULO } from "./pecas";
import { Janela } from "./Janela";

export type AcaoNaConta = "desconectar" | "bloquear" | "desbloquear" | "excluir";

const ACOES = {
  desconectar: {
    titulo: "Desconectar?",
    texto: (nome: string) => `${nome} sai da conta em todos os aparelhos e pode entrar de novo.`,
    botao: "Desconectar",
    feito: "Conta desconectada.",
    falha: "Não foi possível desconectar a conta. Tente de novo.",
  },
  bloquear: {
    titulo: "Bloquear a conta?",
    texto: (nome: string) => `${nome} sai da conta em todos os aparelhos e não consegue entrar até você desbloquear. Os dados continuam guardados.`,
    botao: "Bloquear",
    feito: "Conta bloqueada.",
    falha: "Não foi possível bloquear a conta. Tente de novo.",
  },
  desbloquear: {
    titulo: "Desbloquear a conta?",
    texto: (nome: string) => `${nome} volta a conseguir entrar.`,
    botao: "Desbloquear",
    feito: "Conta desbloqueada.",
    falha: "Não foi possível desbloquear a conta. Tente de novo.",
  },
  excluir: {
    titulo: "Excluir a conta?",
    texto: (nome: string) => `A conta de ${nome} e tudo que é dela serão apagados.`,
    botao: "Excluir conta",
    feito: "Conta excluída.",
    falha: "Não foi possível excluir a conta. Tente de novo.",
  },
};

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

  async function aoConfirmar() {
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

  return (
    <Janela dialogo={dialogo} descritaPor="texto-acao-conta" titulo={textos.titulo} ocupado={fazendo} onEnviar={() => void aoConfirmar()} className="space-y-4">
        <p id="texto-acao-conta" className="wrap-anywhere">
          {textos.texto(conta.nome)}
          {excluir && <strong> Não dá para desfazer.</strong>}
        </p>
        {excluir && (
          <>
            <div>
              <label htmlFor="email-da-conta" className={`${CLASSE_ROTULO} wrap-anywhere`}>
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
                className={CLASSE_CAMPO}
              />
            </div>
            <div>
              <label htmlFor="sua-senha" className={CLASSE_ROTULO}>
                Sua senha
              </label>
              <CampoSenha id="sua-senha" autoComplete="current-password" value={senha} onChange={(evento) => setSenha(evento.target.value)} className={CLASSE_CAMPO} />
            </div>
          </>
        )}
        <BotoesDaJanela
          className=""
          cancelarRef={cancelar}
          onCancelar={fechar}
          rotuloCancelar={erro ? "Fechar" : "Cancelar"}
          ocupado={fazendo}
          rotuloOcupado="Aguarde..."
          rotulo={textos.botao}
          desligado={!pronto}
          perigo={perigo}
          erro={erro}
        />
    </Janela>
  );
}
