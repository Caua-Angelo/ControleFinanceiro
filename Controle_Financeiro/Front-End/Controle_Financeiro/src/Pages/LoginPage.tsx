import { useTitulo } from "../Utils/useTitulo";
import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { BotaoGoogle } from "../Components/BotaoGoogle";
import { CampoSenha } from "../Components/CampoSenha";
import { ErroAoEnviar } from "../Components/ErroAoEnviar";
import { Marca } from "../Components/Marca";
import { TelaCentral } from "../Components/TelaCentral";
import { login } from "../Services/AuthService";
import { lerTelaDepoisDoLogin } from "../Utils/telaDepoisDoLogin";
import { contaAberta } from "../Utils/token";
import axios from "axios";
import { problemaNoEmail } from "../Utils/email";
import { mensagemErroApi } from "../Utils/mensagemErroApi";
import { CLASSE_CAMPO_COM_ERRO, useErrosDosCampos } from "../Utils/useErrosDosCampos";

const CAMPO = `w-full border border-borda rounded-lg px-3 py-2 focus:outline-none focus:border-tinta focus:ring-2 focus:ring-tinta/30 ${CLASSE_CAMPO_COM_ERRO}`;

function motivoDaFalha(erro: unknown): string {
  const status = axios.isAxiosError(erro) ? erro.response?.status : undefined;
  if (status === 429) return "Muitas tentativas. Tente de novo em alguns minutos.";
  // Sem resposta ou com erro interno, a senha pode estar certa.
  if (status === undefined || status >= 500) return "O Octapod não respondeu. Tente de novo em alguns minutos.";
  // Conta bloqueada: a senha estava certa, e a API diz o que fazer.
  if (status === 403) return mensagemErroApi(erro, "Esta conta não pode entrar.");
  return "E-mail ou senha incorretos.";
}

export function LoginPage() {
  useTitulo("Entrar");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [manterConectado, setManterConectado] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const erros = useErrosDosCampos();

  const navigate = useNavigate();
  const location = useLocation();
  const { mensagem, aviso } = (location.state as { mensagem?: string; aviso?: string } | null) ?? {};
  const [guardada] = useState(lerTelaDepoisDoLogin);
  // Vale só o que a página achou ao abrir: depois do login o token já existe e quem decide a tela é o handleSubmit.
  const [jaConectado] = useState(() => contaAberta() !== null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);
    const temErro = erros.conferir([
      ["email", problemaNoEmail(email)],
      ["senha", password === "" && "Escreva a senha."],
    ]);
    if (temErro) return;
    setIsLoading(true);

    try {
      await login(email, password, manterConectado);
      navigate(guardada?.caminho ?? "/");
    } catch (error) {
      setErro(motivoDaFalha(error));
    } finally {
      setIsLoading(false);
    }
  };

  if (jaConectado) return <Navigate to="/" replace />;

  return (
    <TelaCentral
      tentaculos="esquerda"
      apresentacao={
        <div className="text-white">
          {/* Não é parágrafo: com letra grande, o WAVE o confunde com um título. */}
          <div className="text-4xl font-bold leading-[1.08] tracking-tight xl:text-[54px]">
            Todo o seu dinheiro,
            <br />
            um mês de cada vez.
          </div>
          <p className="mt-5 max-w-md text-lg">Contas, cartões, metas e investimentos no mesmo calendário.</p>
        </div>
      }
    >
      <div className="w-full max-w-md bg-superficie rounded-2xl shadow-xl p-6">
        <div className="text-center mb-6">
          <Marca tamanho={56} className="justify-center flex-col mb-4 text-texto" textoClassName="text-2xl" />
          <h1 className="text-center text-texto text-xl font-semibold">Que bom te ver de novo</h1>
          <p className="text-texto-suave text-sm">Entre para ver como está o seu mês.</p>
        </div>

        {mensagem && (
          <p role="status" className="mb-4 rounded-lg bg-receita/10 px-3 py-2 text-sm text-receita">
            {mensagem}
          </p>
        )}

        {aviso && (
          <p role="alert" className="mb-4 rounded-lg bg-aviso-fundo px-3 py-2 text-sm text-aviso">
            {aviso}
          </p>
        )}

        {!mensagem && !aviso && guardada?.loginTerminou && (
          <p role="status" className="mb-4 rounded-lg bg-aviso-fundo px-3 py-2 text-sm text-aviso">
            Por segurança, seu acesso expirou. Entre de novo para continuar.
          </p>
        )}

        <form noValidate onChange={erros.aoMudar} onSubmit={handleSubmit} className="space-y-5">
          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm text-texto mb-1">
              E-mail
            </label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              placeholder="E-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={CAMPO}
              {...erros.marcar("email")}
            />
            {erros.mensagem("email")}
          </div>

          {/* Senha */}
          <div>
            <label htmlFor="senha" className="block text-sm text-texto mb-1">
              Senha
            </label>
            <CampoSenha
              id="senha"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={CAMPO}
              {...erros.marcar("senha")}
            />
            {erros.mensagem("senha")}
            <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <label className="alvo-toque flex cursor-pointer items-center gap-2 text-sm text-texto">
                <input
                  type="checkbox"
                  checked={manterConectado}
                  onChange={(e) => setManterConectado(e.target.checked)}
                  className="h-5 w-5 shrink-0 accent-tinta"
                />
                Manter conectado por 30 dias
              </label>
              <button
                type="button"
                onClick={() => navigate("/esqueci-senha")}
                className="alvo-toque min-h-6 text-sm font-semibold text-tinta hover:underline"
              >
                Esqueci minha senha
              </button>
            </div>
          </div>

          <ErroAoEnviar mensagem={erro} />
          {/* Botão */}
          <button type="submit" className="botao-cheio w-full bg-tinta text-white py-2 rounded-lg font-semibold hover:bg-tinta-escura transition" disabled={isLoading}>
            {isLoading ? "Entrando..." : "Entrar"}
          </button>
          <BotaoGoogle manterConectado={manterConectado} />
          <div>
            {/* Botão de entrar */}
            <button
              type="button"
              className="botao-contorno w-full border border-tinta text-tinta py-2 rounded-lg font-semibold hover:bg-tinta/10 transition"
              onClick={() => navigate("/register")}
              disabled={isLoading}
            >
              {"Criar conta"}
            </button>
          </div>
          <Link
            to="/conheca"
            className="botao-contorno block w-full rounded-lg border border-borda py-2 text-center font-semibold text-texto transition hover:bg-espuma"
          >
            Conheça o Octapod
          </Link>
          <p className="flex flex-wrap justify-center gap-x-5 text-sm">
            <Link to="/contato" className="alvo-toque font-semibold text-tinta hover:underline">
              Contato
            </Link>
            <Link to="/privacidade" className="alvo-toque font-semibold text-tinta hover:underline">
              Política de privacidade
            </Link>
          </p>
        </form>
      </div>
    </TelaCentral>
  );
}
