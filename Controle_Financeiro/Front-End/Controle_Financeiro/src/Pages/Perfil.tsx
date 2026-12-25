import { useTitulo } from "../Utils/useTitulo";
import { useEffect, useState, type FormEvent } from "react";
import axios from "axios";
import dayjs from "dayjs";
import toast from "react-hot-toast";
import { CardSecao } from "../Components/CardSecao";
import { Entrada } from "../Components/Entrada";
import { IconeEnvelope, IconePessoa } from "../Components/IconesSecao";
import { Pagina } from "../Components/Pagina";
import { atualizarUsuario, getUsuarioLogado, pedirTrocaDeEmail } from "../Services/UsuarioService";
import { mensagemErroApi, mensagemErroCarregar } from "../Utils/mensagemErroApi";

const CAMPO =
  "w-full rounded-lg border border-borda bg-white px-3 py-2 text-abismo focus:border-tinta focus:outline-none focus:ring-2 focus:ring-tinta/30 disabled:bg-espuma";
const ROTULO = "mb-1 block text-sm font-medium text-abismo";
const BOTAO =
  "botao-cheio alvo-toque rounded-lg bg-tinta px-5 py-2 font-semibold text-white transition hover:bg-tinta-escura disabled:cursor-not-allowed disabled:opacity-50";

/** Dados da própria conta: nome, data de nascimento e troca de e-mail. */
export function Perfil() {
  useTitulo("Perfil");
  const [carregado, setCarregado] = useState(false);
  const [nome, setNome] = useState("");
  const [dataNascimento, setDataNascimento] = useState("");
  const [email, setEmail] = useState("");
  const [salvando, setSalvando] = useState(false);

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
        setDataNascimento(usuario.dataNascimento);
        setEmail(usuario.email);
        setCarregado(true);
      })
      .catch((erro: unknown) => {
        // No 401 o app já leva para o login.
        if (cancelado || (axios.isAxiosError(erro) && erro.response?.status === 401)) return;
        toast.error(mensagemErroCarregar(erro, "Erro ao carregar o seu perfil"));
      });
    return () => {
      cancelado = true;
    };
  }, []);

  async function aoSalvar(evento: FormEvent) {
    evento.preventDefault();
    setSalvando(true);
    try {
      const usuario = await atualizarUsuario({ nome, dataNascimento });
      setNome(usuario.nome);
      toast.success("Dados salvos!");
    } catch (erro) {
      toast.error(mensagemErroApi(erro, "Não foi possível salvar. Tente de novo."));
    } finally {
      setSalvando(false);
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
      <h1 className="sr-only">Perfil</h1>
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <Entrada>
          <CardSecao titulo="Dados pessoais" descricao="Os dados da sua conta no Octapod." icone={<IconePessoa />}>
            <form onSubmit={aoSalvar} className="space-y-4">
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
                  Data de nascimento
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
                  required
                />
              </div>
              <button type="submit" disabled={!carregado || salvando} className={BOTAO}>
                {salvando ? "Salvando..." : "Salvar"}
              </button>
            </form>
          </CardSecao>
        </Entrada>

        <Entrada>
          <CardSecao
            titulo="E-mail"
            descricao={
              <>
                Você entra com <strong className="wrap-anywhere text-abismo">{email || "..."}</strong>
              </>
            }
            icone={<IconeEnvelope />}
          >
            <form onSubmit={aoPedirTroca} className="space-y-4">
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
                <input
                  id="perfil-senha"
                  type="password"
                  autoComplete="current-password"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  disabled={!carregado}
                  className={CAMPO}
                  required
                />
              </div>
              <button type="submit" disabled={!carregado || enviando} className={BOTAO}>
                {enviando ? "Enviando..." : "Enviar link"}
              </button>

              {enviadoPara && (
                <p role="status" className="wrap-anywhere rounded-lg bg-receita/10 px-3 py-2 text-sm text-receita">
                  Enviamos um link para {enviadoPara}. O e-mail só muda depois que você abrir o link e confirmar. Ele vale por 24 horas.
                </p>
              )}
              {erroTroca && (
                <p role="alert" className="rounded-lg bg-despesa/10 px-3 py-2 text-sm text-despesa">
                  {erroTroca}
                </p>
              )}
            </form>
          </CardSecao>
        </Entrada>
      </div>
    </Pagina>
  );
}
