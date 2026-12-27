import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { logout } from "../Services/AuthService";
import { trocarSenha } from "../Services/UsuarioService";
import { mensagemErroApi } from "../Utils/mensagemErroApi";
import { CampoSenha } from "./CampoSenha";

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
  const navigate = useNavigate();

  async function aoEnviar(evento: FormEvent) {
    evento.preventDefault();
    if (nova !== confirmacao) {
      setErro("As duas senhas estão diferentes. Digite a mesma nas duas caixas.");
      return;
    }

    setEnviando(true);
    setErro(null);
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
    <form aria-label="Trocar a senha" onSubmit={aoEnviar} className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2 sm:w-[calc(50%-0.5rem)]">
        <label htmlFor="senha-de-hoje" className={classeRotulo}>
          Senha atual
        </label>
        <CampoSenha id="senha-de-hoje" autoComplete="current-password" value={atual} onChange={(e) => setAtual(e.target.value)} className={classeCampo} required />
      </div>
      <div>
        <label htmlFor="senha-nova" className={classeRotulo}>
          Nova senha
        </label>
        <CampoSenha
          id="senha-nova"
          autoComplete="new-password"
          minLength={8}
          aria-describedby="ajuda-senha-nova"
          value={nova}
          onChange={(e) => setNova(e.target.value)}
          className={classeCampo}
          required
        />
        <p id="ajuda-senha-nova" className="mt-1 text-xs text-texto-suave">
          No mínimo 8 caracteres.
        </p>
      </div>
      <div>
        <label htmlFor="senha-confirmacao" className={classeRotulo}>
          Confirme a nova senha
        </label>
        <CampoSenha id="senha-confirmacao" autoComplete="new-password" value={confirmacao} onChange={(e) => setConfirmacao(e.target.value)} className={classeCampo} required />
      </div>
      <button type="submit" disabled={enviando} className={classeBotao}>
        {enviando ? "Trocando..." : "Trocar senha"}
      </button>
      {erro && (
        <p role="alert" className="rounded-lg bg-despesa/10 px-3 py-2 text-sm text-despesa sm:col-span-2">
          {erro}
        </p>
      )}
    </form>
  );
}
