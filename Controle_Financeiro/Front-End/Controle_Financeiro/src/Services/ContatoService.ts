import { api } from "./ApiService";

export interface MensagemDeContato {
  nome: string;
  email: string;
  assunto: "duvida" | "problema" | "sugestao" | "conta";
  mensagem: string;
}

/** Funciona sem login. A API manda a mensagem por e-mail e não a guarda. */
export async function enviarContato(contato: MensagemDeContato): Promise<void> {
  await api.post("/contato", contato);
}
