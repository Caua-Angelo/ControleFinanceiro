import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";

import mascote from "../assets/octapod-mascote.svg";
import { BotaoVoltar } from "../Components/BotaoVoltar";
import { Entrada } from "../Components/Entrada";
import { ErroAoEnviar } from "../Components/ErroAoEnviar";
import { IconeCadeado, IconeEnvelope, IconeLista } from "../Components/IconesSecao";
import { Pagina } from "../Components/Pagina";
import { enviarContato, type MensagemDeContato } from "../Services/ContatoService";
import { getUsuarioLogado } from "../Services/UsuarioService";
import { EMAIL_DE_CONTATO } from "../theme/contato";
import { mensagemErroApi } from "../Utils/mensagemErroApi";
import { problemaNoEmail } from "../Utils/email";
import { useComMenu } from "../Utils/useComMenu";
import { CLASSE_CAMPO_COM_ERRO, useErrosDosCampos } from "../Utils/useErrosDosCampos";
import { useTitulo } from "../Utils/useTitulo";

const LIMITE = 1000;

const ASSUNTOS: Array<{ id: MensagemDeContato["assunto"]; nome: string; papel: string; dica: string }> = [
  { id: "duvida", nome: "Dúvida", papel: "Responde às dúvidas", dica: "O que você quer saber?" },
  { id: "problema", nome: "Problema", papel: "Cuida dos problemas", dica: "O que aconteceu, e em qual tela?" },
  { id: "sugestao", nome: "Sugestão", papel: "Lê todas as sugestões", dica: "O que deixaria o Octapod melhor para você?" },
  { id: "conta", nome: "Minha conta", papel: "Cuida do acesso e dos dados", dica: "É sobre o acesso, o e-mail ou os seus dados?" },
];

const CAMPO = `w-full rounded-xl border border-borda bg-superficie px-4 py-2.5 text-texto placeholder:text-texto-suave focus:border-tinta focus:outline-none focus:ring-2 focus:ring-tinta/30 ${CLASSE_CAMPO_COM_ERRO}`;
const ROTULO = "mb-1.5 block text-sm font-semibold text-texto";

function Atalho({ icone, rotulo, children }: { icone: ReactNode; rotulo: string; children: ReactNode }) {
  return (
    <li className="flex items-center gap-3 border-b border-borda py-4 text-sm">
      <span className="shrink-0 text-tinta">{icone}</span>
      <span className="text-texto-suave">{rotulo}</span>
      <span className="ml-auto min-w-0 text-right font-semibold break-words text-texto">{children}</span>
    </li>
  );
}

/** Contato por e-mail, com ou sem login. Inspirada no contact-13 do React Bits Pro, com código próprio. */
export function ContatoPage() {
  useTitulo("Contato");
  const comMenu = useComMenu();
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [assunto, setAssunto] = useState(ASSUNTOS[0]);
  const [mensagem, setMensagem] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [enviada, setEnviada] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const erros = useErrosDosCampos();
  const confirmacao = useRef<HTMLHeadingElement>(null);

  // Só preenche o que a pessoa ainda não escreveu. Sem resposta, ela preenche à mão.
  useEffect(() => {
    if (!comMenu) return;
    getUsuarioLogado().then(
      (usuario) => {
        setNome((atual) => atual || usuario.nome);
        setEmail((atual) => atual || usuario.email);
      },
      () => {},
    );
  }, [comMenu]);

  // O formulário some, então o foco vai para a confirmação.
  useEffect(() => {
    if (enviada) confirmacao.current?.focus();
  }, [enviada]);

  async function enviar(evento: FormEvent) {
    evento.preventDefault();
    setErro(null);
    const temErro = erros.conferir([
      ["contato-nome", !nome.trim() && "Escreva o seu nome."],
      ["contato-email", problemaNoEmail(email)],
      ["contato-mensagem", !mensagem.trim() && "Escreva a mensagem."],
    ]);
    if (temErro) return;
    setEnviando(true);
    try {
      await enviarContato({ nome, email, assunto: assunto.id, mensagem });
      setMensagem("");
      setEnviada(true);
    } catch (falha) {
      setErro(mensagemErroApi(falha, `Não foi possível enviar agora. Tente de novo ou escreva para ${EMAIL_DE_CONTATO}.`));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Pagina className="max-w-[1180px]!">
      {comMenu && <BotaoVoltar seNaoHouver="/" />}
      <h1 className="py-2 text-3xl font-bold tracking-tight text-texto sm:py-5 sm:text-[40px] sm:leading-tight">Fale com a gente</h1>
      <div className="grid items-start gap-10 lg:grid-cols-[1.7fr_1fr] lg:gap-16">
        <Entrada>
          {enviada ? (
            <section className="flex flex-col items-center py-16 text-center">
              <img src={mascote} alt="" className="h-36" />
              <h2 ref={confirmacao} tabIndex={-1} className="text-texto mt-5 text-2xl font-bold outline-none">Mensagem enviada</h2>
              <p className="mt-2 text-texto-suave">
                A resposta vai para <strong className="text-texto">{email}</strong>.
              </p>
              <button
                type="button"
                onClick={() => setEnviada(false)}
                className="botao-contorno mt-6 rounded-full border border-tinta px-5 py-2.5 text-sm font-semibold text-tinta transition hover:bg-tinta/5"
              >
                Enviar outra
              </button>
            </section>
          ) : (
            <form noValidate onChange={erros.aoMudar} onSubmit={enviar} aria-label="Contato" className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="contato-nome" className={ROTULO}>Nome</label>
                <input id="contato-nome" autoComplete="name" maxLength={100} value={nome} onChange={(e) => setNome(e.target.value)} className={CAMPO} {...erros.marcar("contato-nome")} />
                {erros.mensagem("contato-nome")}
              </div>
              <div>
                <label htmlFor="contato-email" className={ROTULO}>E-mail</label>
                <input id="contato-email" type="email" autoComplete="email" maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} className={CAMPO} {...erros.marcar("contato-email")} />
                {erros.mensagem("contato-email")}
              </div>
              <fieldset className="sm:col-span-2">
                <legend className={ROTULO}>Qual é o assunto?</legend>
                <div className="flex flex-wrap gap-2">
                  {ASSUNTOS.map((opcao) => (
                    <button
                      key={opcao.id}
                      type="button"
                      aria-pressed={opcao === assunto}
                      onClick={() => setAssunto(opcao)}
                      className={`rounded-full border px-5 py-2.5 text-sm font-semibold transition focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta ${
                        opcao === assunto ? "botao-cheio border-transparent bg-tinta text-white" : "border-borda text-texto hover:bg-espuma"
                      }`}
                    >
                      {opcao.nome}
                    </button>
                  ))}
                </div>
              </fieldset>
              <div className="sm:col-span-2">
                <div className="flex items-baseline justify-between">
                  <label htmlFor="contato-mensagem" className={ROTULO}>Mensagem</label>
                  <span className="text-sm text-texto-suave tabular-nums">{mensagem.length} / {LIMITE}</span>
                </div>
                <textarea
                  id="contato-mensagem"
                  rows={6}
                  maxLength={LIMITE}
                  placeholder={assunto.dica}
                  value={mensagem}
                  onChange={(e) => setMensagem(e.target.value)}
                  className={`${CAMPO} block resize-y`}
                  {...erros.marcar("contato-mensagem")}
                />
                {erros.mensagem("contato-mensagem")}
              </div>
              <ErroAoEnviar mensagem={erro} className="sm:col-span-2" />
              <button
                type="submit"
                disabled={enviando}
                className="botao-cheio flex items-center justify-center gap-2 rounded-full bg-tinta px-6 py-3 text-sm font-semibold text-white transition hover:bg-tinta-escura focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta focus-visible:ring-offset-2 focus-visible:ring-offset-superficie disabled:cursor-not-allowed disabled:opacity-50 sm:w-fit"
              >
                {enviando ? "Enviando..." : "Enviar mensagem"}
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </button>
            </form>
          )}
        </Entrada>

        <Entrada className="space-y-3">
          <section aria-label="Quem responde" aria-live="polite">
            <div className="flex items-center gap-4">
              <span className="grid size-18 shrink-0 place-items-center overflow-hidden rounded-full bg-oceano ring-1 ring-borda">
                <img src={mascote} alt="" className="size-15 object-contain" />
              </span>
              <div>
                <h2 className="text-texto text-lg font-bold">Equipe Octapod</h2>
                <p className="text-sm text-texto-suave">{assunto.papel}</p>
              </div>
            </div>
            <dl className="mt-5 rounded-xl bg-espuma/60 px-4 py-3 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-texto">Resposta</dt>
                <dd className="font-semibold text-texto">por e-mail</dd>
              </div>
            </dl>
          </section>
          <ul>
            <Atalho icone={<IconeEnvelope />} rotulo="E-mail"><a href={`mailto:${EMAIL_DE_CONTATO}`} className="hover:underline">{EMAIL_DE_CONTATO}</a></Atalho>
            <Atalho icone={<IconeLista />} rotulo="Como funciona"><Link to="/conheca" className="hover:underline">Conheça o Octapod</Link></Atalho>
            <Atalho icone={<IconeCadeado />} rotulo="Seus dados"><Link to="/privacidade" className="hover:underline">Privacidade</Link></Atalho>
          </ul>
        </Entrada>
      </div>
    </Pagina>
  );
}
