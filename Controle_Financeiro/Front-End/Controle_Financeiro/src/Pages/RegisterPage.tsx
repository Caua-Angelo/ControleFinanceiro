import { useTitulo } from "../Utils/useTitulo";
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { BotaoGoogle } from "../Components/BotaoGoogle";
import { CampoSenha } from "../Components/CampoSenha";
import { ErroAoEnviar } from "../Components/ErroAoEnviar";
import { Marca } from "../Components/Marca";
import { TelaCentral } from "../Components/TelaCentral";
import toast from "react-hot-toast";
import { login, Register } from "../Services/AuthService";
import { problemaNoEmail } from "../Utils/email";
import { mensagemErroApi } from "../Utils/mensagemErroApi";
import { MINIMO_DA_SENHA, problemaNaSenhaNova } from "../Utils/senha";
import { contaAberta } from "../Utils/token";
import { CLASSE_CAMPO_COM_ERRO, useErrosDosCampos } from "../Utils/useErrosDosCampos";

const CAMPO = `w-full border border-borda rounded-lg px-3 py-2 focus:outline-none focus:border-tinta focus:ring-2 focus:ring-tinta/30 ${CLASSE_CAMPO_COM_ERRO}`;

export function RegisterPage() {
  useTitulo("Criar conta");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const erros = useErrosDosCampos();

  const navigate = useNavigate();
  const [jaConectado] = useState(() => contaAberta() !== null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);
    const temErro = erros.conferir([
      ["nome", !nome.trim() && "Escreva o seu nome."],
      ["email", problemaNoEmail(email)],
      ["senha", senha === "" ? "Escreva uma senha." : problemaNaSenhaNova(senha)],
    ]);
    if (temErro) return;
    setIsLoading(true);

    try {
      await Register(nome, email, senha);

      toast.success("Conta criada.");
      try {
        await login(email, senha);
      } catch {
        // A conta já existe; falta só entrar.
        navigate("/login", { state: { mensagem: "Conta criada. Entre com a sua senha." } });
        return;
      }
      navigate("/");
    } catch (error) {
      setErro(mensagemErroApi(error, "Não foi possível criar a conta. Tente de novo."));
    } finally {
      setIsLoading(false);
    }
  };

  if (jaConectado) return <Navigate to="/" replace />;

  return (
    <TelaCentral>
      <div className="w-full max-w-md bg-superficie rounded-2xl shadow-xl p-6">
        <div className="text-center mb-6">
          <Marca tamanho={56} className="justify-center flex-col mb-4 text-texto" textoClassName="text-2xl" />
          <h1 className="text-center text-texto text-xl font-semibold">Criar conta</h1>
          <p className="text-texto-suave text-sm">Crie sua conta para começar a organizar o seu dinheiro</p>
        </div>

        <form noValidate onChange={erros.aoMudar} onSubmit={handleSubmit} className="space-y-5">
          {/* Nome */}
          <div>
            <label htmlFor="nome" className="block text-sm text-texto mb-1">
              Nome
            </label>
            <input
              id="nome"
              type="text"
              autoComplete="name"
              placeholder="Nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className={CAMPO}
              {...erros.marcar("nome")}
            />
            {erros.mensagem("nome")}
          </div>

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
              autoComplete="new-password"
              placeholder="••••••••"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              aria-describedby="ajuda-senha-nova"
              className={CAMPO}
              {...erros.marcar("senha", "ajuda-senha-nova")}
            />
            {erros.mensagem("senha")}
            <p id="ajuda-senha-nova" className="text-xs text-texto-suave mt-1">No mínimo {MINIMO_DA_SENHA} caracteres.</p>
          </div>
          <ErroAoEnviar mensagem={erro} />
          <div>
            {/* Botão de registrar */}
            <button
              type="submit"
              className="botao-cheio w-full bg-tinta text-white py-2 rounded-lg font-semibold hover:bg-tinta-escura transition disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
              {isLoading ? "Criando..." : "Criar conta"}
            </button>
          </div>
          <BotaoGoogle />
          <p className="text-center text-sm text-texto-suave mt-4">
            Já tem uma conta?{" "}
            <button type="button" onClick={() => navigate("/login")} className="alvo-toque font-semibold text-tinta hover:underline">
              Entrar
            </button>
          </p>
          <p className="text-center text-sm">
            <Link to="/privacidade" className="alvo-toque font-semibold text-tinta hover:underline">
              Política de privacidade
            </Link>
          </p>
        </form>
      </div>
    </TelaCentral>
  );
}
