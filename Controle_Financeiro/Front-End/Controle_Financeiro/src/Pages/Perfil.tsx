import { useTitulo } from "../Utils/useTitulo";
import { useEffect, useState, type FormEvent } from "react";
import axios from "axios";
import dayjs from "dayjs";
import toast from "react-hot-toast";
import { useSearchParams } from "react-router-dom";
import { BotaoVoltar } from "../Components/BotaoVoltar";
import { CampoSenha } from "../Components/CampoSenha";
import { CardSecao } from "../Components/CardSecao";
import { IconeCadeado, IconeEnvelope, IconeFatura, IconeLixeira, IconeMoeda, IconePessoa } from "../Components/IconesSecao";
import { CriarSenha } from "../Components/CriarSenha";
import { ErroAoEnviar } from "../Components/ErroAoEnviar";
import { FalhaAoCarregar } from "../Components/FalhaAoCarregar";
import { FormTrocarSenha } from "../Components/FormTrocarSenha";
import { ModalExcluirConta } from "../Components/ModalExcluirConta";
import { Pagina } from "../Components/Pagina";
import { SecoesEmAbas } from "../Components/SecoesEmAbas";
import { atualizarUsuario, getUsuarioLogado, pedirTrocaDeEmail, salvarLembreteVencimento } from "../Services/UsuarioService";
import { iniciais } from "../Utils/iniciais";
import { mensagemErroApi, mensagemErroCarregar } from "../Utils/mensagemErroApi";
import { ehMoeda, MOEDAS, useMoeda } from "../Utils/moeda";
import { escolherMoeda } from "../Utils/moedaDaConta";
import { definirProximaFatura } from "../Utils/proximaFatura";
import { useProximoPasso } from "../Utils/passosNaTela";
import { problemaNoEmail } from "../Utils/email";
import { CLASSE_CAMPO_COM_ERRO, useErrosDosCampos } from "../Utils/useErrosDosCampos";

const CAMPO = `w-full rounded-lg border border-borda bg-superficie px-3 py-2 text-texto focus:border-tinta focus:outline-none focus:ring-2 focus:ring-tinta/30 disabled:bg-espuma ${CLASSE_CAMPO_COM_ERRO}`;
const ROTULO = "mb-1 block text-sm font-medium text-texto";
const FORMULARIO = "grid grid-cols-1 items-start gap-4 sm:grid-cols-2";
const BOTAO =
  "botao-cheio alvo-toque justify-self-start sm:col-span-2 rounded-lg bg-tinta px-5 py-2 font-semibold text-white transition hover:bg-tinta-escura disabled:cursor-not-allowed disabled:opacity-50";

const SECOES = ["dados", "moeda", "cartoes", "email", "senha", "excluir"] as const;
type IdSecao = (typeof SECOES)[number];

/** Dados da própria conta: nome, data de nascimento, moeda, e-mail, senha e exclusão. */
export function Perfil() {
  useTitulo("Perfil");
  const [parametros, setParametros] = useSearchParams();
  const secao = SECOES.find((id) => id === parametros.get("secao")) ?? "dados";
  const proximoPasso = useProximoPasso();
  const [carregado, setCarregado] = useState(false);
  const [falha, setFalha] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);
  const erros = useErrosDosCampos();
  const [nome, setNome] = useState("");
  const [nomeSalvo, setNomeSalvo] = useState("");
  const [dataNascimento, setDataNascimento] = useState("");
  const [email, setEmail] = useState("");
  const [temSenha, setTemSenha] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erroDados, setErroDados] = useState<string | null>(null);

  const [proximaFatura, setProximaFatura] = useState(false);
  const [salvandoProxima, setSalvandoProxima] = useState(false);
  const [lembrete, setLembrete] = useState(true);
  const [salvandoLembrete, setSalvandoLembrete] = useState(false);

  const moeda = useMoeda();
  const [salvandoMoeda, setSalvandoMoeda] = useState(false);

  const [excluirAberto, setExcluirAberto] = useState(false);

  const [novoEmail, setNovoEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [enviadoPara, setEnviadoPara] = useState<string | null>(null);
  const [erroTroca, setErroTroca] = useState<string | null>(null);

  useEffect(() => {
    // Uma resposta atrasada não pode apagar o que a pessoa já digitou.
    let cancelado = false;
    getUsuarioLogado()
      .then((usuario) => {
        if (cancelado) return;
        setNome(usuario.nome);
        setNomeSalvo(usuario.nome);
        setDataNascimento(usuario.dataNascimento ?? "");
        setEmail(usuario.email);
        setTemSenha(usuario.temSenha !== false);
        setProximaFatura(usuario.mostrarProximaFatura ?? false);
        setLembrete(usuario.lembreteVencimento ?? true);
        setCarregado(true);
      })
      .catch((erro: unknown) => {
        // No 401 o app já leva para o login.
        if (cancelado || (axios.isAxiosError(erro) && erro.response?.status === 401)) return;
        setFalha(mensagemErroCarregar(erro, "Não foi possível carregar o seu perfil."));
      });
    return () => {
      cancelado = true;
    };
  }, [tentativa]);

  function tentarDeNovo() {
    setFalha(null);
    setTentativa(tentativa + 1);
  }

  function trocarSecao(nova: IdSecao) {
    if (nova !== secao) setParametros(nova === "dados" ? {} : { secao: nova }, { state: proximoPasso });
  }

  async function aoSalvar(evento: FormEvent) {
    evento.preventDefault();
    setErroDados(null);
    const temErro = erros.conferir([
      ["perfil-nome", !nome.trim() && "Escreva o seu nome."],
      ["perfil-nascimento", dataNascimento >= dayjs().format("YYYY-MM-DD") && "A data de nascimento deve ser antes de hoje."],
    ]);
    if (temErro) return;
    setSalvando(true);
    try {
      const usuario = await atualizarUsuario({ nome, dataNascimento: dataNascimento || null });
      setNome(usuario.nome);
      setNomeSalvo(usuario.nome);
      toast.success("Dados salvos.");
    } catch (erro) {
      setErroDados(mensagemErroApi(erro, "Não foi possível salvar. Tente de novo."));
    } finally {
      setSalvando(false);
    }
  }

  async function aoTrocarProximaFatura(mostrar: boolean) {
    // Um envio por vez, para o último clique não chegar antes do anterior. Desligar o campo tiraria o foco do teclado.
    if (salvandoProxima) return;
    setSalvandoProxima(true);
    setProximaFatura(mostrar);
    try {
      await definirProximaFatura(mostrar);
    } catch (erro) {
      setProximaFatura(!mostrar);
      toast.error(mensagemErroApi(erro, "Não foi possível salvar. Tente de novo."));
    } finally {
      setSalvandoProxima(false);
    }
  }

  async function aoTrocarLembrete(ligado: boolean) {
    if (salvandoLembrete) return;
    setSalvandoLembrete(true);
    setLembrete(ligado);
    try {
      await salvarLembreteVencimento(ligado);
    } catch (erro) {
      setLembrete(!ligado);
      toast.error(mensagemErroApi(erro, "Não foi possível salvar. Tente de novo."));
    } finally {
      setSalvandoLembrete(false);
    }
  }

  async function aoTrocarMoeda(escolhida: string) {
    if (salvandoMoeda || !ehMoeda(escolhida)) return;
    setSalvandoMoeda(true);
    try {
      await escolherMoeda(escolhida);
    } catch (erro) {
      toast.error(mensagemErroApi(erro, "Não foi possível salvar. Tente de novo."));
    } finally {
      setSalvandoMoeda(false);
    }
  }

  async function aoPedirTroca(evento: FormEvent) {
    evento.preventDefault();
    setErroTroca(null);
    const temErro = erros.conferir([
      ["perfil-novo-email", problemaNoEmail(novoEmail)],
      ["perfil-senha", senha === "" && "Escreva a senha atual."],
    ]);
    if (temErro) return;
    setEnviando(true);
    setEnviadoPara(null);
    try {
      await pedirTrocaDeEmail(novoEmail.trim(), senha);
      setEnviadoPara(novoEmail.trim());
      setNovoEmail("");
    } catch (erro) {
      setErroTroca(mensagemErroApi(erro, "Não conseguimos enviar o link agora. Tente de novo mais tarde."));
    } finally {
      setSenha("");
      setEnviando(false);
    }
  }

  return (
    <Pagina>
      <h1 className="sr-only text-texto">Perfil</h1>
      <BotaoVoltar seNaoHouver="/" />
      {falha && <FalhaAoCarregar mensagem={falha} onTentar={tentarDeNovo} />}
      <SecoesEmAbas
        rotulo="Seções do perfil"
        ativa={secao}
        onTrocar={trocarSecao}
        topo={
          <div data-testid="identificacao" className="flex min-w-0 items-center gap-4 text-texto">
            <span aria-hidden="true" className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-tinta text-2xl font-bold text-white">
              {iniciais(nomeSalvo)}
            </span>
            <div className="min-w-0">
              <div className="wrap-anywhere text-xl font-bold tracking-tight lg:text-2xl">{nomeSalvo || "Sua conta"}</div>
              <p className="wrap-anywhere mt-0.5 text-sm">{email}</p>
            </div>
          </div>
        }
        secoes={[
          {
            id: "dados",
            titulo: "Dados pessoais",
            curto: "Dados",
            resumo: "Nome e data de nascimento",
            icone: <IconePessoa />,
            conteudo: (
              <CardSecao titulo="Dados pessoais">
                <form noValidate onChange={erros.aoMudar} onSubmit={aoSalvar} className={FORMULARIO}>
                  <div>
                    <label htmlFor="perfil-nome" className={ROTULO}>
                      Nome
                    </label>
                    <input
                      id="perfil-nome"
                      type="text"
                      autoComplete="name"
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      disabled={!carregado}
                      className={CAMPO}
                      {...erros.marcar("perfil-nome")}
                    />
                    {erros.mensagem("perfil-nome")}
                  </div>
                  <div>
                    <label htmlFor="perfil-nascimento" className={ROTULO}>
                      Data de nascimento (opcional)
                    </label>
                    <input
                      id="perfil-nascimento"
                      type="date"
                      autoComplete="bday"
                      value={dataNascimento}
                      onChange={(e) => setDataNascimento(e.target.value)}
                      max={dayjs().subtract(1, "day").format("YYYY-MM-DD")}
                      disabled={!carregado}
                      className={CAMPO}
                      {...erros.marcar("perfil-nascimento")}
                    />
                    {erros.mensagem("perfil-nascimento")}
                  </div>
                  <ErroAoEnviar mensagem={erroDados} className="sm:col-span-2" />
                  <button type="submit" disabled={!carregado || salvando} className={BOTAO}>
                    {salvando ? "Salvando..." : "Salvar"}
                  </button>
                </form>
              </CardSecao>
            ),
          },
          {
            id: "moeda",
            titulo: "Moeda",
            curto: "Moeda",
            resumo: "O símbolo dos valores no site",
            icone: <IconeMoeda />,
            conteudo: (
              <CardSecao titulo="Moeda" informacao="Muda só o símbolo. Os valores lançados não são convertidos. O Imposto de Renda continua em reais.">
                <label htmlFor="perfil-moeda" className={ROTULO}>
                  Moeda
                </label>
                <select
                  id="perfil-moeda"
                  value={moeda}
                  onChange={(e) => void aoTrocarMoeda(e.target.value)}
                  disabled={!carregado || salvandoMoeda}
                  className={`${CAMPO} sm:max-w-xs`}
                >
                  {MOEDAS.map(({ codigo, nome: nomeDaMoeda }) => (
                    <option key={codigo} value={codigo}>
                      {nomeDaMoeda} ({codigo})
                    </option>
                  ))}
                </select>
              </CardSecao>
            ),
          },
          {
            id: "cartoes",
            titulo: "Cartões",
            curto: "Cartões",
            resumo: "O mês que abre primeiro e o lembrete da fatura",
            icone: <IconeFatura />,
            conteudo: (
              <div className="space-y-6">
                <CardSecao titulo="Mês que abre primeiro" informacao="Quando todas as faturas do mês já venceram, a Visão geral, as Transações e os Cartões abrem no mês seguinte. Dá para voltar ao mês atual pelo seletor de mês.">
                  <label className="flex cursor-pointer items-center justify-between gap-4">
                    <span className="text-sm font-semibold text-texto">Abrir no próximo mês quando as faturas deste mês vencerem</span>
                    <input
                      type="checkbox"
                      role="switch"
                      checked={proximaFatura}
                      onChange={(e) => void aoTrocarProximaFatura(e.target.checked)}
                      disabled={!carregado}
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className="relative h-6 w-11 shrink-0 rounded-full bg-borda transition after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:bg-tinta peer-checked:after:translate-x-5 peer-focus-visible:ring-4 peer-focus-visible:ring-tinta peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-superficie"
                    />
                  </label>
                </CardSecao>
                <CardSecao titulo="Lembrete da fatura" informacao={`Vai para ${email || "o seu e-mail"} quando a fatura tem algo a pagar, com o valor das compras lançadas aqui. Fatura já paga não gera aviso.`}>
                  <label className="flex cursor-pointer items-center justify-between gap-4">
                    <span className="text-sm font-semibold text-texto">Avisar por e-mail 3 dias antes de pagar a fatura</span>
                    <input
                      type="checkbox"
                      role="switch"
                      checked={lembrete}
                      onChange={(e) => void aoTrocarLembrete(e.target.checked)}
                      disabled={!carregado}
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className="relative h-6 w-11 shrink-0 rounded-full bg-borda transition after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:bg-tinta peer-checked:after:translate-x-5 peer-focus-visible:ring-4 peer-focus-visible:ring-tinta peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-superficie"
                    />
                  </label>
                </CardSecao>
              </div>
            ),
          },
          {
            id: "email",
            titulo: "E-mail",
            curto: "E-mail",
            resumo: "O endereço que você usa para entrar",
            icone: <IconeEnvelope />,
            conteudo: (
              <CardSecao
                titulo="E-mail"
                descricao={
                  <>
                    Você entra com <strong className="wrap-anywhere text-texto">{email || "..."}</strong>
                  </>
                }
              >
                {temSenha ? (
                  <form noValidate onChange={erros.aoMudar} aria-label="Trocar o e-mail" onSubmit={aoPedirTroca} className={FORMULARIO}>
                    <div>
                      <label htmlFor="perfil-novo-email" className={ROTULO}>
                        Novo e-mail
                      </label>
                      <input
                        id="perfil-novo-email"
                        type="email"
                        autoComplete="off"
                        value={novoEmail}
                        onChange={(e) => setNovoEmail(e.target.value)}
                        disabled={!carregado}
                        className={CAMPO}
                        {...erros.marcar("perfil-novo-email")}
                      />
                      {erros.mensagem("perfil-novo-email")}
                    </div>
                    <div>
                      <label htmlFor="perfil-senha" className={ROTULO}>
                        Senha atual
                      </label>
                      <CampoSenha
                        id="perfil-senha"
                        autoComplete="current-password"
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
                        disabled={!carregado}
                        className={CAMPO}
                        {...erros.marcar("perfil-senha")}
                      />
                      {erros.mensagem("perfil-senha")}
                    </div>
                    <ErroAoEnviar mensagem={erroTroca} className="sm:col-span-2" />
                    <button type="submit" disabled={!carregado || enviando} className={BOTAO}>
                      {enviando ? "Enviando..." : "Enviar link de confirmação"}
                    </button>

                    {enviadoPara && (
                      <p role="status" className="wrap-anywhere rounded-lg bg-receita/10 sm:col-span-2 px-3 py-2 text-sm text-receita">
                        Enviamos um link para {enviadoPara}. O e-mail só muda depois que você abrir o link e confirmar. Ele vale por 24 horas.
                      </p>
                    )}
                  </form>
                ) : (
                  <CriarSenha email={email} classeBotao={BOTAO} motivo="Para trocar o e-mail, crie uma senha antes." />
                )}
              </CardSecao>
            ),
          },
          {
            id: "senha",
            titulo: "Senha",
            curto: "Senha",
            resumo: temSenha ? "Troque a senha da conta" : "Crie a senha da conta",
            icone: <IconeCadeado />,
            conteudo: (
              <CardSecao titulo="Senha" informacao={`Depois de ${temSenha ? "trocar" : "criar"} a senha, você sai da conta em todos os aparelhos, inclusive neste. Entre de novo com a senha nova.`}>
                {temSenha ? (
                  <FormTrocarSenha classeCampo={CAMPO} classeRotulo={ROTULO} classeBotao={BOTAO} />
                ) : (
                  <CriarSenha email={email} classeBotao={BOTAO} motivo="Você entra pelo Google e ainda não tem senha." />
                )}
              </CardSecao>
            ),
          },
          {
            id: "excluir",
            titulo: "Excluir a conta",
            curto: "Excluir",
            resumo: "Apaga a conta e as transações",
            icone: <IconeLixeira />,
            conteudo: (
              <CardSecao titulo="Excluir a conta" descricao="Apaga a conta e tudo que está nela. Não dá para desfazer.">
                {temSenha ? (
                  <button
                    type="button"
                    onClick={() => setExcluirAberto(true)}
                    className="botao-contorno alvo-toque self-start justify-self-start rounded-lg border border-despesa px-5 py-2 font-semibold text-despesa transition hover:bg-despesa/10"
                  >
                    Excluir conta
                  </button>
                ) : (
                  <CriarSenha email={email} classeBotao={BOTAO} motivo="Para excluir a conta, crie uma senha antes." />
                )}
              </CardSecao>
            ),
          },
        ]}
      />
      {excluirAberto && <ModalExcluirConta classeCampo={CAMPO} classeRotulo={ROTULO} onFechar={() => setExcluirAberto(false)} />}
    </Pagina>
  );
}
