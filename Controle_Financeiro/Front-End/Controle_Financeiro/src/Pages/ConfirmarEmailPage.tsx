import { useTitulo } from "../Utils/useTitulo";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { Marca } from "../Components/Marca";
import { TelaCentral } from "../Components/TelaCentral";
import { confirmarEmail, logout } from "../Services/AuthService";
import { lerTokenDaUrl, limparTokenDaUrl } from "../Utils/tokenDaUrl";
import { mensagemErroApi } from "../Utils/mensagemErroApi";

const MENSAGEM_LINK_INVALIDO = "Este link não vale mais: ele venceu ou já foi usado. Entre na sua conta para pedir outro.";

type Situacao = "aguardando" | "enviando" | "confirmado" | "invalido";

export function ConfirmarEmailPage() {
  useTitulo("Confirmar e-mail");
  const [token] = useState(lerTokenDaUrl);
  const [params] = useSearchParams();
  const ehTroca = params.get("troca") === "1";
  const [situacao, setSituacao] = useState<Situacao>(token ? "aguardando" : "invalido");
  const [erro, setErro] = useState<string | null>(token ? null : MENSAGEM_LINK_INVALIDO);
  const navigate = useNavigate();

  useEffect(limparTokenDaUrl, []);

  // Só confirma com o clique: filtros de e-mail abrem links sozinhos.
  async function aoConfirmar() {
    setSituacao("enviando");
    setErro(null);
    try {
      await confirmarEmail(token);
      // A troca encerra as sessões: sem isto, este navegador ainda tentaria usar a antiga.
      if (ehTroca) logout();
      setSituacao("confirmado");
    } catch (error) {
      const linkRecusado = axios.isAxiosError(error) && error.response?.status === 400;
      setSituacao(linkRecusado ? "invalido" : "aguardando");
      setErro(mensagemErroApi(error, linkRecusado ? MENSAGEM_LINK_INVALIDO : "Não foi possível confirmar agora. Tente de novo."));
    }
  }

  const terminou = situacao === "confirmado" || situacao === "invalido";

  return (
    <TelaCentral>
      <div className="w-full max-w-md bg-superficie rounded-2xl shadow-xl p-6">
        <div className="text-center mb-6">
          <Marca tamanho={56} className="justify-center flex-col mb-4 text-texto" textoClassName="text-2xl" />
          <h1 className="text-center text-texto text-xl font-semibold">Confirmar e-mail</h1>
          {!terminou && <p className="text-texto-suave text-sm">{ehTroca ? "Falta só um clique para trocar o e-mail da sua conta" : "Falta só um clique para usar o Octapod"}</p>}
        </div>

        {situacao === "confirmado" && (
          <p role="status" className="mb-4 rounded-lg bg-receita/10 px-3 py-2 text-sm text-receita">
            {ehTroca ? "E-mail trocado. Entre com o e-mail novo e a mesma senha." : "E-mail confirmado."}
          </p>
        )}
        {erro && (
          <p role="alert" className="mb-4 text-sm text-despesa">
            {erro}
          </p>
        )}

        {/* Sem login, "/" leva para a tela de login. */}
        <button
          type="button"
          onClick={terminou ? () => navigate("/") : aoConfirmar}
          disabled={situacao === "enviando"}
          className="botao-cheio w-full bg-tinta text-white py-2 rounded-lg font-semibold hover:bg-tinta-escura transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {terminou ? "Entrar no Octapod" : situacao === "enviando" ? "Confirmando..." : "Confirmar e-mail"}
        </button>
      </div>
    </TelaCentral>
  );
}
