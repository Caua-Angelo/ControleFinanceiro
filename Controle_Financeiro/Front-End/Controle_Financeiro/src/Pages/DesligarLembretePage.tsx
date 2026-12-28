import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Marca } from "../Components/Marca";
import { TelaCentral } from "../Components/TelaCentral";
import { desligarLembretePeloLink } from "../Services/UsuarioService";
import { lerTokenDaUrl, limparTokenDaUrl } from "../Utils/tokenDaUrl";
import { mensagemErroApi } from "../Utils/mensagemErroApi";
import { useTitulo } from "../Utils/useTitulo";

const MENSAGEM_LINK_INVALIDO = "Este link não vale. Para desligar o lembrete, entre no site e use o Perfil.";

type Situacao = "aguardando" | "enviando" | "desligado" | "invalido";

/** Aberta pelo link do e-mail de lembrete, sem login. O código só serve para desligar o lembrete. */
export function DesligarLembretePage() {
  useTitulo("Desligar o lembrete");
  const [codigo] = useState(lerTokenDaUrl);
  const [situacao, setSituacao] = useState<Situacao>(codigo ? "aguardando" : "invalido");
  const [erro, setErro] = useState<string | null>(codigo ? null : MENSAGEM_LINK_INVALIDO);
  const navigate = useNavigate();

  useEffect(limparTokenDaUrl, []);

  // Só desliga com o clique: filtros de e-mail abrem links sozinhos.
  async function aoDesligar() {
    setSituacao("enviando");
    setErro(null);
    try {
      await desligarLembretePeloLink(codigo);
      setSituacao("desligado");
    } catch (error) {
      const linkRecusado = axios.isAxiosError(error) && error.response?.status === 400;
      setSituacao(linkRecusado ? "invalido" : "aguardando");
      setErro(linkRecusado ? MENSAGEM_LINK_INVALIDO : mensagemErroApi(error, "Não foi possível desligar agora. Tente de novo."));
    }
  }

  const terminou = situacao === "desligado" || situacao === "invalido";

  return (
    <TelaCentral>
      <div className="w-full max-w-md bg-superficie rounded-2xl shadow-xl p-6">
        <div className="text-center mb-6">
          <Marca tamanho={56} className="justify-center flex-col mb-4 text-texto" textoClassName="text-2xl" />
          <h1 className="titulo-degrade mx-auto text-xl font-semibold">Lembrete da fatura</h1>
          {!terminou && (
            <p className="text-texto-suave text-sm">Você deixa de receber o e-mail que avisa 3 dias antes de pagar a fatura.</p>
          )}
        </div>

        {situacao === "desligado" && (
          <p role="status" className="mb-4 rounded-lg bg-receita/10 px-3 py-2 text-sm text-receita">
            Lembrete desligado. Para ligar de novo, use o Perfil, na parte Cartões.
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
          onClick={terminou ? () => navigate("/") : aoDesligar}
          disabled={situacao === "enviando"}
          className="botao-cheio w-full bg-tinta text-white py-2 rounded-lg font-semibold hover:bg-tinta-escura transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {terminou ? "Ir para o Octapod" : situacao === "enviando" ? "Desligando..." : "Desligar"}
        </button>
      </div>
    </TelaCentral>
  );
}
