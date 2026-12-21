import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Marca } from "../Components/Marca";
import { redefinirSenha } from "../Services/AuthService";

export const MENSAGEM_SENHA_ALTERADA = "Senha alterada. Entre com a nova senha.";
const MENSAGEM_LINK_INVALIDO = "Link inválido ou expirado. Peça um novo.";

function lerTokenDaUrl(): string {
  return new URLSearchParams(window.location.hash.replace(/^#/, "")).get("token") ?? "";
}

export function RedefinirSenhaPage() {
  const [token] = useState(lerTokenDaUrl);
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(token ? null : MENSAGEM_LINK_INVALIDO);
  const navigate = useNavigate();

  // O token não fica na barra de endereço nem no histórico depois de lido.
  useEffect(() => {
    if (window.location.hash) {
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    }
  }, []);

  const linkInvalido = erro === MENSAGEM_LINK_INVALIDO;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);

    if (novaSenha.length < 8) {
      setErro("A senha deve ter no mínimo 8 caracteres.");
      return;
    }
    if (novaSenha !== confirmacao) {
      setErro("As senhas não conferem.");
      return;
    }

    setEnviando(true);
    try {
      await redefinirSenha(token, novaSenha);
      localStorage.removeItem("token");
      navigate("/login", { replace: true, state: { mensagem: MENSAGEM_SENHA_ALTERADA } });
    } catch (error) {
      const mensagem = axios.isAxiosError(error) ? error.response?.data?.mensagem : undefined;
      setErro(mensagem ?? "Não foi possível trocar a senha. Tente de novo.");
    } finally {
      setEnviando(false);
    }
  };

  const classeCampo =
    "w-full border border-borda rounded-lg px-3 py-2 focus:outline-none focus:border-tinta focus:ring-2 focus:ring-tinta/30";

  return (
    <div className="min-h-screen flex items-center justify-center bg-oceano px-4 py-8">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-6">
        <div className="text-center mb-6">
          <Marca tamanho={56} className="justify-center flex-col mb-4 text-abismo" textoClassName="text-2xl" />
          <h2 className="text-xl font-semibold text-abismo">Nova senha</h2>
          <p className="text-texto-suave text-sm">Escolha a nova senha da sua conta</p>
        </div>

        {token && !linkInvalido ? (
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div>
              <label htmlFor="nova-senha" className="block text-sm text-abismo mb-1">
                Nova senha
              </label>
              <input
                id="nova-senha"
                type="password"
                autoComplete="new-password"
                placeholder="••••••••"
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                className={classeCampo}
                required
              />
              <p className="text-xs text-texto-suave mt-1">A senha deve ter no mínimo 8 caracteres.</p>
            </div>

            <div>
              <label htmlFor="confirmacao-senha" className="block text-sm text-abismo mb-1">
                Confirme a nova senha
              </label>
              <input
                id="confirmacao-senha"
                type="password"
                autoComplete="new-password"
                placeholder="••••••••"
                value={confirmacao}
                onChange={(e) => setConfirmacao(e.target.value)}
                className={classeCampo}
                required
              />
            </div>

            {erro && (
              <p role="alert" className="text-sm text-despesa">
                {erro}
              </p>
            )}

            <button
              type="submit"
              className="w-full bg-tinta text-white py-2 rounded-lg font-semibold hover:bg-tinta-escura transition disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={enviando}
            >
              {enviando ? "Salvando..." : "Salvar nova senha"}
            </button>
          </form>
        ) : (
          <div className="space-y-4 text-sm">
            <p role="alert" className="text-despesa">
              {MENSAGEM_LINK_INVALIDO}
            </p>
            <button
              type="button"
              onClick={() => navigate("/esqueci-senha")}
              className="w-full bg-tinta text-white py-2 rounded-lg font-semibold hover:bg-tinta-escura transition"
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
    </div>
  );
}
