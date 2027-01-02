import { useState } from "react";
import { pedirRecuperacaoSenha } from "../Services/AuthService";
import { mensagemErroApi } from "../Utils/mensagemErroApi";
import { ErroAoEnviar } from "./ErroAoEnviar";
import { BOTAO_PRINCIPAL } from "./pecas";

interface CriarSenhaProps {
  email: string;
  /** Por que a senha é necessária aqui. */
  motivo: string;
}

/** Para quem criou a conta pelo Google: manda ao e-mail da conta o link que cria a primeira senha. */
export function CriarSenha({ email, motivo }: CriarSenhaProps) {
  const [situacao, setSituacao] = useState<"parado" | "enviando" | "enviado">("parado");
  const [erro, setErro] = useState<string | null>(null);

  async function aoClicar() {
    setSituacao("enviando");
    setErro(null);
    try {
      await pedirRecuperacaoSenha(email);
      setSituacao("enviado");
    } catch (falha) {
      setErro(mensagemErroApi(falha, "Não foi possível enviar o link. Tente de novo."));
      setSituacao("parado");
    }
  }

  return (
    <div className="grid gap-4 text-sm">
      <p>{motivo}</p>
      {situacao === "enviado" ? (
        <p role="status" className="wrap-anywhere rounded-lg bg-receita/10 px-3 py-2 text-receita">
          Enviamos um link para {email}. Abra-o em até 30 minutos para criar a senha.
        </p>
      ) : (
        <button type="button" onClick={() => void aoClicar()} disabled={situacao === "enviando"} className={`${BOTAO_PRINCIPAL} justify-self-start`}>
          {situacao === "enviando" ? "Enviando..." : "Criar senha"}
        </button>
      )}
      <ErroAoEnviar mensagem={erro} />
    </div>
  );
}
