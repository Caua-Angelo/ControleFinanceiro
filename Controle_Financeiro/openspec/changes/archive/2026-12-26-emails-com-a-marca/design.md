# Design

## Decisões

- **HTML simples, em tabelas e com estilo em cada elemento.** É o formato que os programas de e-mail mostram de modo mais parecido. A fonte é Arial, porque o Gmail descarta a Sora.
- **Imagem hospedada no site,** no endereço de `Frontend:BaseUrl`. Se o programa bloquear imagens, o nome "Octapod" aparece como texto e nada do conteúdo se perde.
- **Nome da pessoa escapado no HTML.** Ele é digitado no cadastro e não pode virar código dentro da mensagem.
- **Mensagem com duas partes,** texto e HTML, montadas a partir do mesmo conteúdo para não divergirem.

## Riscos

- **Modo escuro do Gmail:** o aplicativo muda as cores por conta própria e não dá para desligar isso. As prévias são simuladas; a conferência final é no celular do Cauã.
- **Links pelo Brevo:** o Brevo pode trocar o endereço dos links por um dele, para contar cliques, e só oferece desligar isso no plano Enterprise. Não sabemos se já acontece com os e-mails atuais. Conferir no primeiro e-mail real se o botão chega à tela certa com o token.
