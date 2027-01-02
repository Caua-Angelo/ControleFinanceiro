import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { logout } from "../Services/AuthService";
import { trocarSenha } from "../Services/UsuarioService";
import { mensagemErroApi } from "../Utils/mensagemErroApi";
import { MINIMO_DA_SENHA, problemaNaConfirmacao, problemaNaSenhaNova } from "../Utils/senha";
import { useErrosDosCampos } from "../Utils/useErrosDosCampos";
import { CampoSenha } from "./CampoSenha";
import { ErroAoEnviar } from "./ErroAoEnviar";

export const MENSAGEM_SENHA_TROCADA = "Senha alterada. Entre com a nova senha.";

interface FormTrocarSenhaProps {
  classeCampo: string;
  classeRotulo: string;
  classeBotao: string;
}

/** Troca a senha com a atual. A API encerra todas as sessões, então a pessoa volta para o login. */
export function FormTrocarSenha({ classeCampo, classeRotulo, classeBotao }: FormTrocarSenhaProps) {
  const [atual, setAtual] = useState("");
  const [nova, setNova] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const erros = useErrosDosCampos();
  const navigate = useNavigate();

  async function aoEnviar(evento: FormEvent) {
    evento.preventDefault();
    setErro(null);
    const temErro = erros.conferir([
      ["senha-de-hoje", atual === "" && "Escreva a senha atual."],
      ["senha-nova", problemaNaSenhaNova(nova)],
      ["senha-confirmacao", problemaNaConfirmacao(nova, confirmacao)],
    ]);
    if (temErro) return;

    setEnviando(true);
    try {
      await trocarSenha(atual, nova);
      logout();
      navigate("/login", { replace: true, state: { mensagem: MENSAGEM_SENHA_TROCADA } });
    } catch (falha) {
      setErro(mensagemErroApi(falha, "Não foi possível trocar a senha. Tente de novo."));
      setEnviando(false);
    }
  }

  return (
    <form noValidate onChange={erros.aoMudar} aria-label="Trocar a senha" onSubmit={aoEnviar} className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2 sm:w-[calc(50%-0.5rem)]">
        <label htmlFor="senha-de-hoje" className={classeRotulo}>
          Senha atual
        </label>
        <CampoSenha id="senha-de-hoje" autoComplete="current-password" value={atual} onChange={(e) => setAtual(e.target.value)} className={classeCampo} {...erros.marcar("senha-de-hoje")} />
        {erros.mensagem("senha-de-hoje")}
      </div>
      <div>
        <label htmlFor="senha-nova" className={classeRotulo}>
          Nova senha
        </label>
        <CampoSenha
          id="senha-nova"
          autoComplete="new-password"
          aria-describedby="ajuda-senha-nova"
          value={nova}
          onChange={(e) => setNova(e.target.value)}
          className={classeCampo}
          {...erros.marcar("senha-nova", "ajuda-senha-nova")}
        />
        {erros.mensagem("senha-nova")}
        <p id="ajuda-senha-nova" className="mt-1 text-xs text-texto-suave">
          No mínimo {MINIMO_DA_SENHA} caracteres.
        </p>
      </div>
      <div>
        <label htmlFor="senha-confirmacao" className={classeRotulo}>
          Confirme a nova senha
        </label>
        <CampoSenha id="senha-confirmacao" autoComplete="new-password" value={confirmacao} onChange={(e) => setConfirmacao(e.target.value)} className={classeCampo} {...erros.marcar("senha-confirmacao")} />
        {erros.mensagem("senha-confirmacao")}
      </div>
      <ErroAoEnviar mensagem={erro} className="sm:col-span-2" />
      <button type="submit" disabled={enviando} className={classeBotao}>
        {enviando ? "Trocando..." : "Trocar senha"}
      </button>
    </form>
  );
}
