import toast from "react-hot-toast";
import logoDoGoogle from "../assets/google.svg";
import { clienteDoGoogle, prepararIdaAoGoogle } from "../Utils/loginGoogle";

interface BotaoGoogleProps {
  manterConectado?: boolean;
  /** Troca de página. Os testes usam outra, porque o jsdom não navega. */
  irPara?: (endereco: string) => void;
}

/** "ou" e o botão do Google, com as cores e o texto que o Google exige. Some quando o Google não está configurado. */
export function BotaoGoogle({ manterConectado = false, irPara = (endereco) => window.location.assign(endereco) }: BotaoGoogleProps) {
  const cliente = clienteDoGoogle();
  if (!cliente) return null;

  async function aoClicar(id: string) {
    try {
      irPara(await prepararIdaAoGoogle(id, manterConectado));
    } catch {
      toast.error("Não foi possível abrir o Google. Entre com a sua senha.");
    }
  }

  return (
    <>
      <div className="flex items-center gap-3 text-sm text-texto-suave">
        <span className="h-px flex-1 bg-borda" />
        ou
        <span className="h-px flex-1 bg-borda" />
      </div>
      <button
        type="button"
        onClick={() => void aoClicar(cliente)}
        className="botao-google flex w-full items-center justify-center gap-2.5 rounded-lg border py-2 font-semibold transition hover:brightness-95"
      >
        <img src={logoDoGoogle} alt="" width={20} height={20} />
        Continuar com o Google
      </button>
    </>
  );
}
