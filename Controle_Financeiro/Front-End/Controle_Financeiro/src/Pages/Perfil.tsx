import { useTitulo } from "../Utils/useTitulo";
import { useEffect, useState, type FormEvent } from "react";
import axios from "axios";
import dayjs from "dayjs";
import toast from "react-hot-toast";
import { useSearchParams } from "react-router-dom";
import { CampoSenha } from "../Components/CampoSenha";
import { CardSecao } from "../Components/CardSecao";
import { IconeCadeado, IconeEnvelope, IconeFatura, IconeLixeira, IconePessoa } from "../Components/IconesSecao";
import { FormTrocarSenha } from "../Components/FormTrocarSenha";
import { ModalExcluirConta } from "../Components/ModalExcluirConta";
import { Pagina } from "../Components/Pagina";
import { SecoesEmAbas } from "../Components/SecoesEmAbas";
import { atualizarUsuario, getUsuarioLogado, pedirTrocaDeEmail } from "../Services/UsuarioService";
import { iniciais } from "../Utils/iniciais";
import { mensagemErroApi, mensagemErroCarregar } from "../Utils/mensagemErroApi";
import { definirProximaFatura } from "../Utils/proximaFatura";

const CAMPO =
  "w-full rounded-lg border border-borda bg-superficie px-3 py-2 text-texto focus:border-tinta focus:outline-none focus:ring-2 focus:ring-tinta/30 disabled:bg-espuma";
const ROTULO = "mb-1 block text-sm font-medium text-texto";
const FORMULARIO = "grid grid-cols-1 items-end gap-4 sm:grid-cols-2";
const BOTAO =
  "botao-cheio alvo-toque justify-self-start sm:col-span-2 rounded-lg bg-tinta px-5 py-2 font-semibold text-white transition hover:bg-tinta-escura disabled:cursor-not-allowed disabled:opacity-50";

const SECOES = ["dados", "cartoes", "email", "senha", "excluir"] as const;
type IdSecao = (typeof SECOES)[number];

/** Dados da própria conta: nome, data de nascimento, e-mail, senha e exclusão. */
export function Perfil() {
  useTitulo("Perfil");
  const [parametros, setParametros] = useSearchParams();
  const secao = SECOES.find((id) => id === parametros.get("secao")) ?? "dados";
  const [carregado, setCarregado] = useState(false);
  const [nome, setNome] = useState("");
  const [nomeSalvo, setNomeSalvo] = useState("");
  const [dataNascimento, setDataNascimento] = useState("");
  const [email, setEmail] = useState("");
  const [salvando, setSalvando] = useState(false);

  const [proximaFatura, setProximaFatura] = useState(false);
  const [salvandoProxima, setSalvandoProxima] = useState(false);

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
        setProximaFatura(usuario.mostrarProximaFatura ?? false);
        setCarregado(true);
      })
      .catch((erro: unknown) => {
        // No 401 o app já leva para o login.
        if (cancelado || (axios.isAxiosError(erro) && erro.response?.status === 401)) return;
        toast.error(mensagemErroCarregar(erro, "Não foi possível carregar o seu perfil. Atualize a página."));
      });
    return () => {
      cancelado = true;
    };
  }, []);

  function trocarSecao(nova: IdSecao) {
    if (nova !== secao) setParametros(nova === "dados" ? {} : { secao: nova });
  }

  async function aoSalvar(evento: FormEvent) {
    evento.preventDefault();
    setSalvando(true);
    try {
      const usuario = await atualizarUsuario({ nome, dataNascimento: dataNascimento || null });
      setNome(usuario.nome);
      setNomeSalvo(usuario.nome);
      toast.success("Dados salvos!");
    } catch (erro) {
      toast.error(mensagemErroApi(erro, "Não foi possível salvar. Tente de novo."));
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

  async function aoPedirTroca(evento: FormEvent) {
    evento.preventDefault();
    setEnviando(true);
    setErroTroca(null);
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
      <h1 className="sr-only text-white">Perfil</h1>
      <SecoesEmAbas
        rotulo="Seções do perfil"
        ativa={secao}
        onTrocar={trocarSecao}
        topo={
          <div data-testid="identificacao" className="flex min-w-0 items-center gap-4 text-white">
            <span aria-hidden="true" className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-superficie text-2xl font-bold text-tinta">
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
              <CardSecao titulo="Dados pessoais" descricao="Os dados da sua conta no Octapod." icone={<IconePessoa />}>
                <form onSubmit={aoSalvar} className={FORMULARIO}>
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
                      required
                    />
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
                    />
                  </div>
                  <button type="submit" disabled={!carregado || salvando} className={BOTAO}>
                    {salvando ? "Salvando..." : "Salvar"}
                  </button>
                </form>
              </CardSecao>
            ),
          },
          {
            id: "cartoes",
            titulo: "Cartões",
            curto: "Cartões",
            resumo: "O mês que abre primeiro",
            icone: <IconeFatura />,
            conteudo: (
              <CardSecao titulo="Mês que abre primeiro" descricao="O mês que aparece quando você abre o site." icone={<IconeFatura />}>
                <label className="flex cursor-pointer items-center justify-between gap-4">
                  <span className="text-sm font-semibold text-texto">Abrir no próximo mês quando as faturas deste mês vencerem</span>
                  <input
                    type="checkbox"
                    role="switch"
                    checked={proximaFatura}
                    onChange={(e) => void aoTrocarProximaFatura(e.target.checked)}
                    disabled={!carregado}
                    aria-describedby="ajuda-proxima-fatura"
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className="relative h-6 w-11 shrink-0 rounded-full bg-borda transition after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:bg-tinta peer-checked:after:translate-x-5 peer-focus-visible:ring-4 peer-focus-visible:ring-tinta/30"
                  />
                </label>
                <p id="ajuda-proxima-fatura" className="mt-1 max-w-prose text-sm text-texto-suave">
                  Quando todas as faturas do mês já venceram, a Visão geral, as Transações e os Cartões abrem no mês seguinte. Dá para voltar ao mês atual pelo seletor de mês.
                </p>
              </CardSecao>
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
                icone={<IconeEnvelope />}
              >
                <form aria-label="Trocar o e-mail" onSubmit={aoPedirTroca} className={FORMULARIO}>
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
                      required
                    />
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
                      required
                    />
                  </div>
                  <button type="submit" disabled={!carregado || enviando} className={BOTAO}>
                    {enviando ? "Enviando..." : "Enviar link de confirmação"}
                  </button>

                  {enviadoPara && (
                    <p role="status" className="wrap-anywhere rounded-lg bg-receita/10 sm:col-span-2 px-3 py-2 text-sm text-receita">
                      Enviamos um link para {enviadoPara}. O e-mail só muda depois que você abrir o link e confirmar. Ele vale por 24 horas.
                    </p>
                  )}
                  {erroTroca && (
                    <p role="alert" className="rounded-lg bg-despesa/10 sm:col-span-2 px-3 py-2 text-sm text-despesa">
                      {erroTroca}
                    </p>
                  )}
                </form>
              </CardSecao>
            ),
          },
          {
            id: "senha",
            titulo: "Senha",
            curto: "Senha",
            resumo: "Troque a senha da conta",
            icone: <IconeCadeado />,
            conteudo: (
              <CardSecao titulo="Senha" descricao="Depois da troca, você sai da conta em todos os aparelhos, inclusive neste. Entre de novo com a senha nova." icone={<IconeCadeado />}>
                <FormTrocarSenha classeCampo={CAMPO} classeRotulo={ROTULO} classeBotao={BOTAO} />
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
              <CardSecao titulo="Excluir a conta" descricao="Apaga a conta e tudo que está nela. Não dá para desfazer." icone={<IconeLixeira />}>
                <button
                  type="button"
                  onClick={() => setExcluirAberto(true)}
                  className="botao-contorno alvo-toque self-start justify-self-start rounded-lg border border-despesa px-5 py-2 font-semibold text-despesa transition hover:bg-despesa/10"
                >
                  Excluir conta
                </button>
              </CardSecao>
            ),
          },
        ]}
      />
      {excluirAberto && <ModalExcluirConta classeCampo={CAMPO} classeRotulo={ROTULO} onFechar={() => setExcluirAberto(false)} />}
    </Pagina>
  );
}
