import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { logout } from "../Services/AuthService";
import { excluirConta } from "../Services/UsuarioService";
import { esquecerDesmarcados } from "../Utils/gastosDesmarcados";
import { mensagemErroApi } from "../Utils/mensagemErroApi";
import { esquecerSimulacao } from "../Utils/simulacao";
import { contaAberta } from "../Utils/token";
import { useDialogo } from "../Utils/useDialogo";
import { useErrosDosCampos } from "../Utils/useErrosDosCampos";
import { BotoesDaJanela } from "./BotoesDaJanela";
import { CampoSenha } from "./CampoSenha";
import { CLASSE_CAMPO, CLASSE_ROTULO } from "./pecas";
import { Janela } from "./Janela";

export const MENSAGEM_CONTA_EXCLUIDA = "Sua conta e os seus dados foram excluídos.";

interface ModalExcluirContaProps {
  onFechar: () => void;
}

/** Último passo antes de excluir a conta: avisa que não tem volta e pede a senha. */
export function ModalExcluirConta({ onFechar }: ModalExcluirContaProps) {
  const [senha, setSenha] = useState("");
  const [excluindo, setExcluindo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const erros = useErrosDosCampos();
  const { dialogo } = useDialogo({ onFechar, ocupado: excluindo });
  const navigate = useNavigate();

  async function aoExcluir() {
    if (erros.conferir([["senha-excluir", senha === "" && "Digite a sua senha."]])) return;
    setExcluindo(true);
    setErro(null);
    try {
      await excluirConta(senha);
      const conta = contaAberta();
      esquecerDesmarcados(Number(conta));
      esquecerSimulacao(conta);
      logout();
      navigate("/login", { replace: true, state: { mensagem: MENSAGEM_CONTA_EXCLUIDA } });
    } catch (falha) {
      setErro(mensagemErroApi(falha, "Não foi possível excluir a conta. Tente de novo."));
      setSenha("");
      setExcluindo(false);
    }
  }

  return (
    <Janela dialogo={dialogo} titulo="Excluir a sua conta?" ocupado={excluindo} onMudar={erros.aoMudar} onEnviar={() => void aoExcluir()} className="space-y-4">
        <p>
          Todas as transações, cartões, compras parceladas, limites e metas serão apagados. <strong>Não dá para desfazer.</strong>
        </p>
        <p>
          Se quiser guardar as transações, use antes o botão “Baixar Excel ou PDF” da{" "}
          <Link to="/" className="font-semibold text-tinta underline">
            Visão geral
          </Link>
          .
        </p>
        <div>
          <label htmlFor="senha-excluir" className={CLASSE_ROTULO}>
            Digite a sua senha para confirmar
          </label>
          <CampoSenha id="senha-excluir" autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} className={CLASSE_CAMPO} {...erros.marcar("senha-excluir")} />
          {erros.mensagem("senha-excluir")}
        </div>
        <BotoesDaJanela className="" onCancelar={onFechar} ocupado={excluindo} rotuloOcupado="Excluindo..." rotulo="Excluir minha conta" perigo erro={erro} />
    </Janela>
  );
}
