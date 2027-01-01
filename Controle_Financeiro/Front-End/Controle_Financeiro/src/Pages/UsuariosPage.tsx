import axios from "axios";
import dayjs from "dayjs";
import { useEffect, useState, type ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { CardSecao } from "../Components/CardSecao";
import { IconePessoa } from "../Components/IconesSecao";
import { MenuSuspenso, type ItemDoMenu } from "../Components/MenuSuspenso";
import { ModalEnviarLink } from "../Components/ModalEnviarLink";
import { Pagina } from "../Components/Pagina";
import { listarContas, type TipoDeLink } from "../Services/AdminUsuariosService";
import type { ContaResponse } from "../Types/ContaResponse";
import { criarBusca } from "../Utils/busca";
import { iniciais } from "../Utils/iniciais";
import { mensagemErroCarregar } from "../Utils/mensagemErroApi";
import { useTitulo } from "../Utils/useTitulo";

// As mesmas colunas no cabeçalho e em cada conta. Em telas menores, cada conta vira um bloco.
const GRADE = "lg:grid lg:grid-cols-[minmax(0,2.4fr)_1fr_1.2fr_1.2fr_0.9fr_2.5rem] lg:items-center lg:gap-4";

const contar = (quantidade: number, um: string, varios: string) => `${quantidade.toLocaleString("pt-BR")} ${quantidade === 1 ? um : varios}`;

function resumir(contas: ContaResponse[]): string {
  const pendentes = contas.filter((conta) => !conta.emailConfirmado).length;
  return contar(contas.length, "conta", "contas") + (pendentes > 0 ? `, ${pendentes} sem confirmar o e-mail` : "");
}

function formaDeEntrar({ temSenha, entraComGoogle }: ContaResponse): string {
  if (temSenha && entraComGoogle) return "Senha e Google";
  return entraComGoogle ? "Google" : "Senha";
}

function Campo({ nome, children }: { nome: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <dt className="text-texto-suave lg:sr-only">{nome}</dt>
      <dd className="text-texto">{children}</dd>
    </div>
  );
}

interface LinhaContaProps {
  conta: ContaResponse;
  onEnviar: (tipo: TipoDeLink) => void;
}

function LinhaConta({ conta, onEnviar }: LinhaContaProps) {
  const acoes: ItemDoMenu[] = [
    ...(conta.emailConfirmado ? [] : [{ rotulo: "Reenviar confirmação", onAbrir: () => onEnviar("confirmacao") }]),
    { rotulo: conta.temSenha ? "Link de nova senha" : "Link para criar senha", onAbrir: () => onEnviar("senha") },
  ];

  return (
    <li className={`relative border-b border-borda py-4 last:border-0 lg:py-3 ${GRADE}`}>
      <div className="flex min-w-0 items-center gap-3 pr-12 lg:pr-0">
        <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-tinta/10 text-xs font-bold text-tinta-escura">
          {iniciais(conta.nome)}
        </span>
        <div className="min-w-0">
          <h3 className="flex items-center gap-2 font-semibold text-texto">
            <span className="truncate">{conta.nome}</span>
            {conta.dono && <span className="rounded-full bg-tinta/10 px-2 py-0.5 text-xs font-semibold text-tinta-escura">Você</span>}
          </h3>
          <p className="text-sm wrap-anywhere text-texto-suave">
            {conta.email}
          </p>
        </div>
      </div>
      <dl className="mt-3 space-y-1.5 lg:mt-0 lg:contents lg:space-y-0">
        <Campo nome="Cadastro">{conta.criadoEm ? dayjs(conta.criadoEm).format("DD/MM/YYYY") : <span className="text-texto-suave">Sem registro</span>}</Campo>
        <Campo nome="E-mail">
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${conta.emailConfirmado ? "bg-receita/10 text-receita" : "bg-despesa/5 text-despesa"}`}>
            {conta.emailConfirmado ? "Confirmado" : "Falta confirmar"}
          </span>
        </Campo>
        <Campo nome="Entra com">{formaDeEntrar(conta)}</Campo>
        <Campo nome="Lançamentos">{conta.lancamentos.toLocaleString("pt-BR")}</Campo>
      </dl>
      {!conta.dono && (
        <div className="absolute top-4 right-0 lg:static">
          <MenuSuspenso
            rotulo={`Ações de ${conta.nome}`}
            itens={acoes}
            classeDoBotao="grid size-9 place-items-center rounded-lg text-texto transition hover:bg-espuma"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 fill-current">
              <circle cx="5" cy="12" r="2" />
              <circle cx="12" cy="12" r="2" />
              <circle cx="19" cy="12" r="2" />
            </svg>
          </MenuSuspenso>
        </div>
      )}
    </li>
  );
}

/** As contas do site, só para o dono. Não mostra valores nem lançamentos de ninguém. */
export function UsuariosPage() {
  useTitulo("Usuários");
  const [contas, setContas] = useState<ContaResponse[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [naoEncontrada, setNaoEncontrada] = useState(false);
  const [busca, setBusca] = useState("");
  const [envio, setEnvio] = useState<{ conta: ContaResponse; tipo: TipoDeLink } | null>(null);

  const [tentativa, setTentativa] = useState(1);

  useEffect(() => {
    let saiu = false;
    async function carregar() {
      try {
        const lista = await listarContas();
        if (!saiu) setContas(lista);
      } catch (error) {
        if (saiu) return;
        if (axios.isAxiosError(error) && error.response?.status === 404) setNaoEncontrada(true);
        else setErro(mensagemErroCarregar(error, "Não foi possível carregar as contas."));
      }
    }
    void carregar();
    return () => {
      saiu = true;
    };
  }, [tentativa]);

  // Um endereço que não existe abre a página não encontrada, sem o cabeçalho do site.
  if (naoEncontrada) return <Navigate to="/nao-encontrada" replace />;

  const combina = criarBusca(busca);
  const achadas = (contas ?? []).filter((conta) => combina(`${conta.nome} ${conta.email}`, []));

  return (
    <Pagina>
      <h1 className="sr-only text-white">Usuários do site</h1>
      <CardSecao
        titulo="Usuários"
        icone={<IconePessoa />}
        descricao={contas ? resumir(contas) : undefined}
        informacao="Aqui aparecem só os dados da conta. Os valores e os lançamentos de cada pessoa não são mostrados."
        acoes={
          contas && (
            <input
              type="search"
              aria-label="Buscar por nome ou e-mail"
              placeholder="Buscar por nome ou e-mail"
              value={busca}
              onChange={(evento) => setBusca(evento.target.value)}
              className="h-10 w-full rounded-lg border border-borda bg-superficie px-3 text-sm text-texto outline-none placeholder:text-texto-suave focus:border-tinta focus:ring-4 focus:ring-tinta/15 sm:w-72"
            />
          )
        }
      >
        {!contas && !erro && (
          <p role="status" className="text-sm text-texto-suave">
            Carregando...
          </p>
        )}

        {erro && (
          <div role="alert" className="flex flex-wrap items-center gap-3 text-sm text-despesa">
            <span>{erro}</span>
            <button
              type="button"
              onClick={() => {
                setErro(null);
                setTentativa(tentativa + 1);
              }}
              className="botao-contorno alvo-toque rounded-lg border border-borda px-4 py-2 font-semibold text-texto transition hover:bg-espuma"
            >
              Tentar de novo
            </button>
          </div>
        )}

        {contas && achadas.length === 0 && (
          <p role="status" className="py-8 text-center text-sm text-texto-suave">
            Nenhuma conta encontrada.
          </p>
        )}

        {achadas.length > 0 && (
          <>
            <div aria-hidden="true" className={`hidden border-b border-borda pb-2 text-xs font-semibold text-texto-suave ${GRADE}`}>
              <span>Pessoa</span>
              <span>Cadastro</span>
              <span>E-mail</span>
              <span>Entra com</span>
              <span>Lançamentos</span>
            </div>
            <ul aria-label="Contas">
              {achadas.map((conta) => (
                <LinhaConta key={conta.id} conta={conta} onEnviar={(tipo) => setEnvio({ conta, tipo })} />
              ))}
            </ul>
          </>
        )}
      </CardSecao>

      {envio && <ModalEnviarLink {...envio} onFechar={() => setEnvio(null)} />}
    </Pagina>
  );
}
