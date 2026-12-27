import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Marca } from "./Marca";
import { TelaCentral } from "./TelaCentral";
import { enviarConfirmacao, logout } from "../Services/AuthService";
import { descartarRespostas } from "../Services/respostasRecentes";
import { getUsuarioLogado, type UsuarioLogadoResponse } from "../Services/UsuarioService";
import { definirEmailPendente } from "../Utils/emailPendente";
import { mensagemErroApi } from "../Utils/mensagemErroApi";

type Aviso = { tipo: "ok" | "erro"; texto: string };

/**
 * Ocupa as telas com login enquanto o e-mail da conta não é confirmado. Não fecha com X, Esc nem clique fora:
 * só some quando a API diz que o e-mail está confirmado, ou ao sair da conta.
 */
export function ModalConfirmarEmail() {
  const [email, setEmail] = useState("");
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [ocupado, setOcupado] = useState<"enviando" | "conferindo" | null>(null);
  const consulta = useRef<Promise<UsuarioLogadoResponse> | null>(null);
  const painel = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  /** Devolve se o e-mail já foi confirmado. Consultas ao mesmo tempo (volta à aba e clique) viram uma só. */
  const conferir = useCallback(async () => {
    if (!consulta.current) {
      // O e-mail é confirmado em outra aba ou aparelho, então vale só a resposta de agora.
      descartarRespostas();
      consulta.current = getUsuarioLogado().finally(() => {
        consulta.current = null;
      });
    }
    const usuario = await consulta.current;
    setEmail(usuario.email);
    if (usuario.emailConfirmado) definirEmailPendente(false);
    return usuario.emailConfirmado;
  }, []);

  useEffect(() => {
    painel.current?.focus();

    // O link costuma abrir em outra aba ou no celular. Se a consulta falhar, resta o botão "Já confirmei".
    const conferirEmSilencio = () => {
      if (document.visibilityState === "visible") conferir().catch(() => {});
    };
    conferirEmSilencio();
    window.addEventListener("focus", conferirEmSilencio);
    document.addEventListener("visibilitychange", conferirEmSilencio);
    return () => {
      window.removeEventListener("focus", conferirEmSilencio);
      document.removeEventListener("visibilitychange", conferirEmSilencio);
    };
  }, [conferir]);

  async function aoEnviar() {
    setOcupado("enviando");
    setAviso(null);
    try {
      await enviarConfirmacao();
      setAviso({ tipo: "ok", texto: "Link enviado. Ele vale por 24 horas." });
    } catch (erro) {
      setAviso({ tipo: "erro", texto: mensagemErroApi(erro, "Não conseguimos enviar o link agora. Tente de novo mais tarde.") });
    } finally {
      setOcupado(null);
    }
  }

  async function aoConferir() {
    setOcupado("conferindo");
    setAviso(null);
    try {
      if (!(await conferir())) {
        setAviso({ tipo: "erro", texto: "Seu e-mail ainda não foi confirmado. Abra o link e clique em “Confirmar e-mail”." });
      }
    } catch (erro) {
      setAviso({ tipo: "erro", texto: mensagemErroApi(erro, "Não conseguimos ver agora se o e-mail foi confirmado. Tente de novo.") });
    } finally {
      setOcupado(null);
    }
  }

  function aoSair() {
    logout();
    navigate("/login");
  }

  return (
    <TelaCentral>
      <div
        ref={painel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-confirmar-email"
        className="w-full max-w-md rounded-2xl bg-superficie p-6 shadow-xl outline-none"
      >
        <div className="mb-6 text-center">
          <Marca tamanho={56} className="justify-center flex-col mb-4 text-texto" textoClassName="text-2xl" />
          <h1 id="titulo-confirmar-email" className="titulo-degrade mx-auto text-xl font-semibold">
            Confirme seu e-mail
          </h1>
          <p className="text-sm text-texto-suave">Para usar o Octapod, confirme que este e-mail é seu:</p>
          <p className="mt-2 min-h-6 font-semibold wrap-anywhere text-texto">{email}</p>
        </div>

        <p className="mb-5 text-sm text-texto">
          Abra o link que você recebeu e clique em “Confirmar e-mail”. Se ele não chegou, olhe a caixa de spam ou peça outro.
        </p>

        {aviso && (
          <p
            role={aviso.tipo === "ok" ? "status" : "alert"}
            className={`mb-4 rounded-lg px-3 py-2 text-sm ${aviso.tipo === "ok" ? "bg-receita/10 text-receita" : "bg-despesa/10 text-despesa"}`}
          >
            {aviso.texto}
          </p>
        )}

        <div className="space-y-3">
          <button
            type="button"
            onClick={aoEnviar}
            disabled={ocupado !== null}
            className="botao-cheio w-full rounded-lg bg-tinta py-2 font-semibold text-white transition hover:bg-tinta-escura disabled:cursor-not-allowed disabled:opacity-50"
          >
            {ocupado === "enviando" ? "Enviando..." : "Enviar outro link"}
          </button>
          <button
            type="button"
            onClick={aoConferir}
            disabled={ocupado !== null}
            className="botao-contorno w-full rounded-lg border border-tinta py-2 font-semibold text-tinta transition hover:bg-tinta/10 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {ocupado === "conferindo" ? "Conferindo..." : "Já confirmei"}
          </button>
        </div>

        <p className="mt-4 text-center text-sm">
          <button type="button" onClick={aoSair} className="alvo-toque font-semibold text-tinta hover:underline">
            Sair
          </button>
        </p>
      </div>
    </TelaCentral>
  );
}
