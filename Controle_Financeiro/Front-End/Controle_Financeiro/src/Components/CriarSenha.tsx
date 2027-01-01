import { useState } from "react";
import { pedirRecuperacaoSenha } from "../Services/AuthService";
import { mensagemErroApi } from "../Utils/mensagemErroApi";

interface CriarSenhaProps {
  email: string;
  classeBotao: string;
  /** Por que a senha é necessária aqui. */
  motivo: string;
}

/** Para quem criou a conta pelo Google: manda ao e-mail da conta o link que cria a primeira senha. */
export function CriarSenha({ email, classeBotao, motivo }: CriarSenhaProps) {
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
        <button type="button" onClick={() => void aoClicar()} disabled={situacao === "enviando"} className={classeBotao}>
          {situacao === "enviando" ? "Enviando..." : "Criar senha"}
        </button>
      )}
      {erro && (
        <p role="alert" className="rounded-lg bg-despesa/10 px-3 py-2 text-despesa">
          {erro}
        </p>
      )}
    </div>
  );
}
