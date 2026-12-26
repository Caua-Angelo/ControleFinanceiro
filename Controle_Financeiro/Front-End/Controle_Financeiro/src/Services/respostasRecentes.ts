import { contaAberta } from "../Utils/token";

// Respostas da API com menos de 1 minuto, para trocar de tela sem buscar tudo de novo. Ficam só na memória da página.

export const PRAZO_DA_RESPOSTA = 60_000;

interface Resposta {
  conta: string;
  dados: Promise<unknown>;
  /** Quando chegou, em milissegundos, ou nulo enquanto a API não responde. */
  chegouEm: number | null;
}

const respostas = new Map<string, Resposta>();
const horas = new WeakMap<object, number>();

function lerRecente(rota: string): Resposta | null {
  const resposta = respostas.get(rota);
  if (!resposta || resposta.conta !== contaAberta()) return null;
  return resposta.chegouEm === null || Date.now() - resposta.chegouEm < PRAZO_DA_RESPOSTA ? resposta : null;
}

/** Reaproveita a resposta da rota se ela for recente, ou busca. Quem recebe os dados não pode alterá-los: outra tela usa os mesmos. */
export function reaproveitar<T>(rota: string, buscar: () => Promise<T>): Promise<T> {
  const recente = lerRecente(rota);
  if (recente) return recente.dados as Promise<T>;

  const conta = contaAberta();
  if (!conta) return buscar();

  const resposta: Resposta = { conta, chegouEm: null, dados: Promise.resolve() };
  const dados = buscar().then(
    (recebidos) => {
      resposta.chegouEm = Date.now();
      if (typeof recebidos === "object" && recebidos !== null) horas.set(recebidos, resposta.chegouEm);
      return recebidos;
    },
    (erro) => {
      // Uma falha não fica guardada: a próxima tela tenta de novo.
      if (respostas.get(rota) === resposta) respostas.delete(rota);
      throw erro;
    },
  );
  resposta.dados = dados;
  respostas.set(rota, resposta);
  return dados;
}

/** Esquece tudo, inclusive as buscas em andamento: quem já espera por elas recebe a resposta, mas ninguém mais. */
export function descartarRespostas() {
  respostas.clear();
}

/** Diz se todas as rotas já têm uma resposta recente, que chega sem consultar a API. */
export function temRespostaRecente(...rotas: string[]): boolean {
  return rotas.every((rota) => typeof lerRecente(rota)?.chegouEm === "number");
}

/** Quando os dados chegaram da API. Se vieram em horas diferentes, a mais antiga. */
export function horaDosDados(...partes: object[]): number {
  return Math.min(...partes.map((parte) => horas.get(parte) ?? Date.now()));
}
