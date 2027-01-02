import { useTitulo } from "../Utils/useTitulo";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { Marca } from "../Components/Marca";
import { TelaCentral } from "../Components/TelaCentral";
import { loginGoogle } from "../Services/AuthService";
import { esquecerIdaAoGoogle, lerVoltaDoGoogle } from "../Utils/loginGoogle";
import { mensagemErroApi } from "../Utils/mensagemErroApi";
import { lerTelaDepoisDoLogin } from "../Utils/telaDepoisDoLogin";

function motivoDaFalha(erro: unknown): string {
  const status = axios.isAxiosError(erro) ? erro.response?.status : undefined;
  if (status === undefined || status >= 500) return "O Octapod não respondeu. Tente de novo em alguns minutos.";
  return mensagemErroApi(erro, "Não foi possível entrar pelo Google. Tente de novo ou use a sua senha.");
}

/** Para onde o Google devolve a pessoa. Troca o código pelo login e sai da frente. */
export function EntrarGooglePage() {
  useTitulo("Entrar");
  const { search } = useLocation();
  const [volta] = useState(() => lerVoltaDoGoogle(search));
  // O login limpa o que o navegador guardava, então a tela de antes é lida primeiro.
  const [guardada] = useState(lerTelaDepoisDoLogin);
  const navigate = useNavigate();
  const enviou = useRef(false);

  useEffect(() => {
    // O código só vale uma vez.
    if (enviou.current) return;
    enviou.current = true;
    esquecerIdaAoGoogle();

    if (!volta) {
      navigate("/login", { replace: true });
      return;
    }
    loginGoogle(volta).then(
      () => navigate(guardada?.caminho ?? "/", { replace: true }),
      (erro: unknown) => navigate("/login", { replace: true, state: { aviso: motivoDaFalha(erro) } }),
    );
  }, [volta, guardada, navigate]);

  return (
    <TelaCentral>
      <div className="w-full max-w-md bg-superficie rounded-2xl shadow-xl p-6 text-center">
        <Marca tamanho={56} className="justify-center flex-col mb-4 text-texto" textoClassName="text-2xl" />
        <h1 className="text-center text-texto text-xl font-semibold">Entrando pelo Google</h1>
        <p role="status" className="text-sm text-texto-suave">
          Só um instante.
        </p>
      </div>
    </TelaCentral>
  );
}
