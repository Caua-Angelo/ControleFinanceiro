import { useTitulo } from "../Utils/useTitulo";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CampoSenha } from "../Components/CampoSenha";
import { Marca } from "../Components/Marca";
import { TelaCentral } from "../Components/TelaCentral";
import toast from "react-hot-toast";
import { login, Register } from "../Services/AuthService";
import axios from "axios";

export function RegisterPage() {
  useTitulo("Criar conta");
  const [nome, setNome] = useState("");
  const [dataNascimento, setDataNascimento] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await Register(nome, dataNascimento, email, senha);

      toast.success("Cadastro realizado com sucesso!");
      try {
        await login(email, senha);
      } catch {
        // A conta já existe; falta só entrar.
        navigate("/login", { state: { mensagem: "Conta criada. Entre com a sua senha." } });
        return;
      }
      navigate("/transacao");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.error(error.response?.data?.mensagem ?? "Erro ao realizar o cadastro");
      } else {
        toast.error("Erro ao realizar o cadastro");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <TelaCentral>
      <div className="w-full max-w-md bg-superficie rounded-2xl shadow-xl p-6">
        <div className="text-center mb-6">
          <Marca tamanho={56} className="justify-center flex-col mb-4 text-texto" textoClassName="text-2xl" />
          <h1 className="titulo-degrade mx-auto text-xl font-semibold">Registrar-se</h1>
          <p className="text-texto-suave text-sm">Crie sua conta para continuar</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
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
              className="w-full border border-borda rounded-lg px-3 py-2 focus:outline-none focus:border-tinta focus:ring-2 focus:ring-tinta/30"
              required
            />
          </div>

          {/* Data de Nascimento */}
          <div>
            <label htmlFor="data-nascimento" className="block text-sm text-texto mb-1">
              Data de Nascimento
            </label>
            <input
              id="data-nascimento"
              type="date"
              autoComplete="bday"
              placeholder="Data de Nascimento"
              value={dataNascimento}
              onChange={(e) => setDataNascimento(e.target.value)}
              max={new Date().toISOString().split("T")[0]}
              className="w-full border border-borda rounded-lg px-3 py-2 focus:outline-none focus:border-tinta focus:ring-2 focus:ring-tinta/30"
              required
            />
          </div>

          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm text-texto mb-1">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-borda rounded-lg px-3 py-2 focus:outline-none focus:border-tinta focus:ring-2 focus:ring-tinta/30"
              required
            />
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
              minLength={8}
              className="w-full border border-borda rounded-lg px-3 py-2 focus:outline-none focus:border-tinta focus:ring-2 focus:ring-tinta/30"
              required
            />
            <p className="text-xs text-texto-suave mt-1">A senha deve ter no mínimo 8 caracteres.</p>
          </div>
          <div>
            {/* Botão de registrar */}
            <button
              type="submit"
              className="botao-cheio w-full bg-tinta text-white py-2 rounded-lg font-semibold hover:bg-tinta-escura transition disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
              {isLoading ? "Registrando..." : "Registrar"}
            </button>
          </div>
          <p className="text-center text-sm text-texto-suave mt-4">
            Já possui uma conta?{" "}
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
