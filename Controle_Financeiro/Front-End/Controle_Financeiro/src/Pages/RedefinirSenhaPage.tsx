import { useTitulo } from "../Utils/useTitulo";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CampoSenha } from "../Components/CampoSenha";
import { ErroAoEnviar } from "../Components/ErroAoEnviar";
import { Marca } from "../Components/Marca";
import { TelaCentral } from "../Components/TelaCentral";
import { redefinirSenha } from "../Services/AuthService";
import { lerTokenDaUrl, limparTokenDaUrl } from "../Utils/tokenDaUrl";
import { mensagemErroApi } from "../Utils/mensagemErroApi";
import { MINIMO_DA_SENHA, problemaNaConfirmacao, problemaNaSenhaNova } from "../Utils/senha";
import { limparSessao } from "../Utils/sessao";
import { CLASSE_CAMPO_COM_ERRO, useErrosDosCampos } from "../Utils/useErrosDosCampos";

export const MENSAGEM_SENHA_ALTERADA = "Senha alterada. Entre com a nova senha.";
const MENSAGEM_LINK_INVALIDO = "Este link não vale mais: ele venceu ou já foi usado. Peça um novo.";

export function RedefinirSenhaPage() {
  useTitulo("Nova senha");
  const [token] = useState(lerTokenDaUrl);
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(token ? null : MENSAGEM_LINK_INVALIDO);
  const erros = useErrosDosCampos();
  const navigate = useNavigate();

  useEffect(limparTokenDaUrl, []);

  const linkInvalido = erro === MENSAGEM_LINK_INVALIDO;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);
    const temErro = erros.conferir([
      ["nova-senha", problemaNaSenhaNova(novaSenha)],
      ["confirmacao-senha", problemaNaConfirmacao(novaSenha, confirmacao)],
    ]);
    if (temErro) return;

    setEnviando(true);
    try {
      await redefinirSenha(token, novaSenha);
      limparSessao();
      navigate("/login", { replace: true, state: { mensagem: MENSAGEM_SENHA_ALTERADA } });
    } catch (error) {
      setErro(mensagemErroApi(error, "Não foi possível trocar a senha. Tente de novo."));
    } finally {
      setEnviando(false);
    }
  };

  const classeCampo = `w-full border border-borda rounded-lg px-3 py-2 focus:outline-none focus:border-tinta focus:ring-2 focus:ring-tinta/30 ${CLASSE_CAMPO_COM_ERRO}`;

  return (
    <TelaCentral>
      <div className="w-full max-w-md bg-superficie rounded-2xl shadow-xl p-6">
        <div className="text-center mb-6">
          <Marca tamanho={56} className="justify-center flex-col mb-4 text-texto" textoClassName="text-2xl" />
          <h1 className="text-center text-texto text-xl font-semibold">Nova senha</h1>
          <p className="text-texto-suave text-sm">Escolha a nova senha da sua conta</p>
        </div>

        {token && !linkInvalido ? (
          <form noValidate onChange={erros.aoMudar} onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="nova-senha" className="block text-sm text-texto mb-1">
                Nova senha
              </label>
              <CampoSenha
                id="nova-senha"
                autoComplete="new-password"
                placeholder="••••••••"
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                className={classeCampo}
                aria-describedby="ajuda-senha-nova"
                {...erros.marcar("nova-senha", "ajuda-senha-nova")}
              />
              {erros.mensagem("nova-senha")}
              <p id="ajuda-senha-nova" className="text-xs text-texto-suave mt-1">No mínimo {MINIMO_DA_SENHA} caracteres.</p>
            </div>

            <div>
              <label htmlFor="confirmacao-senha" className="block text-sm text-texto mb-1">
                Confirme a nova senha
              </label>
              <CampoSenha
                id="confirmacao-senha"
                autoComplete="new-password"
                placeholder="••••••••"
                value={confirmacao}
                onChange={(e) => setConfirmacao(e.target.value)}
                className={classeCampo}
                {...erros.marcar("confirmacao-senha")}
              />
              {erros.mensagem("confirmacao-senha")}
            </div>

            <ErroAoEnviar mensagem={erro} />

            <button
              type="submit"
              className="botao-cheio w-full bg-tinta text-white py-2 rounded-lg font-semibold hover:bg-tinta-escura transition disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={enviando}
            >
              {enviando ? "Salvando..." : "Salvar nova senha"}
            </button>
          </form>
        ) : (
          <div className="space-y-4 text-sm">
            <ErroAoEnviar mensagem={MENSAGEM_LINK_INVALIDO} />
            <button
              type="button"
              onClick={() => navigate("/esqueci-senha")}
              className="botao-cheio w-full bg-tinta text-white py-2 rounded-lg font-semibold hover:bg-tinta-escura transition"
            >
              Pedir um novo link
            </button>
          </div>
        )}

        <p className="text-center text-sm text-texto-suave mt-4">
          <button type="button" onClick={() => navigate("/login")} className="alvo-toque font-semibold text-tinta hover:underline">
            Voltar para o login
          </button>
        </p>
      </div>
    </TelaCentral>
  );
}
