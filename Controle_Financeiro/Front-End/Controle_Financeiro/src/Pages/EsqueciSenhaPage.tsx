import { useTitulo } from "../Utils/useTitulo";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ErroAoEnviar } from "../Components/ErroAoEnviar";
import { Marca } from "../Components/Marca";
import { TelaCentral } from "../Components/TelaCentral";
import { pedirRecuperacaoSenha } from "../Services/AuthService";
import { problemaNoEmail } from "../Utils/email";
import { mensagemErroApi } from "../Utils/mensagemErroApi";
import { CLASSE_CAMPO_COM_ERRO, useErrosDosCampos } from "../Utils/useErrosDosCampos";

const MENSAGEM_NEUTRA = "Se o e-mail estiver cadastrado, você vai receber um link para criar uma nova senha.";

export function EsqueciSenhaPage() {
  useTitulo("Esqueci minha senha");
  const [email, setEmail] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const erros = useErrosDosCampos();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);
    if (erros.conferir([["email-recuperacao", problemaNoEmail(email)]])) return;

    setEnviando(true);
    try {
      const mensagem = await pedirRecuperacaoSenha(email.trim());
      setEnviado(mensagem || MENSAGEM_NEUTRA);
    } catch (error) {
      setErro(mensagemErroApi(error, "Não foi possível enviar o pedido. Tente de novo."));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <TelaCentral>
      <div className="w-full max-w-md bg-superficie rounded-2xl shadow-xl p-6">
        <div className="text-center mb-6">
          <Marca tamanho={56} className="justify-center flex-col mb-4 text-texto" textoClassName="text-2xl" />
          <h1 className="text-center text-texto text-xl font-semibold">Esqueci minha senha</h1>
          <p className="text-texto-suave text-sm">Informe o e-mail da sua conta para receber um link de nova senha</p>
        </div>

        {enviado ? (
          <div role="status" className="space-y-3 text-sm text-texto">
            <p>{enviado}</p>
            <p className="text-texto-suave">O link vale por 30 minutos. Se não chegar em alguns minutos, olhe a caixa de spam.</p>
          </div>
        ) : (
          <form noValidate onChange={erros.aoMudar} onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="email-recuperacao" className="block text-sm text-texto mb-1">
                E-mail
              </label>
              <input
                id="email-recuperacao"
                type="email"
                placeholder="E-mail"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full border border-borda rounded-lg px-3 py-2 focus:outline-none focus:border-tinta focus:ring-2 focus:ring-tinta/30 ${CLASSE_CAMPO_COM_ERRO}`}
                {...erros.marcar("email-recuperacao")}
              />
              {erros.mensagem("email-recuperacao")}
            </div>

            <ErroAoEnviar mensagem={erro} />

            <button
              type="submit"
              className="botao-cheio w-full bg-tinta text-white py-2 rounded-lg font-semibold hover:bg-tinta-escura transition disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={enviando}
            >
              {enviando ? "Enviando..." : "Enviar link"}
            </button>
          </form>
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
