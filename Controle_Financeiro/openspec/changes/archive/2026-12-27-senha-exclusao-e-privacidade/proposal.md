# Trocar a senha, excluir a conta e política de privacidade

## Why

Quem quer sair do Octapod não consegue excluir a conta pelo site, e para trocar a senha precisa fingir que a esqueceu. O site guarda nome, data de nascimento e dados financeiros, e já é usado por outras pessoas, mas não explica o que faz com eles.

A API tem uma rota para excluir a conta, mas ela falha quando a conta tem cartão ou compra parcelada, e não pede a senha.

Em 27/12/2026 o Cauã pediu para corrigir os pontos em que o Octapod foge do padrão de outros sites.

## What Changes

- **Trocar a senha no Perfil:** senha atual, nova senha e confirmação. Depois da troca, todos os aparelhos saem da conta, inclusive o que está em uso, e a pessoa entra com a senha nova.
- **Excluir a conta no Perfil:** uma janela explica que não dá para desfazer, lembra de exportar os lançamentos antes e pede a senha. A conta e tudo que é dela são apagados do banco na hora.
- **Política de privacidade:** página em `/privacidade`, aberta sem login, com link no login, no cadastro e no rodapé. Em português simples, diz:
  - o que é guardado: nome, data de nascimento, e-mail, senha embaralhada (ninguém consegue ler) e o que a pessoa lança;
  - para que serve, e que o Octapod não vende dados, não mostra anúncios e não pede senha de banco;
  - quais empresas participam: Vercel (site), Render (API), Supabase (banco), Brevo (e-mails) e GitHub (cópias de segurança criptografadas);
  - o que fica no navegador, e que é apagado ao sair, menos preferências como o tema;
  - como excluir a conta, e que as cópias de segurança antigas somem em até 12 meses;
  - o contato: octapod.app@gmail.com.

O texto da política é uma explicação honesta do que o site faz, não uma revisão de advogado.

## Capabilities

### New Capabilities

- `privacidade`: página que explica o uso dos dados.

### Modified Capabilities

- `perfil`: trocar a senha e excluir a conta.

## Impact

- **API:** rota nova para trocar a senha; a rota de excluir passa a pedir a senha e a funcionar com cartão e compra parcelada.
- **Site:** Perfil, página nova, login, cadastro e rodapé.
- **Banco:** nenhum script para rodar.
- **Pacotes:** nenhum.
