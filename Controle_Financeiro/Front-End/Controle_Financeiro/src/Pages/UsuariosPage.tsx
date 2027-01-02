import axios from "axios";
import dayjs from "dayjs";
import { useEffect, useState, type ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { BotaoVoltar } from "../Components/BotaoVoltar";
import { CardSecao } from "../Components/CardSecao";
import { FalhaAoCarregar } from "../Components/FalhaAoCarregar";
import { ModalAcaoConta, type AcaoNaConta } from "../Components/ModalAcaoConta";
import { MenuSuspenso, type ItemDoMenu } from "../Components/MenuSuspenso";
import { ModalEnviarLink } from "../Components/ModalEnviarLink";
import { Pagina } from "../Components/Pagina";
import { listarContas, type TipoDeLink } from "../Services/AdminUsuariosService";
import type { ContaResponse } from "../Types/ContaResponse";
import { criarBusca } from "../Utils/busca";
import { iniciais } from "../Utils/iniciais";
import { mensagemErroCarregar } from "../Utils/mensagemErroApi";
import { useTitulo } from "../Utils/useTitulo";
import { usePreferenciaDaLista } from "../Utils/ordemDaLista";
import { CLASSE_CAMPO } from "../Components/pecas";
import { ListaVazia } from "../Components/ListaVazia";
import { Paginacao } from "../Components/Paginacao";

// As mesmas colunas no cabeçalho e em cada conta. Em telas menores, cada conta vira um bloco.
const GRADE = "xl:grid xl:grid-cols-[minmax(0,2.4fr)_1fr_1fr_1.2fr_1.2fr_0.9fr_2.5rem] xl:items-center xl:gap-4";

const contar = (quantidade: number, um: string, varios: string) => `${quantidade.toLocaleString("pt-BR")} ${quantidade === 1 ? um : varios}`;

function resumir(contas: ContaResponse[]): string {
  const pendentes = contas.filter((conta) => !conta.emailConfirmado).length;
  return contar(contas.length, "conta", "contas") + (pendentes > 0 ? `, ${pendentes} sem confirmar o e-mail` : "");
}

function formaDeEntrar({ temSenha, entraComGoogle }: ContaResponse): string {
  if (temSenha && entraComGoogle) return "Senha e Google";
  return entraComGoogle ? "Google" : "Senha";
}

/** A lista depois da ação, sem buscar tudo de novo. */
function aplicar(contas: ContaResponse[], id: number, acao: AcaoNaConta): ContaResponse[] {
  if (acao === "excluir") return contas.filter((conta) => conta.id !== id);
  if (acao === "desconectar") return contas;
  return contas.map((conta) => (conta.id === id ? { ...conta, bloqueada: acao === "bloquear" } : conta));
}

function Campo({ nome, children }: { nome: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <dt className="text-texto-suave xl:sr-only">{nome}</dt>
      <dd className="text-texto">{children}</dd>
    </div>
  );
}

function Dia({ data }: { data: string | null }) {
  return data ? dayjs(data).format("DD/MM/YYYY") : <span className="text-texto-suave">Sem registro</span>;
}

interface LinhaContaProps {
  conta: ContaResponse;
  onEnviar: (tipo: TipoDeLink) => void;
  onAgir: (acao: AcaoNaConta) => void;
}

function LinhaConta({ conta, onEnviar, onAgir }: LinhaContaProps) {
  const acoes: ItemDoMenu[] = [
    ...(conta.emailConfirmado ? [] : [{ rotulo: "Reenviar confirmação", onAbrir: () => onEnviar("confirmacao") }]),
    { rotulo: conta.temSenha ? "Link de nova senha" : "Link para criar senha", onAbrir: () => onEnviar("senha") },
    { rotulo: "Desconectar", onAbrir: () => onAgir("desconectar") },
    conta.bloqueada ? { rotulo: "Desbloquear", onAbrir: () => onAgir("desbloquear") } : { rotulo: "Bloquear", onAbrir: () => onAgir("bloquear") },
    { rotulo: "Excluir conta", onAbrir: () => onAgir("excluir") },
  ];

  return (
    <li className={`relative border-b border-borda py-4 last:border-0 xl:py-3 ${GRADE}`}>
      <div className="flex min-w-0 items-center gap-3 pr-12 xl:pr-0">
        <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-tinta/10 text-xs font-bold text-tinta-escura">
          {iniciais(conta.nome)}
        </span>
        <div className="min-w-0">
          <h3 className="flex items-center gap-2 font-semibold text-texto">
            <span className="truncate">{conta.nome}</span>
            {conta.dono && <span className="rounded-full bg-tinta/10 px-2 py-0.5 text-xs font-semibold text-tinta-escura">Você</span>}
            {conta.bloqueada && <span className="rounded-full bg-despesa/5 px-2 py-0.5 text-xs font-semibold text-despesa">Bloqueada</span>}
          </h3>
          <p className="text-sm wrap-anywhere text-texto-suave">
            {conta.email}
          </p>
        </div>
      </div>
      <dl className="mt-3 space-y-1.5 xl:mt-0 xl:contents xl:space-y-0">
        <Campo nome="Cadastro">
          <Dia data={conta.criadoEm} />
        </Campo>
        <Campo nome="Último acesso">
          <Dia data={conta.ultimoAcesso} />
        </Campo>
        <Campo nome="E-mail">
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${conta.emailConfirmado ? "bg-receita/10 text-receita" : "bg-despesa/5 text-despesa"}`}>
            {conta.emailConfirmado ? "Confirmado" : "Falta confirmar"}
          </span>
        </Campo>
        <Campo nome="Entra com">{formaDeEntrar(conta)}</Campo>
        <Campo nome="Transações">{conta.lancamentos.toLocaleString("pt-BR")}</Campo>
      </dl>
      {!conta.dono && (
        <div className="absolute top-4 right-0 xl:static">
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
  const [pagina, setPagina] = useState(1);
  const [porPagina, setPorPagina] = usePreferenciaDaLista("porPagina");
  const [busca, setBusca] = useState("");
  const [envio, setEnvio] = useState<{ conta: ContaResponse; tipo: TipoDeLink } | null>(null);
  const [acao, setAcao] = useState<{ conta: ContaResponse; acao: AcaoNaConta } | null>(null);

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
  const paginaAtual = Math.min(pagina, Math.max(1, Math.ceil(achadas.length / porPagina)));

  return (
    <Pagina>
      <h1 className="sr-only text-texto">Usuários do site</h1>
      <BotaoVoltar seNaoHouver="/" />
      <CardSecao
        titulo="Usuários"
        descricao={contas ? resumir(contas) : undefined}
        informacao="Aqui aparecem só os dados da conta. Os valores e as transações de cada pessoa não são mostrados."
        acoes={
          contas && (
            <input
              type="search"
              aria-label="Buscar por nome ou e-mail"
              placeholder="Buscar por nome ou e-mail"
              value={busca}
              onChange={(evento) => setBusca(evento.target.value)}
              className={`${CLASSE_CAMPO} sm:w-72`}
            />
          )
        }
      >
        {!contas && !erro && (
          <p role="status" className="min-h-40 text-sm text-texto-suave">
            Carregando...
          </p>
        )}

        {erro && (
          <FalhaAoCarregar
            mensagem={erro}
            onTentar={() => {
              setErro(null);
              setTentativa(tentativa + 1);
            }}
          />
        )}

        {contas && achadas.length === 0 && (
          <div role="status">
            <ListaVazia titulo="Nenhuma conta encontrada">Confira o nome ou o e-mail da busca.</ListaVazia>
          </div>
        )}

        {achadas.length > 0 && (
          <>
            <div aria-hidden="true" className={`hidden border-b border-borda pb-2 text-xs font-semibold text-texto-suave ${GRADE}`}>
              <span>Pessoa</span>
              <span>Cadastro</span>
              <span>Último acesso</span>
              <span>E-mail</span>
              <span>Entra com</span>
              <span>Transações</span>
            </div>
            <ul aria-label="Contas">
              {achadas.slice((paginaAtual - 1) * porPagina, paginaAtual * porPagina).map((conta) => (
                <LinhaConta key={conta.id} conta={conta} onEnviar={(tipo) => setEnvio({ conta, tipo })} onAgir={(acao) => setAcao({ conta, acao })} />
              ))}
            </ul>
            <Paginacao id="contas" nome="contas" total={achadas.length} pagina={paginaAtual} onPagina={setPagina} porPagina={porPagina} onPorPagina={setPorPagina} />
          </>
        )}
      </CardSecao>

      {envio && <ModalEnviarLink {...envio} onFechar={() => setEnvio(null)} />}
      {acao && <ModalAcaoConta {...acao} onFechar={() => setAcao(null)} onFeito={() => setContas((lista) => lista && aplicar(lista, acao.conta.id, acao.acao))} />}
    </Pagina>
  );
}
