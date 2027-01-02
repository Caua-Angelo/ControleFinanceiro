import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Marca } from "../Components/Marca";
import { TelaCentral } from "../Components/TelaCentral";
import { EMAIL_DE_CONTATO } from "../theme/contato";
import { useTitulo } from "../Utils/useTitulo";

const LINK = "font-semibold text-tinta underline";

function Parte({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="titulo-degrade mb-2 text-lg font-bold">{titulo}</h2>
      <div className="space-y-2">{children}</div>
    </section>
  );
}

/** Mudou o que o site guarda ou entrou uma empresa nova? Atualize o texto e a data. */
export function PrivacidadePage() {
  useTitulo("Política de privacidade");
  return (
    <TelaCentral larga>
      <article className="space-y-6 rounded-2xl bg-superficie p-6 leading-relaxed text-texto shadow-xl sm:p-10">
        <header>
          <Marca className="mb-6" />
          <h1 className="titulo-degrade text-2xl font-bold">Política de privacidade</h1>
          <p className="mt-1 text-sm text-texto-suave">Última atualização: 2 de janeiro de 2027.</p>
        </header>

        <Parte titulo="O que o Octapod guarda">
          <ul className="list-disc space-y-1 pl-5">
            <li>Da sua conta: nome, e-mail, data de nascimento, se você informar, e preferências, como o modo escuro e a moeda.</li>
            <li>A sua senha embaralhada, de um jeito que ninguém consegue ler, nem quem cuida do site.</li>
            <li>Se você entra pelo Google: um código que identifica a sua conta do Google, além do nome e do e-mail dela. O Octapod não vê a sua senha do Google nem acessa mais nada dessa conta.</li>
            <li>O que você adiciona: transações, com a quantidade dos investimentos e das vendas, se você informar, e a marca de dinheiro devolvido nas despesas, cartões (nome, dias de fechamento e vencimento e, se você informar, o limite), pagamentos das faturas, compras parceladas, limites e metas.</li>
            <li>O que você escreve na página de contato chega por e-mail a quem cuida do site, com o nome e o e-mail que você informar. A mensagem fica na caixa de entrada, e não no banco de dados.</li>
            <li>O dia em que você usou o site pela última vez, sem a hora, o lugar nem o aparelho. Serve para quem cuida do site saber quais contas estão em uso.</li>
            <li>Quais faturas já tiveram o lembrete por e-mail, para ele não sair duas vezes.</li>
          </ul>
          <p>O Octapod não pede o número do cartão nem a senha do banco.</p>
          <p>
            Quem cuida do site tem uma página com o nome, o e-mail, a data de cadastro, o dia do último acesso, a forma de entrar e a quantidade de lançamentos de cada conta, para ajudar
            quem não consegue entrar. Ela não mostra valores nem lançamentos.
          </p>
          <p>Por essa página, quem cuida do site também pode desconectar, bloquear ou excluir uma conta. Uma conta bloqueada não entra no site, mas os dados continuam guardados.</p>
        </Parte>

        <Parte titulo="Para que serve">
          <p>
            Só para o site funcionar: mostrar as suas finanças, deixar você entrar e enviar os e-mails de confirmação e de recuperação da conta e, se você não desligar no Perfil, o lembrete 3 dias antes de pagar a fatura. O Octapod não vende os seus
            dados, não mostra anúncios e não usa ferramentas que acompanham a sua navegação.
          </p>
        </Parte>

        <Parte titulo="Quais empresas participam">
          <p>O site usa serviços de outras empresas, que podem guardar os dados fora do Brasil:</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Vercel: entrega as páginas do site.</li>
            <li>Render: roda o sistema que recebe e devolve os seus dados.</li>
            <li>Supabase: guarda o banco de dados.</li>
            <li>Google: só se você usar “Continuar com o Google” ou a página de contato. No login, ele confirma quem você é e fica sabendo que você entrou no Octapod. As mensagens de contato também chegam a uma caixa do Gmail, que é dele.</li>
            <li>Brevo: envia os e-mails e recebe o seu nome e o seu e-mail para isso. No lembrete da fatura, recebe também o nome do cartão e quanto falta pagar. No contato, recebe a mensagem que você escreveu.</li>
            <li>GitHub: guarda as cópias de segurança, criptografadas.</li>
          </ul>
          <p>
            Como em qualquer site, elas podem registrar os acessos, com o endereço de internet (IP). O Octapod usa o IP para barrar muitas tentativas seguidas de login. Quando
            algo dá errado, o registro do erro pode incluir o que foi enviado, sem a senha e sem o e-mail.
          </p>
        </Parte>

        <Parte titulo="O que fica no seu navegador">
          <p>
            O seu login, a moeda escolhida e uma cópia dos últimos dados, para o site abrir mais rápido. Os três são apagados quando você clica em Sair. Escolhas como o modo escuro, a
            ordem das listas e os números da sua simulação de proventos continuam no navegador. “Excluir conta” também apaga a simulação.
          </p>
        </Parte>

        <Parte titulo="Como ver, corrigir ou apagar os seus dados">
          <p>
            Você corrige os dados da conta no Perfil e baixa as transações em Excel ou PDF na Visão geral. Também no Perfil, “Excluir conta” apaga a conta e tudo que é dela
            na hora.
          </p>
          <p>“Excluir conta” não apaga as mensagens de contato. Para isso, é só pedir por lá mesmo.</p>
          <p>As cópias de segurança feitas antes da exclusão são apagadas aos poucos, em até 12 meses. Elas só servem para recuperar o site depois de um problema.</p>
        </Parte>

        <Parte titulo="Contato">
          <p>
            Dúvidas ou pedidos sobre os seus dados:{" "}
            <Link to="/contato" className={LINK}>
              fale com a gente
            </Link>{" "}
            ou escreva para{" "}
            <a href={`mailto:${EMAIL_DE_CONTATO}`} className={LINK}>
              {EMAIL_DE_CONTATO}
            </a>
            .
          </p>
        </Parte>

        <Link to="/" className={`inline-block ${LINK}`}>
          Ir para o Octapod
        </Link>
      </article>
    </TelaCentral>
  );
}
