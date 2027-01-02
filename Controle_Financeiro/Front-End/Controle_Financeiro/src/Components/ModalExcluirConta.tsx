import { useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import { logout } from "../Services/AuthService";
import { excluirConta } from "../Services/UsuarioService";
import { esquecerDesmarcados } from "../Utils/gastosDesmarcados";
import { mensagemErroApi } from "../Utils/mensagemErroApi";
import { esquecerSimulacao } from "../Utils/simulacao";
import { contaAberta } from "../Utils/token";
import { useDialogo } from "../Utils/useDialogo";
import { CLASSE_CAMPO_COM_ERRO, useErrosDosCampos } from "../Utils/useErrosDosCampos";
import { BotoesDaJanela } from "./BotoesDaJanela";
import { CampoSenha } from "./CampoSenha";

export const MENSAGEM_CONTA_EXCLUIDA = "Sua conta e os seus dados foram excluídos.";

interface ModalExcluirContaProps {
  classeCampo: string;
  classeRotulo: string;
  onFechar: () => void;
}

/** Último passo antes de excluir a conta: avisa que não tem volta e pede a senha. */
export function ModalExcluirConta({ classeCampo, classeRotulo, onFechar }: ModalExcluirContaProps) {
  const [senha, setSenha] = useState("");
  const [excluindo, setExcluindo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const erros = useErrosDosCampos();
  const { dialogo } = useDialogo({ onFechar, ocupado: excluindo });
  const navigate = useNavigate();

  async function aoExcluir(evento: FormEvent) {
    evento.preventDefault();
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

  return createPortal(
    <div
      ref={dialogo}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-excluir-conta"
      className="fixed inset-0 z-1000 flex items-center justify-center overflow-y-auto bg-abismo/55 p-3 outline-none backdrop-blur-sm sm:p-5"
    >
      <form noValidate onChange={erros.aoMudar} onSubmit={aoExcluir} className="w-full max-w-md space-y-4 rounded-2xl bg-superficie p-6 text-sm text-texto shadow-xl">
        <h2 id="titulo-excluir-conta" className="text-texto text-xl font-bold tracking-tight">
          Excluir a sua conta?
        </h2>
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
          <label htmlFor="senha-excluir" className={classeRotulo}>
            Digite a sua senha para confirmar
          </label>
          <CampoSenha id="senha-excluir" autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} className={`${classeCampo} ${CLASSE_CAMPO_COM_ERRO}`} {...erros.marcar("senha-excluir")} />
          {erros.mensagem("senha-excluir")}
        </div>
        <BotoesDaJanela className="" onCancelar={onFechar} ocupado={excluindo} rotuloOcupado="Excluindo..." rotulo="Excluir minha conta" perigo erro={erro} />
      </form>
    </div>,
    document.body,
  );
}
