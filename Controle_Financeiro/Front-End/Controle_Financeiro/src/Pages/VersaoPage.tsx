import { useTitulo } from "../Utils/useTitulo";
import { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { Marca } from "../Components/Marca";
import { TelaCentral } from "../Components/TelaCentral";
import {
  buscarCommitDaApi,
  buscarCommitDoSite,
  buscarMudanca,
  PASTA_API,
  PASTA_SITE,
  temMudancaPendente,
  type Mudanca,
} from "../Services/VersaoService";
import { NaoEncontradaPage } from "./NaoEncontradaPage";

const INTERVALO_MS = 15_000;
// Uma publicação normal leva poucos minutos. Depois disso, é mais provável que tenha falhado.
const PRAZO_DA_PUBLICACAO_MS = 15 * 60_000;

type Situacao = "atualizado" | "atualizando" | "atrasado" | "desconhecido";

interface Parte {
  commit: string | null;
  mudanca: Mudanca | null;
  situacao: Situacao;
}

type Estado =
  | { tipo: "carregando" }
  | { tipo: "naoEncontrada" }
  | { tipo: "erro" }
  | { tipo: "pronto"; main: Mudanca | null; site: Parte; api: Parte };

const ETIQUETAS: Record<Situacao, { texto: string; classe: string }> = {
  atualizado: { texto: "Atualizado", classe: "bg-receita/10 text-receita" },
  atualizando: { texto: "Atualizando", classe: "bg-tinta/10 text-tinta-escura" },
  atrasado: { texto: "Desatualizado", classe: "bg-despesa/10 text-despesa" },
  desconhecido: { texto: "Não conferido", classe: "bg-espuma text-texto-suave" },
};

function formatarData(data: string): string {
  const quando = new Date(data);
  const dia = quando.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
  const hora = quando.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  return `${dia} às ${hora}`;
}

async function conferirParte(commit: string | null, main: Mudanca | null, pasta: string): Promise<Parte> {
  if (!commit) return { commit, mudanca: null, situacao: "desconhecido" };

  const [mudanca, pendente] = await Promise.all([
    commit === main?.commit ? main : buscarMudanca(commit).catch(() => null),
    main ? temMudancaPendente(commit, main.commit, pasta).catch(() => null) : null,
  ]);
  const situacao = pendente === null ? "desconhecido" : pendente ? "atualizando" : "atualizado";
  return { commit, mudanca, situacao };
}

/** Troca "atualizando" por "atrasado" quando a última mudança da main já passou do prazo. */
function aplicarPrazo(parte: Parte, main: Mudanca | null, agora: number): Parte {
  const passouDoPrazo = main !== null && agora - new Date(main.data).getTime() > PRAZO_DA_PUBLICACAO_MS;
  return parte.situacao === "atualizando" && passouDoPrazo ? { ...parte, situacao: "atrasado" } : parte;
}

function resumir(site: Parte, api: Parte): { titulo: string; texto: string; classe: string } {
  const falhas = [site.situacao === "atrasado" && "Vercel", api.situacao === "atrasado" && "Render"].filter(Boolean);
  if (falhas.length > 0)
    return {
      titulo: falhas.length === 2 ? "O site e a API estão desatualizados" : falhas[0] === "Render" ? "A API está desatualizada" : "O site está desatualizado",
      texto: `A publicação pode ter falhado. Veja os deploys no painel: ${falhas.join(" e ")}.`,
      classe: "bg-despesa/10 text-despesa",
    };

  const siteAtrasado = site.situacao === "atualizando";
  const apiAtrasada = api.situacao === "atualizando";
  const emAndamento = "bg-tinta/10 text-tinta-escura";
  const espera = "Esta página confere de novo a cada 15 segundos.";

  if (siteAtrasado && apiAtrasada)
    return { titulo: "O site e a API ainda não atualizaram", texto: `A Vercel e o Render devem estar publicando. ${espera}`, classe: emAndamento };
  if (apiAtrasada) return { titulo: "A API ainda não atualizou", texto: `O Render deve estar publicando. ${espera}`, classe: emAndamento };
  if (siteAtrasado) return { titulo: "O site ainda não atualizou", texto: `A Vercel deve estar publicando. ${espera}`, classe: emAndamento };
  if (site.situacao === "atualizado" && api.situacao === "atualizado")
    return { titulo: "Tudo em produção", texto: "O site e a API estão com a última mudança da main.", classe: "bg-receita/10 text-receita" };
  return {
    titulo: "Não deu para conferir tudo",
    texto: "Falta a versão publicada, ou o GitHub não respondeu. Tente de novo em alguns minutos.",
    classe: "bg-espuma text-texto-suave",
  };
}

function DetalheMudanca({ mudanca, commit }: { mudanca: Mudanca | null; commit: string | null }) {
  if (!mudanca) return <p className="mt-1 text-sm text-texto-suave">{commit ? `Commit ${commit.slice(0, 7)}` : "Versão não informada"}</p>;

  return (
    <>
      <p className="mt-1 text-sm text-texto">{mudanca.titulo}</p>
      <p className="text-sm text-texto-suave">
        {mudanca.pr ? `PR ${mudanca.pr}` : `Commit ${mudanca.commit.slice(0, 7)}`}, {formatarData(mudanca.data)}
      </p>
    </>
  );
}

function LinhaParte({ nome, parte }: { nome: string; parte: Parte }) {
  const etiqueta = ETIQUETAS[parte.situacao];
  return (
    <li aria-label={nome} className="border-b border-borda py-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-semibold text-texto">{nome}</h2>
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${etiqueta.classe}`}>{etiqueta.texto}</span>
      </div>
      <DetalheMudanca mudanca={parte.mudanca} commit={parte.commit} />
    </li>
  );
}

export function VersaoPage() {
  useTitulo("Versão");
  const [estado, setEstado] = useState<Estado>({ tipo: "carregando" });
  const [conferindo, setConferindo] = useState(false);
  const main = useRef<Mudanca | null>(null);
  const partes = useRef(new Map<string, Parte>());

  // O GitHub aceita poucas consultas por hora sem login. Por isso a main só é lida
  // ao abrir e no botão, e a comparação só se repete quando a versão publicada muda.
  const conferir = useCallback(async (lerMain: boolean) => {
    try {
      const commitApi = await buscarCommitDaApi();
      if (lerMain) {
        main.current = await buscarMudanca("main").catch(() => null);
        partes.current.clear();
      }

      const lerParte = async (nome: string, commit: string | null, pasta: string) => {
        const chave = `${nome}:${commit}`;
        const parte = partes.current.get(chave) ?? (await conferirParte(commit, main.current, pasta));
        partes.current.set(chave, parte);
        return parte;
      };
      const [site, api] = await Promise.all([
        buscarCommitDoSite().then((commit) => lerParte("site", commit, PASTA_SITE)),
        lerParte("api", commitApi, PASTA_API),
      ]);
      const agora = Date.now();
      setEstado({
        tipo: "pronto",
        main: main.current,
        site: aplicarPrazo(site, main.current, agora),
        api: aplicarPrazo(api, main.current, agora),
      });
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) setEstado({ tipo: "naoEncontrada" });
      // Durante a publicação a API pode ficar fora do ar por instantes: mantém o que já estava na tela.
      else setEstado((atual) => (atual.tipo === "pronto" ? { ...atual } : { tipo: "erro" }));
    }
  }, []);

  useEffect(() => {
    void conferir(true);
  }, [conferir]);

  const faltaPublicar = estado.tipo === "pronto" && [estado.site, estado.api].some((parte) => ["atualizando", "atrasado"].includes(parte.situacao));

  // "estado" muda a cada conferência, então cada resposta agenda a próxima.
  useEffect(() => {
    if (!faltaPublicar) return;
    const espera = setTimeout(() => void conferir(false), INTERVALO_MS);
    return () => clearTimeout(espera);
  }, [estado, faltaPublicar, conferir]);

  const conferirAgora = async () => {
    setConferindo(true);
    await conferir(true);
    setConferindo(false);
  };

  if (estado.tipo === "naoEncontrada") return <NaoEncontradaPage />;

  const resumo = estado.tipo === "pronto" ? resumir(estado.site, estado.api) : null;

  return (
    <TelaCentral>
      <div className="w-full max-w-md bg-superficie rounded-2xl shadow-xl p-6">
        <Link
          to="/"
          aria-label="Voltar para a Visão geral"
          title="Voltar para a Visão geral"
          className="inline-block rounded-lg transition hover:opacity-80 focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta/20"
        >
          <Marca tamanho={34} className="text-texto" textoClassName="text-lg" />
        </Link>

        {estado.tipo === "carregando" && (
          <p role="status" className="mt-5 text-sm text-texto-suave">
            Carregando...
          </p>
        )}

        {estado.tipo === "erro" && (
          <p role="alert" className="mt-5 text-sm text-despesa">
            Não foi possível carregar a página. Tente de novo.
          </p>
        )}

        {estado.tipo === "pronto" && resumo && (
          <>
            <h1 className="titulo-degrade mt-5 text-xl font-semibold">Versão em produção</h1>
            <div role="status" className={`mt-4 rounded-lg px-3 py-3 text-sm ${resumo.classe}`}>
              <p className="font-semibold">{resumo.titulo}</p>
              <p className="text-texto">{resumo.texto}</p>
            </div>
            <ul className="mt-2">
              <LinhaParte nome="Site" parte={estado.site} />
              <LinhaParte nome="API" parte={estado.api} />
            </ul>
            <div className="py-4">
              <h2 className="text-sm text-texto-suave">Última mudança na main</h2>
              {estado.main ? (
                <DetalheMudanca mudanca={estado.main} commit={null} />
              ) : (
                <p className="mt-1 text-sm text-texto-suave">O GitHub não respondeu.</p>
              )}
            </div>
          </>
        )}

        {estado.tipo !== "carregando" && (
          <button
            type="button"
            onClick={() => void conferirAgora()}
            disabled={conferindo}
            className="botao-cheio mt-2 w-full bg-tinta text-white py-2 rounded-lg font-semibold hover:bg-tinta-escura transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {conferindo ? "Conferindo..." : estado.tipo === "erro" ? "Tentar de novo" : "Conferir agora"}
          </button>
        )}
      </div>
    </TelaCentral>
  );
}
